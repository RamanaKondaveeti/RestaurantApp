import React, { useMemo, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BarChart3,
  Bike,
  ChefHat,
  Clock,
  IndianRupee,
  LayoutDashboard,
  ListOrdered,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  LogOut,
  TrendingUp,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import "./styles.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://13.232.31.57:5000/api";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

// Demo credentials for testing
const DEMO_USERS = {
  admin: { email: "admin@restaurantpro.com", password: "admin123" },
  owner: { email: "owner.tandoori@restaurantpro.com", password: "owner123" },
  user: { email: "aarav@example.com", password: "user123" }
};

const restaurants = [
  {
    id: 1,
    name: "Tandoori House",
    cuisine: "North Indian, Mughlai",
    rating: 4.6,
    deliveryTime: "28 min",
    imageUrl: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=80",
    minimumOrder: 199,
    city: "Hyderabad"
  },
  {
    id: 2,
    name: "Urban Biryani Co.",
    cuisine: "Biryani, Kebabs",
    rating: 4.8,
    deliveryTime: "34 min",
    imageUrl: "https://images.unsplash.com/photo-1631515242808-497c3fbd3972?auto=format&fit=crop&w=1000&q=80",
    minimumOrder: 249,
    city: "Bengaluru"
  },
  {
    id: 3,
    name: "Fresh Bowl Kitchen",
    cuisine: "Healthy, Salads, Bowls",
    rating: 4.4,
    deliveryTime: "22 min",
    imageUrl: "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=1000&q=80",
    minimumOrder: 149,
    city: "Pune"
  }
];

const initialMenu = [
  { id: 1, restaurantId: 1, name: "Paneer Butter Masala", category: "Main Course", price: 249, isVeg: true, isAvailable: true, description: "Creamy tomato gravy with soft paneer cubes." },
  { id: 2, restaurantId: 1, name: "Butter Naan", category: "Breads", price: 59, isVeg: true, isAvailable: true, description: "Tandoor baked naan brushed with butter." },
  { id: 3, restaurantId: 1, name: "Chicken Tikka", category: "Starters", price: 299, isVeg: false, isAvailable: true, description: "Charred tikka with mint chutney." },
  { id: 4, restaurantId: 2, name: "Hyderabadi Chicken Biryani", category: "Biryani", price: 329, isVeg: false, isAvailable: true, description: "Dum cooked rice, tender chicken, salan." },
  { id: 5, restaurantId: 2, name: "Veg Dum Biryani", category: "Biryani", price: 249, isVeg: true, isAvailable: true, description: "Layered basmati rice with vegetables." },
  { id: 6, restaurantId: 3, name: "Protein Power Bowl", category: "Bowls", price: 279, isVeg: true, isAvailable: true, description: "Quinoa, paneer, sprouts and house dressing." },
  { id: 7, restaurantId: 3, name: "Greek Salad", category: "Salads", price: 219, isVeg: true, isAvailable: true, description: "Fresh greens, olives, feta and lemon dressing." }
];

const initialOrders = [
  { id: 101, orderNumber: "ORD-1729", restaurantId: 1, customer: "Aarav Sharma", status: "PREPARING", total: 557, items: "Paneer Butter Masala x1, Butter Naan x3", time: "12 min ago" },
  { id: 102, orderNumber: "ORD-1730", restaurantId: 2, customer: "Neha Iyer", status: "ACCEPTED", total: 386, items: "Hyderabadi Chicken Biryani x1", time: "18 min ago" },
  { id: 103, orderNumber: "ORD-1731", restaurantId: 3, customer: "Kabir Khan", status: "DELIVERED", total: 336, items: "Protein Power Bowl x1", time: "42 min ago" }
];

function App() {
  const [role, setRole] = useState("user");
  const [selectedRestaurant, setSelectedRestaurant] = useState(restaurants[0]);
  const [menuItems, setMenuItems] = useState(initialMenu);
  const [orders, setOrders] = useState(initialOrders);
  const [cart, setCart] = useState([]);

  const activeMenu = menuItems.filter((item) => item.restaurantId === selectedRestaurant.id);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  function addToCart(item) {
    setCart((current) => {
      const existing = current.find((cartItem) => cartItem.id === item.id);
      if (existing) {
        return current.map((cartItem) => cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem);
      }
      return [...current, { ...item, quantity: 1 }];
    });
  }

  function placeOrder() {
    if (!cart.length) return;
    const nextOrder = {
      id: Date.now(),
      orderNumber: `ORD-${Math.floor(Math.random() * 9000) + 1000}`,
      restaurantId: selectedRestaurant.id,
      customer: "Demo User",
      status: "PLACED",
      total: Math.round(cartTotal + 39 + cartTotal * 0.05),
      items: cart.map((item) => `${item.name} x${item.quantity}`).join(", "),
      time: "Just now"
    };
    setOrders([nextOrder, ...orders]);
    setCart([]);
  }

  return (
    <div className="app-shell">
      <Sidebar role={role} setRole={setRole} />
      <main className="main">
        <Topbar role={role} />
        {role === "admin" && <AdminDashboard orders={orders} menuItems={menuItems} />}
        {role === "restaurant" && (
          <RestaurantDashboard
            restaurant={restaurants[0]}
            orders={orders.filter((order) => order.restaurantId === 1)}
            menuItems={menuItems.filter((item) => item.restaurantId === 1)}
            setMenuItems={setMenuItems}
          />
        )}
        {role === "user" && (
          <UserDashboard
            restaurants={restaurants}
            selectedRestaurant={selectedRestaurant}
            setSelectedRestaurant={setSelectedRestaurant}
            menuItems={activeMenu}
            cart={cart}
            addToCart={addToCart}
            setCart={setCart}
            placeOrder={placeOrder}
          />
        )}
      </main>
    </div>
  );
}

function Sidebar({ role, setRole }) {
  const roles = [
    { id: "admin", label: "Admin", icon: ShieldCheck },
    { id: "restaurant", label: "Restaurant", icon: Store },
    { id: "user", label: "User", icon: ShoppingBag }
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <ChefHat size={28} />
        <div>
          <strong>RestaurantPro</strong>
          <span>Order management</span>
        </div>
      </div>
      <nav>
        {roles.map(({ id, label, icon: Icon }) => (
          <button key={id} className={role === id ? "active" : ""} onClick={() => setRole(id)}>
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>
      <div className="api-box">
        <span>API</span>
        <strong>{API_BASE_URL}</strong>
      </div>
    </aside>
  );
}

function Topbar({ role }) {
  const label = role === "admin" ? "Admin control center" : role === "restaurant" ? "Restaurant owner workspace" : "Food ordering";
  return (
    <header className="topbar">
      <div>
        <p>Live operations</p>
        <h1>{label}</h1>
      </div>
      <div className="search">
        <Search size={18} />
        <input placeholder="Search restaurants, orders, customers" />
      </div>
    </header>
  );
}

function Metric({ icon: Icon, label, value, accent }) {
  return (
    <section className="metric">
      <div className={accent}>
        <Icon size={22} />
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
    </section>
  );
}

function AdminDashboard({ orders, menuItems }) {
  const revenue = orders.reduce((sum, order) => sum + order.total, 0);
  return (
    <div className="content-grid">
      <div className="metrics">
        <Metric icon={Store} label="Restaurants" value="3" accent="mint" />
        <Metric icon={ListOrdered} label="Orders" value={orders.length} accent="coral" />
        <Metric icon={IndianRupee} label="Revenue" value={formatCurrency(revenue)} accent="gold" />
        <Metric icon={Users} label="Customers" value="1,248" accent="blue" />
      </div>
      <section className="panel wide">
        <div className="panel-title">
          <h2>Platform Orders</h2>
          <button><BarChart3 size={16} /> Reports</button>
        </div>
        <OrderTable orders={orders} />
      </section>
      <section className="panel">
        <h2>Restaurant Approval Queue</h2>
        {["Dosa Central", "Bombay Rolls", "Cafe Terra"].map((name) => (
          <div className="approval-row" key={name}>
            <span>{name}</span>
            <button>Review</button>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>Menu Health</h2>
        <div className="big-number">{menuItems.length}</div>
        <p>active catalog items across featured restaurants</p>
      </section>
    </div>
  );
}

function RestaurantDashboard({ restaurant, orders, menuItems, setMenuItems }) {
  const [form, setForm] = useState({ name: "", price: "", category: "Main Course", description: "", isVeg: true });

  function addItem(event) {
    event.preventDefault();
    if (!form.name || !form.price) return;
    setMenuItems((current) => [
      ...current,
      {
        id: Date.now(),
        restaurantId: restaurant.id,
        name: form.name,
        price: Number(form.price),
        category: form.category,
        description: form.description,
        isVeg: form.isVeg,
        isAvailable: true
      }
    ]);
    setForm({ name: "", price: "", category: "Main Course", description: "", isVeg: true });
  }

  return (
    <div className="content-grid">
      <div className="restaurant-hero">
        <img src={restaurant.imageUrl} alt={restaurant.name} />
        <div>
          <h2>{restaurant.name}</h2>
          <p>{restaurant.cuisine}</p>
          <span>{restaurant.rating} rating · {restaurant.deliveryTime}</span>
        </div>
      </div>
      <section className="panel">
        <h2>Add Menu Item</h2>
        <form className="item-form" onSubmit={addItem}>
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Item name" />
          <input value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="Price" type="number" min="1" />
          <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
            <option>Main Course</option>
            <option>Starters</option>
            <option>Biryani</option>
            <option>Breads</option>
            <option>Desserts</option>
          </select>
          <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Description" />
          <label className="check"><input type="checkbox" checked={form.isVeg} onChange={(event) => setForm({ ...form, isVeg: event.target.checked })} /> Veg item</label>
          <button><Plus size={16} /> Add Item</button>
        </form>
      </section>
      <section className="panel wide">
        <h2>Restaurant Orders</h2>
        <OrderTable orders={orders} />
      </section>
      <section className="panel wide">
        <h2>Menu Management</h2>
        <div className="menu-grid">
          {menuItems.map((item) => <MenuRow key={item.id} item={item} />)}
        </div>
      </section>
    </div>
  );
}

function UserDashboard({ restaurants, selectedRestaurant, setSelectedRestaurant, menuItems, cart, addToCart, setCart, placeOrder }) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05);
  const deliveryFee = subtotal >= 499 || subtotal === 0 ? 0 : 39;

  return (
    <div className="user-layout">
      <section className="restaurant-list">
        {restaurants.map((restaurant) => (
          <button
            className={`restaurant-card ${selectedRestaurant.id === restaurant.id ? "selected" : ""}`}
            key={restaurant.id}
            onClick={() => setSelectedRestaurant(restaurant)}
          >
            <img src={restaurant.imageUrl} alt={restaurant.name} />
            <strong>{restaurant.name}</strong>
            <span>{restaurant.cuisine}</span>
            <small>{restaurant.rating} · {restaurant.deliveryTime} · Min {formatCurrency(restaurant.minimumOrder)}</small>
          </button>
        ))}
      </section>
      <section className="panel menu-panel">
        <div className="restaurant-heading">
          <div>
            <h2>{selectedRestaurant.name}</h2>
            <p>{selectedRestaurant.cuisine} · {selectedRestaurant.city}</p>
          </div>
          <span><Clock size={16} /> {selectedRestaurant.deliveryTime}</span>
        </div>
        <div className="menu-grid">
          {menuItems.map((item) => (
            <article className="menu-item" key={item.id}>
              <div>
                <span className={item.isVeg ? "veg" : "nonveg"}>{item.isVeg ? "Veg" : "Non Veg"}</span>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <strong>{formatCurrency(item.price)}</strong>
              </div>
              <button onClick={() => addToCart(item)}>Add</button>
            </article>
          ))}
        </div>
      </section>
      <aside className="cart">
        <h2>Your Order</h2>
        {cart.length === 0 && <p className="empty-cart">Select items to start an order.</p>}
        {cart.map((item) => (
          <div className="cart-row" key={item.id}>
            <span>{item.name}</span>
            <div>
              <button onClick={() => setCart(cart.map((cartItem) => cartItem.id === item.id ? { ...cartItem, quantity: Math.max(1, cartItem.quantity - 1) } : cartItem))}>-</button>
              <strong>{item.quantity}</strong>
              <button onClick={() => addToCart(item)}>+</button>
            </div>
          </div>
        ))}
        <div className="bill">
          <span>Subtotal <b>{formatCurrency(subtotal)}</b></span>
          <span>Delivery <b>{formatCurrency(deliveryFee)}</b></span>
          <span>Taxes <b>{formatCurrency(tax)}</b></span>
          <strong>Total {formatCurrency(subtotal + deliveryFee + tax)}</strong>
        </div>
        <button className="place-order" onClick={placeOrder}><Bike size={18} /> Place Order</button>
      </aside>
    </div>
  );
}

function OrderTable({ orders }) {
  return (
    <div className="table">
      <div className="table-head">
        <span>Order</span>
        <span>Customer</span>
        <span>Items</span>
        <span>Status</span>
        <span>Total</span>
      </div>
      {orders.map((order) => (
        <div className="table-row" key={order.id}>
          <strong>{order.orderNumber}</strong>
          <span>{order.customer}</span>
          <span>{order.items}</span>
          <span className={`status ${order.status.toLowerCase()}`}>{order.status.replaceAll("_", " ")}</span>
          <strong>{formatCurrency(order.total)}</strong>
        </div>
      ))}
    </div>
  );
}

function MenuRow({ item }) {
  return (
    <article className="menu-row">
      <div>
        <h3>{item.name}</h3>
        <p>{item.category} · {item.description}</p>
      </div>
      <strong>{formatCurrency(item.price)}</strong>
      <span className={item.isAvailable ? "available" : "offline"}>{item.isAvailable ? "Available" : "Offline"}</span>
    </article>
  );
}

// Login Component - Simple Button Selection
function LoginPage({ onLogin }) {
  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <ChefHat size={40} />
          <h1>RestaurantPro</h1>
          <p>Order Management System</p>
        </div>

        <div className="role-selection">
          <p className="selection-title">Select Your Role</p>
          
          <button 
            className="role-btn admin-role"
            onClick={() => onLogin("ADMIN")}
          >
            <ShieldCheck size={24} />
            <span>Admin</span>
            <small>Platform Management</small>
          </button>

          <button 
            className="role-btn owner-role"
            onClick={() => onLogin("RESTAURANT_OWNER")}
          >
            <Store size={24} />
            <span>Restaurant Owner</span>
            <small>Manage Your Restaurant</small>
          </button>

          <button 
            className="role-btn user-role"
            onClick={() => onLogin("USER")}
          >
            <ShoppingBag size={24} />
            <span>Customer</span>
            <small>Order Food</small>
          </button>
        </div>

        <div className="login-footer">
          <small>Click any role to enter the system</small>
        </div>
      </div>
    </div>
  );
}

// New Main App Component with Simple Login
function AppWithAuth() {
  const [authState, setAuthState] = useState({
    isLoggedIn: false,
    user: null,
    loading: false
  });

  const handleLogin = (role) => {
    const roleMap = {
      ADMIN: { id: 1, name: "Platform Admin", role: "ADMIN" },
      RESTAURANT_OWNER: { id: 2, name: "Rohan Mehta", role: "RESTAURANT_OWNER" },
      USER: { id: 5, name: "Aarav Sharma", role: "USER" }
    };
    
    setAuthState({
      isLoggedIn: true,
      user: roleMap[role],
      loading: false
    });
  };

  const handleLogout = () => {
    setAuthState({
      isLoggedIn: false,
      user: null,
      loading: false
    });
  };

  if (!authState.isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="app-shell">
      <SidebarAuth user={authState.user} onLogout={handleLogout} />
      <main className="main">
        <TopbarAuth user={authState.user} onLogout={handleLogout} />
        <div className="content">
          {authState.user.role === "ADMIN" && <AdminDashboardAuth token="demo" />}
          {authState.user.role === "RESTAURANT_OWNER" && <RestaurantOwnerDashboardAuth token="demo" />}
          {authState.user.role === "USER" && <UserDashboardAuth token="demo" />}
        </div>
      </main>
    </div>
  );
}

function SidebarAuth({ user, onLogout }) {
  const roleLabel = {
    ADMIN: "Admin",
    RESTAURANT_OWNER: "Restaurant Owner",
    USER: "Customer"
  }[user.role];

  return (
    <aside className="sidebar">
      <div className="brand">
        <ChefHat size={28} />
        <div>
          <strong>RestaurantPro</strong>
          <span>Order management</span>
        </div>
      </div>
      
      <div className="user-info">
        <div className="user-avatar">{user.name.charAt(0)}</div>
        <div>
          <p className="user-name">{user.name}</p>
          <p className="user-role">{roleLabel}</p>
        </div>
      </div>

      <button className="logout-btn" onClick={onLogout}>
        <LogOut size={18} /> Logout
      </button>
    </aside>
  );
}

function TopbarAuth({ user, onLogout }) {
  const labels = {
    ADMIN: "Admin Control Center",
    RESTAURANT_OWNER: "Restaurant Owner Dashboard",
    USER: "Food Ordering"
  };

  return (
    <header className="topbar">
      <div>
        <p>Welcome</p>
        <h1>{labels[user.role]}</h1>
      </div>
      <div className="search">
        <Search size={18} />
        <input placeholder="Search..." />
      </div>
    </header>
  );
}

function AdminDashboardAuth({ token }) {
  const mockData = {
    totals: {
      totalUsers: 1248,
      totalRestaurants: 3,
      totalOrders: 15,
      totalRevenue: 5234.50
    },
    recentOrders: [
      { id: 101, order_number: "ORD-1729", status: "DELIVERED", total_amount: 557, customer_name: "Aarav Sharma", restaurant_name: "Tandoori House" },
      { id: 102, order_number: "ORD-1730", status: "PREPARING", total_amount: 386, customer_name: "Neha Iyer", restaurant_name: "Urban Biryani Co." },
      { id: 103, order_number: "ORD-1731", status: "OUT_FOR_DELIVERY", total_amount: 336, customer_name: "Kabir Khan", restaurant_name: "Fresh Bowl Kitchen" }
    ],
    restaurants: [
      { id: 1, name: "Tandoori House", cuisine: "North Indian", owner_name: "Rohan Mehta", order_count: 8, revenue: 2234 },
      { id: 2, name: "Urban Biryani Co.", cuisine: "Biryani", owner_name: "Sana Khan", order_count: 5, revenue: 1800 },
      { id: 3, name: "Fresh Bowl Kitchen", cuisine: "Healthy", owner_name: "Priya Nair", order_count: 2, revenue: 1200 }
    ]
  };

  return (
    <div className="content-grid">
      <div className="metrics">
        <Metric icon={Users} label="Total Users" value={mockData.totals.totalUsers} accent="blue" />
        <Metric icon={Store} label="Restaurants" value={mockData.totals.totalRestaurants} accent="mint" />
        <Metric icon={ListOrdered} label="Total Orders" value={mockData.totals.totalOrders} accent="coral" />
        <Metric icon={IndianRupee} label="Total Revenue" value={formatCurrency(mockData.totals.totalRevenue)} accent="gold" />
      </div>

      <section className="panel wide">
        <div className="panel-title">
          <h2>Recent Orders</h2>
          <button><BarChart3 size={16} /> Reports</button>
        </div>
        <div className="table">
          <div className="table-head">
            <span>Order #</span>
            <span>Customer</span>
            <span>Restaurant</span>
            <span>Status</span>
            <span>Amount</span>
          </div>
          {mockData.recentOrders.map((order) => (
            <div className="table-row" key={order.id}>
              <strong>{order.order_number}</strong>
              <span>{order.customer_name}</span>
              <span>{order.restaurant_name}</span>
              <span className={`status ${order.status.toLowerCase().replace(/_/g, "-")}`}>
                {order.status.replace(/_/g, " ")}
              </span>
              <strong>{formatCurrency(order.total_amount)}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="panel wide">
        <div className="panel-title">
          <h2>Top Performing Restaurants</h2>
        </div>
        <div className="table">
          <div className="table-head">
            <span>Restaurant</span>
            <span>Cuisine</span>
            <span>Owner</span>
            <span>Orders</span>
            <span>Revenue</span>
          </div>
          {mockData.restaurants.map((restaurant) => (
            <div className="table-row" key={restaurant.id}>
              <strong>{restaurant.name}</strong>
              <span>{restaurant.cuisine}</span>
              <span>{restaurant.owner_name}</span>
              <span>{restaurant.order_count}</span>
              <strong>{formatCurrency(restaurant.revenue)}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function RestaurantOwnerDashboardAuth({ token }) {
  const mockData = {
    restaurant: {
      id: 1,
      name: "Tandoori House",
      cuisine: "North Indian, Mughlai",
      address: "18 Jubilee Road",
      city: "Hyderabad",
      delivery_time: "28 min",
      description: "Rich curries, fresh breads and tandoor classics.",
      image_url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=80"
    },
    stats: {
      total_orders: 8,
      total_revenue: 2234,
      unique_customers: 5,
      delivered_orders: 7,
      cancelled_orders: 0,
      menu_items: 3
    },
    recentOrders: [
      { id: 101, order_number: "ORD-1729", status: "DELIVERED", total_amount: 557, customer_name: "Aarav Sharma", created_at: "2024-01-15" },
      { id: 102, order_number: "ORD-1730", status: "PREPARING", total_amount: 386, customer_name: "Neha Iyer", created_at: "2024-01-14" },
      { id: 103, order_number: "ORD-1731", status: "ACCEPTED", total_amount: 336, customer_name: "Kabir Khan", created_at: "2024-01-13" }
    ],
    topItems: [
      { id: 1, name: "Paneer Butter Masala", order_count: 5, revenue: 1245 },
      { id: 2, name: "Butter Naan", order_count: 8, revenue: 472 },
      { id: 3, name: "Chicken Tikka", order_count: 3, revenue: 897 }
    ]
  };

  return (
    <div className="content-grid">
      <div className="restaurant-hero">
        <img src={mockData.restaurant.image_url} alt={mockData.restaurant.name} />
        <div>
          <h2>{mockData.restaurant.name}</h2>
          <p>{mockData.restaurant.cuisine}</p>
          <span>{mockData.restaurant.address}, {mockData.restaurant.city} • {mockData.restaurant.delivery_time} delivery</span>
        </div>
      </div>

      <div className="metrics">
        <Metric icon={ListOrdered} label="Total Orders" value={mockData.stats.total_orders} accent="coral" />
        <Metric icon={IndianRupee} label="Revenue" value={formatCurrency(mockData.stats.total_revenue)} accent="gold" />
        <Metric icon={Users} label="Customers" value={mockData.stats.unique_customers} accent="blue" />
        <Metric icon={TrendingUp} label="Delivered" value={mockData.stats.delivered_orders} accent="mint" />
      </div>

      <section className="panel wide">
        <div className="panel-title">
          <h2>Recent Orders</h2>
        </div>
        <div className="table">
          <div className="table-head">
            <span>Order #</span>
            <span>Customer</span>
            <span>Status</span>
            <span>Amount</span>
            <span>Time</span>
          </div>
          {mockData.recentOrders.map((order) => (
            <div className="table-row" key={order.id}>
              <strong>{order.order_number}</strong>
              <span>{order.customer_name}</span>
              <span className={`status ${order.status.toLowerCase().replace(/_/g, "-")}`}>
                {order.status.replace(/_/g, " ")}
              </span>
              <strong>{formatCurrency(order.total_amount)}</strong>
              <span>{order.created_at}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel wide">
        <div className="panel-title">
          <h2>Top Menu Items</h2>
        </div>
        <div className="table">
          <div className="table-head">
            <span>Item</span>
            <span>Orders</span>
            <span>Revenue</span>
          </div>
          {mockData.topItems.map((item) => (
            <div className="table-row" key={item.id}>
              <strong>{item.name}</strong>
              <span>{item.order_count}</span>
              <strong>{formatCurrency(item.revenue)}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function UserDashboardAuth({ token }) {
  const [selectedRestaurant, setSelectedRestaurant] = useState(restaurants[0]);
  const [menuItems, setMenuItems] = useState(initialMenu);
  const [cart, setCart] = useState([]);

  const activeMenu = menuItems.filter((item) => item.restaurantId === selectedRestaurant.id);

  const addToCart = (item) => {
    setCart((current) => {
      const existing = current.find((cartItem) => cartItem.id === item.id);
      if (existing) {
        return current.map((cartItem) =>
          cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
        );
      }
      return [...current, { ...item, quantity: 1 }];
    });
  };

  const updateCartQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      setCart((current) => current.filter((item) => item.id !== itemId));
    } else {
      setCart((current) =>
        current.map((item) => (item.id === itemId ? { ...item, quantity } : item))
      );
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal >= 499 || subtotal === 0 ? 0 : 39;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;

  return (
    <div className="user-layout">
      <section className="restaurant-list">
        <h3>Restaurants</h3>
        {restaurants.map((restaurant) => (
          <button
            className={`restaurant-card ${selectedRestaurant?.id === restaurant.id ? "selected" : ""}`}
            key={restaurant.id}
            onClick={() => setSelectedRestaurant(restaurant)}
          >
            <img src={restaurant.imageUrl} alt={restaurant.name} />
            <strong>{restaurant.name}</strong>
            <span>{restaurant.cuisine}</span>
            <small>{restaurant.rating} · {restaurant.deliveryTime} · Min {formatCurrency(restaurant.minimumOrder)}</small>
          </button>
        ))}
      </section>

      <section className="panel menu-panel">
        {selectedRestaurant && (
          <>
            <div className="restaurant-heading">
              <div>
                <h2>{selectedRestaurant.name}</h2>
                <p>{selectedRestaurant.cuisine} · {selectedRestaurant.city}</p>
              </div>
              <span><Clock size={16} /> {selectedRestaurant.deliveryTime}</span>
            </div>
            <div className="menu-grid">
              {activeMenu.map((item) => (
                <article className="menu-item" key={item.id}>
                  <div>
                    <span className={item.isVeg ? "veg" : "nonveg"}>{item.isVeg ? "Veg" : "Non Veg"}</span>
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    <strong>{formatCurrency(item.price)}</strong>
                  </div>
                  <button onClick={() => addToCart(item)}>Add</button>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <aside className="cart">
        <h2>Your Order</h2>
        {cart.length === 0 && <p className="empty-cart">Select items to start an order.</p>}
        {cart.map((item) => (
          <div className="cart-row" key={item.id}>
            <span>{item.name}</span>
            <div>
              <button onClick={() => updateCartQuantity(item.id, item.quantity - 1)}>-</button>
              <strong>{item.quantity}</strong>
              <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)}>+</button>
            </div>
          </div>
        ))}
        {cart.length > 0 && (
          <div className="bill">
            <span>Subtotal <b>{formatCurrency(subtotal)}</b></span>
            <span>Delivery <b>{formatCurrency(deliveryFee)}</b></span>
            <span>Taxes <b>{formatCurrency(tax)}</b></span>
            <strong>Total {formatCurrency(total)}</strong>
          </div>
        )}
        <button className="place-order" disabled={cart.length === 0}><Bike size={18} /> Place Order</button>
      </aside>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<AppWithAuth />);
