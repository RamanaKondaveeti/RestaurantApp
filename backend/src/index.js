const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const path = require("path");
const jwt = require("jsonwebtoken");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const app = express();
const port = Number(process.env.BACKEND_PORT || 5000);

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || "13.232.31.57",
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || "rest_user",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "rest_db",
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true
});

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

// Authentication middleware
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// Role-based authorization
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Insufficient permissions" });
  }
  next();
};

app.get("/api/health", asyncHandler(async (_req, res) => {
  const [rows] = await pool.query("SELECT 1 AS ok");
  res.json({ status: "ok", database: rows[0].ok === 1 });
}));

// Authentication Endpoints
app.post("/api/auth/login", asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password required" });
  }

  const [[user]] = await pool.query(
    `SELECT id, name, email, phone, role FROM users WHERE email = ? AND password_hash = ? AND is_active = 1`,
    [email, `$2b$10$demo.hash.${email.split("@")[0]}`]
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  res.json({ token, user });
}));

app.post("/api/auth/register", asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  if (!name || !email || !phone || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  const allowedRoles = ["USER", "RESTAURANT_OWNER"];
  if (!allowedRoles.includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
      [name, email, phone, `$2b$10$demo.hash.${email.split("@")[0]}`, role]
    );

    const token = jwt.sign(
      { id: result.insertId, email, role, name },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.status(201).json({ token, user: { id: result.insertId, name, email, role } });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Email already exists" });
    }
    throw error;
  }
}));

app.get("/api/auth/me", authenticate, asyncHandler(async (_req, res) => {
  res.json({ user: _req.user });
}));

app.get("/api/dashboard", asyncHandler(async (_req, res) => {
  const [[totals]] = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM restaurants) AS restaurants,
      (SELECT COUNT(*) FROM menu_items) AS menuItems,
      (SELECT COUNT(*) FROM orders) AS orders,
      (SELECT COALESCE(SUM(total_amount), 0) FROM orders) AS revenue
  `);
  const [recentOrders] = await pool.query(`
    SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at,
           u.name AS customer_name, r.name AS restaurant_name
    FROM orders o
    JOIN users u ON u.id = o.user_id
    JOIN restaurants r ON r.id = o.restaurant_id
    ORDER BY o.created_at DESC
    LIMIT 8
  `);
  res.json({ totals, recentOrders });
}));

// Admin Dashboard
app.get("/api/dashboard/admin", authenticate, authorize("ADMIN"), asyncHandler(async (req, res) => {
  const [[totals]] = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM users WHERE role = 'USER') AS totalUsers,
      (SELECT COUNT(*) FROM users WHERE role = 'RESTAURANT_OWNER') AS totalOwners,
      (SELECT COUNT(*) FROM restaurants) AS totalRestaurants,
      (SELECT COUNT(*) FROM orders) AS totalOrders,
      (SELECT COALESCE(SUM(total_amount), 0) FROM orders) AS totalRevenue,
      (SELECT COUNT(*) FROM orders WHERE status = 'DELIVERED') AS deliveredOrders
  `);

  const [recentOrders] = await pool.query(`
    SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at,
           u.name AS customer_name, r.name AS restaurant_name
    FROM orders o
    JOIN users u ON u.id = o.user_id
    JOIN restaurants r ON r.id = o.restaurant_id
    ORDER BY o.created_at DESC
    LIMIT 10
  `);

  const [restaurants] = await pool.query(`
    SELECT r.id, r.name, r.cuisine, u.name AS owner_name, 
           COUNT(o.id) AS order_count, COALESCE(SUM(o.total_amount), 0) AS revenue
    FROM restaurants r
    JOIN users u ON u.id = r.owner_id
    LEFT JOIN orders o ON o.restaurant_id = r.id
    GROUP BY r.id, r.name, r.cuisine, u.name
    ORDER BY revenue DESC
    LIMIT 10
  `);

  res.json({ totals, recentOrders, restaurants });
}));

// Restaurant Owner Dashboard
app.get("/api/dashboard/owner", authenticate, authorize("RESTAURANT_OWNER"), asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [[restaurant]] = await pool.query(`
    SELECT id, name, cuisine, address, city, delivery_time, minimum_order, description, image_url
    FROM restaurants WHERE owner_id = ? LIMIT 1
  `, [userId]);

  if (!restaurant) {
    return res.json({ restaurant: null, stats: null, recentOrders: [], topItems: [] });
  }

  const [[stats]] = await pool.query(`
    SELECT
      COUNT(DISTINCT o.id) AS total_orders,
      COALESCE(SUM(o.total_amount), 0) AS total_revenue,
      COUNT(DISTINCT o.user_id) AS unique_customers,
      COUNT(CASE WHEN o.status = 'DELIVERED' THEN 1 END) AS delivered_orders,
      COUNT(CASE WHEN o.status = 'CANCELLED' THEN 1 END) AS cancelled_orders,
      COUNT(mi.id) AS menu_items
    FROM restaurants r
    LEFT JOIN orders o ON o.restaurant_id = r.id
    LEFT JOIN menu_items mi ON mi.restaurant_id = r.id
    WHERE r.id = ?
  `, [restaurant.id]);

  const [recentOrders] = await pool.query(`
    SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at, u.name AS customer_name
    FROM orders o
    JOIN users u ON u.id = o.user_id
    WHERE o.restaurant_id = ?
    ORDER BY o.created_at DESC
    LIMIT 10
  `, [restaurant.id]);

  const [topItems] = await pool.query(`
    SELECT mi.id, mi.name, COUNT(oi.id) AS order_count, 
           COALESCE(SUM(oi.line_total), 0) AS revenue
    FROM menu_items mi
    LEFT JOIN order_items oi ON oi.menu_item_id = mi.id
    WHERE mi.restaurant_id = ?
    GROUP BY mi.id, mi.name
    ORDER BY order_count DESC
    LIMIT 8
  `, [restaurant.id]);

  res.json({ restaurant, stats, recentOrders, topItems });
}));

// User/Customer Dashboard
app.get("/api/dashboard/user", authenticate, authorize("USER"), asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [myOrders] = await pool.query(`
    SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at, r.name AS restaurant_name
    FROM orders o
    JOIN restaurants r ON r.id = o.restaurant_id
    WHERE o.user_id = ?
    ORDER BY o.created_at DESC
    LIMIT 10
  `, [userId]);

  const [[stats]] = await pool.query(`
    SELECT
      COUNT(*) AS total_orders,
      COALESCE(SUM(o.total_amount), 0) AS total_spent,
      COUNT(CASE WHEN o.status = 'DELIVERED' THEN 1 END) AS delivered_orders
    FROM orders o
    WHERE o.user_id = ?
  `, [userId]);

  const [favoriteRestaurants] = await pool.query(`
    SELECT r.id, r.name, r.cuisine, r.image_url, r.rating, COUNT(o.id) AS order_count
    FROM restaurants r
    LEFT JOIN orders o ON o.restaurant_id = r.id AND o.user_id = ?
    WHERE o.id IS NOT NULL
    GROUP BY r.id, r.name, r.cuisine, r.image_url, r.rating
    ORDER BY order_count DESC
    LIMIT 6
  `, [userId]);

  res.json({ myOrders, stats, favoriteRestaurants });
}));

app.get("/api/restaurants", asyncHandler(async (_req, res) => {
  const [rows] = await pool.query(`
    SELECT r.*, u.name AS owner_name,
           COUNT(mi.id) AS item_count,
           COALESCE(AVG(rv.rating), 0) AS rating
    FROM restaurants r
    LEFT JOIN users u ON u.id = r.owner_id
    LEFT JOIN menu_items mi ON mi.restaurant_id = r.id AND mi.is_available = 1
    LEFT JOIN reviews rv ON rv.restaurant_id = r.id
    GROUP BY r.id, u.name
    ORDER BY r.is_featured DESC, r.name
  `);
  res.json(rows);
}));

app.get("/api/restaurants/:id/menu", asyncHandler(async (req, res) => {
  const [items] = await pool.query(
    `SELECT * FROM menu_items WHERE restaurant_id = ? ORDER BY category, name`,
    [req.params.id]
  );
  res.json(items);
}));

app.post("/api/restaurants", asyncHandler(async (req, res) => {
  const { ownerId, name, cuisine, imageUrl, address, city, deliveryTime, minimumOrder, description } = req.body;
  const [result] = await pool.query(
    `INSERT INTO restaurants
     (owner_id, name, cuisine, image_url, address, city, delivery_time, minimum_order, description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [ownerId, name, cuisine, imageUrl, address, city, deliveryTime, minimumOrder, description]
  );
  res.status(201).json({ id: result.insertId });
}));

app.post("/api/menu-items", asyncHandler(async (req, res) => {
  const { restaurantId, name, description, price, category, imageUrl, isVeg, isAvailable } = req.body;
  const [result] = await pool.query(
    `INSERT INTO menu_items
     (restaurant_id, name, description, price, category, image_url, is_veg, is_available)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [restaurantId, name, description, price, category, imageUrl, Boolean(isVeg), isAvailable !== false]
  );
  res.status(201).json({ id: result.insertId });
}));

app.put("/api/menu-items/:id", asyncHandler(async (req, res) => {
  const { name, description, price, category, imageUrl, isVeg, isAvailable } = req.body;
  await pool.query(
    `UPDATE menu_items
     SET name = ?, description = ?, price = ?, category = ?, image_url = ?, is_veg = ?, is_available = ?
     WHERE id = ?`,
    [name, description, price, category, imageUrl, Boolean(isVeg), Boolean(isAvailable), req.params.id]
  );
  res.json({ ok: true });
}));

app.get("/api/orders", asyncHandler(async (req, res) => {
  const { restaurantId, userId } = req.query;
  const params = [];
  const filters = [];
  if (restaurantId) {
    filters.push("o.restaurant_id = ?");
    params.push(restaurantId);
  }
  if (userId) {
    filters.push("o.user_id = ?");
    params.push(userId);
  }
  const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
  const [orders] = await pool.query(`
    SELECT o.*, u.name AS customer_name, r.name AS restaurant_name
    FROM orders o
    JOIN users u ON u.id = o.user_id
    JOIN restaurants r ON r.id = o.restaurant_id
    ${where}
    ORDER BY o.created_at DESC
  `, params);

  const [items] = await pool.query(`
    SELECT oi.*, mi.name AS item_name
    FROM order_items oi
    JOIN menu_items mi ON mi.id = oi.menu_item_id
    WHERE oi.order_id IN (${orders.length ? orders.map(() => "?").join(",") : "NULL"})
  `, orders.map((order) => order.id));

  const grouped = orders.map((order) => ({
    ...order,
    items: items.filter((item) => item.order_id === order.id)
  }));
  res.json(grouped);
}));

app.post("/api/orders", asyncHandler(async (req, res) => {
  const { userId, restaurantId, addressId, paymentMethod, items } = req.body;
  if (!items?.length) {
    return res.status(400).json({ message: "Order must include at least one item." });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const ids = items.map((item) => item.menuItemId);
    const [menuRows] = await connection.query(
      `SELECT id, price FROM menu_items WHERE id IN (${ids.map(() => "?").join(",")}) AND restaurant_id = ?`,
      [...ids, restaurantId]
    );
    const priceById = new Map(menuRows.map((item) => [item.id, Number(item.price)]));
    const subtotal = items.reduce((sum, item) => sum + (priceById.get(item.menuItemId) || 0) * item.quantity, 0);
    const deliveryFee = subtotal >= 499 ? 0 : 39;
    const taxAmount = Number((subtotal * 0.05).toFixed(2));
    const total = Number((subtotal + deliveryFee + taxAmount).toFixed(2));
    const orderNumber = `ORD-${Date.now()}`;

    const [orderResult] = await connection.query(
      `INSERT INTO orders
       (order_number, user_id, restaurant_id, address_id, subtotal, delivery_fee, tax_amount, total_amount, payment_method, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PLACED')`,
      [orderNumber, userId, restaurantId, addressId, subtotal, deliveryFee, taxAmount, total, paymentMethod || "COD"]
    );

    for (const item of items) {
      const price = priceById.get(item.menuItemId);
      if (!price) continue;
      await connection.query(
        `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?)`,
        [orderResult.insertId, item.menuItemId, item.quantity, price, price * item.quantity]
      );
    }

    await connection.commit();
    res.status(201).json({ id: orderResult.insertId, orderNumber, total });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

app.patch("/api/orders/:id/status", asyncHandler(async (req, res) => {
  const allowed = ["PLACED", "ACCEPTED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];
  if (!allowed.includes(req.body.status)) {
    return res.status(400).json({ message: "Invalid order status." });
  }
  await pool.query("UPDATE orders SET status = ? WHERE id = ?", [req.body.status, req.params.id]);
  res.json({ ok: true });
}));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong.", detail: err.message });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Restaurant backend running on port ${port}`);
});
