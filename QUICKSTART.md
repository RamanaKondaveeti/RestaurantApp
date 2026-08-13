# Quick Start Guide - Authentication System

## 🚀 Getting Started

### Step 1: Start Backend Server
```bash
cd backend
npm install jsonwebtoken  # Install new dependency
npm run dev              # Start development server
```
Server runs on: `http://localhost:5000`

### Step 2: Start Frontend Server
```bash
cd frontend
npm run dev             # Start development server
```
Frontend runs on: `http://localhost:3000`

### Step 3: Login with Demo Account

Open browser to `http://localhost:3000` and click one of the demo credential buttons:

**Admin Panel**
- Click the blue **Admin** button
- Or manually enter:
  - Email: `admin@restaurantpro.com`
  - Password: `admin123`

**Restaurant Owner Panel**
- Click the yellow **Restaurant Owner** button
- Or manually enter:
  - Email: `owner.tandoori@restaurantpro.com`
  - Password: `owner123`

**Customer View**
- Click the green **Customer** button
- Or manually enter:
  - Email: `aarav@example.com`
  - Password: `user123`

---

## 📊 What You Can Do

### Admin Features
- ✅ View system-wide statistics
- ✅ See all restaurants and their performance
- ✅ Monitor all platform orders
- ✅ Track total revenue
- ✅ View customer database

### Restaurant Owner Features
- ✅ View your restaurant details
- ✅ See order history for your restaurant
- ✅ Track revenue and customer metrics
- ✅ View top performing menu items
- ✅ Monitor order statuses

### Customer Features
- ✅ Browse all restaurants
- ✅ View restaurant menus
- ✅ Add items to shopping cart
- ✅ View order summary
- ✅ Manage cart quantities

---

## 🔐 How Authentication Works

1. **Login**: Enter credentials → Backend validates → Receives JWT token
2. **Token Storage**: JWT stored in browser's localStorage
3. **Protected Access**: Token sent with each API request in Authorization header
4. **Role Check**: Backend validates token and checks user role for endpoint access
5. **Logout**: Token removed from localStorage, user redirected to login

---

## 📁 File Changes

### Backend Files Modified
- `backend/src/index.js` - Added authentication middleware and endpoints
- `backend/package.json` - Added `jsonwebtoken` dependency

### Frontend Files Modified
- `frontend/src/main.jsx` - Complete component rewrite with auth
- `frontend/src/styles.css` - Added login page and auth styling

---

## 🧪 Testing Different Roles

Test the complete role-based access by:

1. **Login as Admin** 
   - See: System statistics, all restaurants, all orders
   
2. **Logout** 
   - Click "Logout" button in sidebar
   
3. **Login as Restaurant Owner**
   - See: Only your restaurant data, your orders
   
4. **Logout and Login as Customer**
   - See: Restaurant browsing and ordering interface

---

## 💡 Key Features

✨ **Three Separate Dashboards**
- Each role has a completely different UI tailored to their needs

🔒 **JWT Authentication**
- Secure token-based authentication
- Tokens expire after 24 hours

📱 **Responsive Design**
- Works on desktop, tablet, and mobile
- Mobile-optimized login form

🎨 **Beautiful UI**
- Clean, modern design
- Consistent color scheme
- Easy-to-use navigation

⚡ **Fast Performance**
- Lightweight JWT tokens
- Efficient API endpoints
- Quick page loads

---

## 🆘 Troubleshooting

**Can't log in?**
- Make sure backend server is running on port 5000
- Check that you're using correct demo credentials
- Check browser console for errors

**Showing loading screen?**
- Wait a moment for API to respond
- Check browser Network tab for failed requests
- Verify backend is running

**Logged in but can't see data?**
- Make sure database is initialized with seed data
- Check browser console for error messages
- Try refreshing the page

**CORS errors?**
- Backend server may not be running
- Check that frontend is accessing correct API_BASE_URL

---

## 📞 Next Steps

1. **Test all three roles** to understand the different dashboards
2. **Explore the API** - Check `AUTH_GUIDE.md` for detailed API documentation
3. **Customize credentials** - Update demo passwords in backend
4. **Add real users** - Implement registration for new users
5. **Enhance security** - Add rate limiting, password hashing with bcrypt

---

## ✅ You're All Set!

The authentication system is now live. Start by logging in with a demo account and exploring the different dashboards based on your role.

**Enjoy your restaurant management system!** 🍽️
