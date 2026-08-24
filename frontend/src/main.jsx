import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BarChart3,
  Bike,
  ChefHat,
  Clock,
  IndianRupee,
  ListOrdered,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  TrendingUp,
  Users
} from "lucide-react";
import "./styles.css";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

const restaurants = [
  {
    id: 1,
    name: "Tandoori House",
    cuisine: "North Indian, Mughlai",
    rating: 4.6,
    deliveryTime: "28 min",
    imageUrl: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=80",
    minimumOrder: 199,
    city: "Hyderabad",
    offer: "50% off up to Rs. 100",
    distance: "2.1 km"
  },
  {
    id: 2,
    name: "Urban Biryani Co.",
    cuisine: "Biryani, Kebabs",
    rating: 4.8,
    deliveryTime: "34 min",
    imageUrl: "https://images.unsplash.com/photo-1631515242808-497c3fbd3972?auto=format&fit=crop&w=1000&q=80",
    minimumOrder: 249,
    city: "Bengaluru",
    offer: "Free delivery",
    distance: "3.4 km"
  },
  {
    id: 3,
    name: "Fresh Bowl Kitchen",
    cuisine: "Healthy, Salads, Bowls",
    rating: 4.4,
    deliveryTime: "22 min",
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=80",
    minimumOrder: 149,
    city: "Pune",
    offer: "Rs. 75 off above Rs. 299",
    distance: "1.8 km"
  },
  {
    id: 4,
    name: "Pizza Street",
    cuisine: "Pizza, Pasta, Fast Food",
    rating: 4.5,
    deliveryTime: "31 min",
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80",
    minimumOrder: 179,
    city: "Mumbai",
    offer: "Buy 1 get 1",
    distance: "2.7 km"
  },
  {
    id: 5,
    name: "Chaat Bazaar",
    cuisine: "Street Food, Chaat, Snacks",
    rating: 4.3,
    deliveryTime: "19 min",
    imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1000&q=80",
    minimumOrder: 99,
    city: "Delhi",
    offer: "20% off today",
    distance: "1.2 km"
  }
];

const initialMenu = [
  { id: 1, restaurantId: 1, name: "Paneer Butter Masala", category: "Main Course", price: 249, isVeg: true, isAvailable: true, description: "Creamy tomato gravy with soft paneer cubes." },
  { id: 2, restaurantId: 1, name: "Butter Naan", category: "Breads", price: 59, isVeg: true, isAvailable: true, description: "Tandoor-baked naan brushed with butter." },
  { id: 3, restaurantId: 1, name: "Chicken Tikka", category: "Starters", price: 299, isVeg: false, isAvailable: true, description: "Charred tikka with mint chutney." },
  { id: 4, restaurantId: 2, name: "Hyderabadi Chicken Biryani", category: "Biryani", price: 329, isVeg: false, isAvailable: true, description: "Dum-cooked rice, tender chicken and salan." },
  { id: 5, restaurantId: 2, name: "Veg Dum Biryani", category: "Biryani", price: 249, isVeg: true, isAvailable: true, description: "Layered basmati rice with spiced vegetables." },
  { id: 6, restaurantId: 3, name: "Protein Power Bowl", category: "Bowls", price: 279, isVeg: true, isAvailable: true, description: "Quinoa, paneer, sprouts and house dressing." },
  { id: 7, restaurantId: 3, name: "Greek Salad", category: "Salads", price: 219, isVeg: true, isAvailable: true, description: "Fresh greens, olives, feta and lemon dressing." },
  { id: 8, restaurantId: 4, name: "Farmhouse Pizza", category: "Pizza", price: 349, isVeg: true, isAvailable: true, description: "Loaded veggies, mozzarella and herbed sauce." },
  { id: 9, restaurantId: 4, name: "Peri Peri Chicken Pizza", category: "Pizza", price: 429, isVeg: false, isAvailable: true, description: "Spicy chicken, peppers and cheese pull." },
  { id: 10, restaurantId: 5, name: "Dahi Papdi Chaat", category: "Chaat", price: 129, isVeg: true, isAvailable: true, description: "Crisp papdi, curd, chutneys and sev." },
  { id: 11, restaurantId: 5, name: "Aloo Tikki Chaat", category: "Chaat", price: 119, isVeg: true, isAvailable: true, description: "Golden tikki with spicy ragda and chutneys." }
];

const initialOrders = [
  { id: 101, orderNumber: "ORD-1729", restaurantId: 1, customer: "Aarav Sharma", status: "PREPARING", total: 557, items: "Paneer Butter Masala x1, Butter Naan x3", time: "12 min ago" },
  { id: 102, orderNumber: "ORD-1730", restaurantId: 2, customer: "Neha Iyer", status: "ACCEPTED", total: 386, items: "Hyderabadi Chicken Biryani x1", time: "18 min ago" },
  { id: 103, orderNumber: "ORD-1731", restaurantId: 4, customer: "Kabir Khan", status: "DELIVERED", total: 466, items: "Farmhouse Pizza x1", time: "42 min ago" },
  { id: 104, orderNumber: "ORD-1732", restaurantId: 5, customer: "Meera Rao", status: "PLACED", total: 221, items: "Dahi Papdi Chaat x1, Aloo Tikki Chaat x1", time: "Just now" }
];

function App() {
  const [role, setRole] = useState(null);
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

  function updateCartQuantity(itemId, quantity) {
    setCart((current) => quantity <= 0
      ? current.filter((item) => item.id !== itemId)
      : current.map((item) => item.id === itemId ? { ...item, quantity } : item)
    );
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

  if (!role) {
    return <LoginPage onSelectRole={setRole} />;
  }

  return (
    <div className="app-shell">
      <Sidebar role={role} onLogout={() => setRole(null)} />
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
            updateCartQuantity={updateCartQuantity}
            placeOrder={placeOrder}
          />
        )}
      </main>
    </div>
  );
}

function LoginPage({ onSelectRole }) {
  return (
    <main className="login-page">
      <section className="login-hero">
        <div className="login-brand">
          <ChefHat size={34} />
          <span>FoodDash</span>
        </div>
        <h1>Choose your dashboard</h1>
        <p>No forms, no passwords. Pick a role and jump straight into the demo interface.</p>
        <div className="login-actions" aria-label="Dashboard roles">
          <button className="login-role admin-role" onClick={() => onSelectRole("admin")}>
            <ShieldCheck size={22} />
            Admin
          </button>
          <button className="login-role user-role" onClick={() => onSelectRole("user")}>
            <ShoppingBag size={22} />
            User
          </button>
          <button className="login-role restaurant-role" onClick={() => onSelectRole("restaurant")}>
            <Store size={22} />
            Restaurant
          </button>
        </div>
      </section>
    </main>
  );
}

function Sidebar({ role, onLogout }) {
  const roleLabel = role === "admin" ? "Admin" : role === "restaurant" ? "Restaurant" : "User";

  return (
    <aside className="sidebar">
      <div className="brand">
        <ChefHat size={28} />
        <div>
          <strong>FoodDash</strong>
          <span>{roleLabel} interface</span>
        </div>
      </div>
      <div className="user-info">
        <div className="user-avatar">{roleLabel.charAt(0)}</div>
        <div>
          <p className="user-name">Demo {roleLabel}</p>
          <p className="user-role">Button-only access</p>
        </div>
      </div>
      <button className="logout-btn" onClick={onLogout}>
        <LogOut size={18} /> Back to roles
      </button>
    </aside>
  );
}

function Topbar({ role }) {
  const labels = {
    admin: "Admin dashboard",
    restaurant: "Restaurant dashboard",
    user: "Order food online"
  };

  return (
    <header className="topbar">
      <div>
        <p>Fresh delivery demo</p>
        <h1>{labels[role]}</h1>
      </div>
      <div className="search">
        <Search size={18} />
        <input placeholder="Search biryani, pizza, chaat" />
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
        <Metric icon={Store} label="Restaurants" value={restaurants.length} accent="mint" />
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
          <span>{restaurant.rating} rating - {restaurant.deliveryTime} delivery</span>
        </div>
      </div>
      <div className="metrics">
        <Metric icon={ListOrdered} label="Live Orders" value={orders.length} accent="coral" />
        <Metric icon={IndianRupee} label="Today Sales" value={formatCurrency(2234)} accent="gold" />
        <Metric icon={TrendingUp} label="Rating" value={restaurant.rating} accent="mint" />
        <Metric icon={ShoppingBag} label="Menu Items" value={menuItems.length} accent="blue" />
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
      <section className="panel">
        <h2>Menu Management</h2>
        <div className="menu-grid">
          {menuItems.map((item) => <MenuRow key={item.id} item={item} />)}
        </div>
      </section>
      <section className="panel wide">
        <h2>Restaurant Orders</h2>
        <OrderTable orders={orders} />
      </section>
    </div>
  );
}

function UserDashboard({ restaurants, selectedRestaurant, setSelectedRestaurant, menuItems, cart, addToCart, updateCartQuantity, placeOrder }) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05);
  const deliveryFee = subtotal >= 499 || subtotal === 0 ? 0 : 39;

  return (
    <div className="food-home">
      <section className="food-hero">
        <div>
          <span className="hero-pill">Fast delivery near you</span>
          <h2>Discover restaurants and order your favourites</h2>
          <p>Five fake restaurants are ready for this demo, with offers, ratings, menus and a cart.</p>
        </div>
      </section>
      <section className="category-strip" aria-label="Food categories">
        {["Biryani", "Pizza", "Chaat", "Healthy", "North Indian"].map((category) => (
          <button key={category}>{category}</button>
        ))}
      </section>
      <div className="user-layout">
        <section className="restaurant-list">
          <h3>Restaurants</h3>
          {restaurants.map((restaurant) => (
            <button
              className={`restaurant-card ${selectedRestaurant.id === restaurant.id ? "selected" : ""}`}
              key={restaurant.id}
              onClick={() => setSelectedRestaurant(restaurant)}
            >
              <img src={restaurant.imageUrl} alt={restaurant.name} />
              <span className="offer-tag">{restaurant.offer}</span>
              <strong>{restaurant.name}</strong>
              <span>{restaurant.cuisine}</span>
              <small><Star size={13} /> {restaurant.rating} - {restaurant.deliveryTime} - {restaurant.distance}</small>
            </button>
          ))}
        </section>
        <section className="panel menu-panel">
          <div className="restaurant-heading">
            <div>
              <h2>{selectedRestaurant.name}</h2>
              <p>{selectedRestaurant.cuisine} - {selectedRestaurant.city}</p>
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
                <button onClick={() => updateCartQuantity(item.id, item.quantity - 1)}>-</button>
                <strong>{item.quantity}</strong>
                <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
            </div>
          ))}
          <div className="bill">
            <span>Subtotal <b>{formatCurrency(subtotal)}</b></span>
            <span>Delivery <b>{formatCurrency(deliveryFee)}</b></span>
            <span>Taxes <b>{formatCurrency(tax)}</b></span>
            <strong>Total {formatCurrency(subtotal + deliveryFee + tax)}</strong>
          </div>
          <button className="place-order" disabled={!cart.length} onClick={placeOrder}><Bike size={18} /> Place Order</button>
        </aside>
      </div>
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
        <p>{item.category} - {item.description}</p>
      </div>
      <strong>{formatCurrency(item.price)}</strong>
      <span className={item.isAvailable ? "available" : "offline"}>{item.isAvailable ? "Available" : "Offline"}</span>
    </article>
  );
}

createRoot(document.getElementById("root")).render(<App />);
