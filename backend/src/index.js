const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const path = require("path");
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

app.get("/api/health", asyncHandler(async (_req, res) => {
  const [rows] = await pool.query("SELECT 1 AS ok");
  res.json({ status: "ok", database: rows[0].ok === 1 });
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
