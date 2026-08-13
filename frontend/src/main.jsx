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

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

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
  const handleQuickLogin = (role) => {
    // Map roles to demo users
    const roleMap = {
      ADMIN: { id: 1, name: "Platform Admin", email: "admin@restaurantpro.com", role: "ADMIN" },
      RESTAURANT_OWNER: { id: 2, name: "Rohan Mehta", email: "owner.tandoori@restaurantpro.com", role: "RESTAURANT_OWNER" },
      USER: { id: 5, name: "Aarav Sharma", email: "aarav@example.com", role: "USER" }
    };
    
    const user = roleMap[role];
    const dummyToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo.token";
    onLogin(user, dummyToken);
  };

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
            onClick={() => handleQuickLogin("ADMIN")}
          >
            <ShieldCheck size={24} />
            <span>Admin</span>
            <small>Platform Management</small>
          </button>

          <button 
            className="role-btn owner-role"
            onClick={() => handleQuickLogin("RESTAURANT_OWNER")}
          >
            <Store size={24} />
            <span>Restaurant Owner</span>
            <small>Manage Your Restaurant</small>
          </button>

          <button 
            className="role-btn user-role"
            onClick={() => handleQuickLogin("USER")}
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

// New Main App Component with Auth
function AppWithAuth() {
  const [authState, setAuthState] = useState({
    isLoggedIn: false,
    user: null,
    token: null,
    loading: true
  });
  const [view, setView] = useState("login");

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const user = localStorage.getItem("authUser");
    if (token && user) {
      setAuthState({
        isLoggedIn: true,
        user: JSON.parse(user),
        token,
        loading: false
      });
      setView("dashboard");
    } else {
      setAuthState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  const handleLogin = (user, token) => {
    setAuthState({
      isLoggedIn: true,
      user,
      token,
      loading: false
    });
    localStorage.setItem("authToken", token);
    localStorage.setItem("authUser", JSON.stringify(user));
    setView("dashboard");
  };

  const handleLogout = () => {
    setAuthState({
      isLoggedIn: false,
      user: null,
      token: null,
      loading: false
    });
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    setView("login");
  };

  if (authState.loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="app-shell">
      {authState.isLoggedIn ? (
        <>
          <SidebarAuth user={authState.user} onLogout={handleLogout} />
          <main className="main">
            <TopbarAuth user={authState.user} onLogout={handleLogout} />
            {authState.user.role === "ADMIN" && <AdminDashboardAuth token={authState.token} />}
            {authState.user.role === "RESTAURANT_OWNER" && <RestaurantOwnerDashboardAuth token={authState.token} />}
            {authState.user.role === "USER" && <UserDashboardAuth token={authState.token} />}
          </main>
        </>
      ) : (
        <LoginPage onLogin={handleLogin} />
      )}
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

      <nav className="sidebar-nav">
        <a href="#" className="nav-item active">
          <LayoutDashboard size={18} /> Dashboard
        </a>
      </nav>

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
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/admin`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch dashboard");
      const data = await response.json();
      setDashboardData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="content">Loading...</div>;
  if (error) return <div className="content error">{error}</div>;
  if (!dashboardData) return <div className="content">No data</div>;

  return (
    <div className="content-grid">
      <div className="metrics">
        <Metric icon={Users} label="Total Users" value={dashboardData.totals.totalUsers} accent="blue" />
        <Metric icon={Store} label="Restaurants" value={dashboardData.totals.totalRestaurants} accent="mint" />
        <Metric icon={ListOrdered} label="Total Orders" value={dashboardData.totals.totalOrders} accent="coral" />
        <Metric icon={IndianRupee} label="Total Revenue" value={formatCurrency(dashboardData.totals.totalRevenue)} accent="gold" />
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
          {dashboardData.recentOrders.map((order) => (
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
          {dashboardData.restaurants.map((restaurant) => (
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
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/owner`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch dashboard");
      const data = await response.json();
      setDashboardData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="content">Loading...</div>;
  if (error) return <div className="content error">{error}</div>;
  if (!dashboardData || !dashboardData.restaurant) {
    return <div className="content">No restaurant found. Please contact support.</div>;
  }

  const { restaurant, stats, recentOrders, topItems } = dashboardData;

  return (
    <div className="content-grid">
      <div className="restaurant-hero">
        <img src={restaurant.image_url} alt={restaurant.name} />
        <div>
          <h2>{restaurant.name}</h2>
          <p>{restaurant.cuisine}</p>
          <span>{restaurant.address}, {restaurant.city} • {restaurant.delivery_time} delivery</span>
        </div>
      </div>

      <div className="metrics">
        <Metric icon={ListOrdered} label="Total Orders" value={stats.total_orders} accent="coral" />
        <Metric icon={IndianRupee} label="Revenue" value={formatCurrency(stats.total_revenue)} accent="gold" />
        <Metric icon={Users} label="Customers" value={stats.unique_customers} accent="blue" />
        <Metric icon={TrendingUp} label="Delivered" value={stats.delivered_orders} accent="mint" />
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
          {recentOrders.map((order) => (
            <div className="table-row" key={order.id}>
              <strong>{order.order_number}</strong>
              <span>{order.customer_name}</span>
              <span className={`status ${order.status.toLowerCase().replace(/_/g, "-")}`}>
                {order.status.replace(/_/g, " ")}
              </span>
              <strong>{formatCurrency(order.total_amount)}</strong>
              <span>{new Date(order.created_at).toLocaleDateString()}</span>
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
          {topItems.map((item) => (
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
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    fetchDashboardData();
    fetchRestaurants();
  }, []);

  useEffect(() => {
    if (selectedRestaurant) {
      fetchMenuItems(selectedRestaurant.id);
    }
  }, [selectedRestaurant]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/user`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!response.ok) throw new Error("Failed to fetch dashboard");
      const data = await response.json();
      setDashboardData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchRestaurants = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/restaurants`);
      if (!response.ok) throw new Error("Failed to fetch restaurants");
      const data = await response.json();
      setRestaurants(data);
      if (data.length > 0) setSelectedRestaurant(data[0]);
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchMenuItems = async (restaurantId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/restaurants/${restaurantId}/menu`);
      if (!response.ok) throw new Error("Failed to fetch menu");
      const data = await response.json();
      setMenuItems(data);
    } catch (err) {
      setError(err.message);
    }
  };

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

  if (loading) return <div className="content">Loading...</div>;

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
            <img src={restaurant.image_url} alt={restaurant.name} />
            <strong>{restaurant.name}</strong>
            <span>{restaurant.cuisine}</span>
            <small>{restaurant.rating} · {restaurant.delivery_time} · Min {formatCurrency(restaurant.minimum_order)}</small>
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
              <span><Clock size={16} /> {selectedRestaurant.delivery_time}</span>
            </div>
            <div className="menu-grid">
              {menuItems.map((item) => (
                <article className="menu-item" key={item.id}>
                  <div>
                    <span className={item.is_veg ? "veg" : "nonveg"}>{item.is_veg ? "Veg" : "Non Veg"}</span>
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
