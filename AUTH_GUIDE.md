# Restaurant Booking App - Authentication & Role-Based Dashboards

## Overview

The application now has a complete authentication system with separate dashboards for:
- **Admin Users** - Platform management and analytics
- **Restaurant Owners** - Restaurant management and order handling
- **Regular Users/Customers** - Food ordering and browsing

---

## Architecture

### Backend (Node.js/Express)

#### New Endpoints

**Authentication Endpoints:**
- `POST /api/auth/login` - Login with email and password
  - Request: `{ email, password }`
  - Response: `{ token, user }`

- `POST /api/auth/register` - Create new user account
  - Request: `{ name, email, phone, password, role }`
  - Response: `{ token, user }`

- `GET /api/auth/me` - Get current user (requires token)
  - Response: `{ user }`

**Role-Based Dashboard Endpoints:**

- `GET /api/dashboard/admin` (Requires: ADMIN role)
  - Returns: Total users, restaurants, orders, revenue, recent orders, top restaurants

- `GET /api/dashboard/owner` (Requires: RESTAURANT_OWNER role)
  - Returns: Restaurant info, order stats, revenue, customer count, recent orders, top menu items

- `GET /api/dashboard/user` (Requires: USER role)
  - Returns: User's order history, spending, favorite restaurants

#### Authentication Middleware

All protected endpoints require:
```
Authorization: Bearer <JWT_TOKEN>
```

The middleware validates the token and extracts user information.

### Frontend (React/Vite)

#### Login Flow

1. User visits application → Redirected to Login page
2. User enters email and password
3. Backend validates credentials
4. JWT token stored in localStorage
5. User redirected to appropriate dashboard based on role

#### Dashboard Views

**Admin Dashboard:**
- 4 key metrics (Total Users, Restaurants, Orders, Revenue)
- Recent orders table
- Top performing restaurants table

**Restaurant Owner Dashboard:**
- Restaurant hero section with details
- 4 key metrics (Total Orders, Revenue, Customers, Delivered Orders)
- Recent orders management
- Top menu items performance

**Customer Dashboard:**
- Browse all restaurants
- Select restaurant to view menu
- Add items to cart
- View order summary with pricing breakdown

---

## Demo Credentials

Test the application with these credentials:

### Admin Account
```
Email: admin@restaurantpro.com
Password: admin123
```
Access: System-wide analytics and management

### Restaurant Owner Account
```
Email: owner.tandoori@restaurantpro.com
Password: owner123
```
Access: Manages "Tandoori House" restaurant

### Customer Account
```
Email: aarav@example.com
Password: user123
```
Access: Browse restaurants and place orders

---

## Setup & Installation

### Backend Setup

1. Install JWT package:
```bash
cd backend
npm install jsonwebtoken
```

2. Start backend server:
```bash
npm run dev
# or
npm start
```

### Frontend Setup

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Start frontend development server:
```bash
npm run dev
```

3. Open browser and navigate to `http://localhost:3000`

---

## Database Schema

The authentication system uses the existing `users` table with the following structure:

```sql
CREATE TABLE users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN', 'RESTAURANT_OWNER', 'USER') NOT NULL DEFAULT 'USER',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;
```

Sample data is pre-seeded with demo users for testing.

---

## Features Implemented

### ✅ Authentication System
- JWT-based authentication
- Password validation
- Token refresh mechanism
- Logout functionality with cleanup

### ✅ Role-Based Access Control (RBAC)
- Three user roles with distinct permissions
- Role-specific dashboard endpoints
- Protected routes on frontend and backend

### ✅ Admin Dashboard
- System-wide statistics
- User and restaurant management
- Revenue tracking
- Order monitoring

### ✅ Restaurant Owner Dashboard
- Restaurant performance metrics
- Order management
- Menu item analytics
- Customer insights

### ✅ Customer Dashboard
- Restaurant browsing
- Menu browsing
- Shopping cart management
- Order placement

### ✅ UI/UX
- Beautiful, responsive design
- Login page with demo credentials
- User profile display in sidebar
- Logout button
- Loading states and error handling

---

## API Usage Examples

### Login Request
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@restaurantpro.com",
    "password": "admin123"
  }'
```

### Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "admin@restaurantpro.com",
    "role": "ADMIN",
    "name": "Platform Admin"
  }
}
```

### Protected Endpoint Request
```bash
curl -X GET http://localhost:5000/api/dashboard/admin \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Future Enhancements

- Email verification during registration
- Password reset functionality
- Rate limiting on login attempts
- Refresh token mechanism
- User profile management
- Role upgrade/downgrade workflow
- Restaurant approval workflow for new owners
- Order status tracking notifications

---

## Troubleshooting

### "Invalid credentials" error
- Verify email and password match the demo credentials
- Check that the database has the seed data loaded

### "No token provided" error
- Make sure you're logged in
- Check that token is stored in localStorage
- Try logging out and back in

### CORS errors
- Ensure `CORS_ORIGIN` environment variable is set correctly
- Default allows all origins: `*`

### Database connection errors
- Verify MySQL server is running
- Check database connection details in `.env`
- Ensure `rest_db` database exists and is initialized

---

## Support

For issues or questions, check:
1. Browser console for JavaScript errors
2. Network tab for API response codes
3. Backend server logs for detailed error messages
4. Database connection and tables existence
