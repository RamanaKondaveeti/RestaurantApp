# API Endpoints Reference

## Base URL
```
http://localhost:5000/api
```

---

## Authentication Endpoints

### Login
**POST** `/auth/login`

Login with email and password to get a JWT token.

**Request:**
```json
{
  "email": "admin@restaurantpro.com",
  "password": "admin123"
}
```

**Response (200):**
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

**Error (401):**
```json
{
  "message": "Invalid credentials"
}
```

---

### Register
**POST** `/auth/register`

Create a new user account.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+919876543210",
  "password": "password123",
  "role": "USER"
}
```

**Response (201):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 8,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER"
  }
}
```

**Error (409):**
```json
{
  "message": "Email already exists"
}
```

---

### Get Current User
**GET** `/auth/me`

Get information about the currently authenticated user.

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "email": "admin@restaurantpro.com",
    "role": "ADMIN",
    "name": "Platform Admin"
  }
}
```

**Error (401):**
```json
{
  "message": "Invalid token"
}
```

---

## Dashboard Endpoints

### Admin Dashboard
**GET** `/dashboard/admin`

Get system-wide statistics and performance data. Requires ADMIN role.

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Response (200):**
```json
{
  "totals": {
    "totalUsers": 7,
    "totalOwners": 3,
    "totalRestaurants": 3,
    "totalOrders": 15,
    "totalRevenue": 5234.50,
    "deliveredOrders": 12
  },
  "recentOrders": [
    {
      "id": 1,
      "order_number": "ORD-1729",
      "status": "DELIVERED",
      "total_amount": 557.00,
      "created_at": "2024-01-15 10:30:00",
      "customer_name": "Aarav Sharma",
      "restaurant_name": "Tandoori House"
    }
    // ... more orders
  ],
  "restaurants": [
    {
      "id": 1,
      "name": "Tandoori House",
      "cuisine": "North Indian, Mughlai",
      "owner_name": "Rohan Mehta",
      "order_count": 8,
      "revenue": 2234.00
    }
    // ... more restaurants
  ]
}
```

---

### Restaurant Owner Dashboard
**GET** `/dashboard/owner`

Get restaurant-specific data and performance metrics. Requires RESTAURANT_OWNER role.

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Response (200):**
```json
{
  "restaurant": {
    "id": 1,
    "name": "Tandoori House",
    "cuisine": "North Indian, Mughlai",
    "address": "18 Jubilee Road",
    "city": "Hyderabad",
    "delivery_time": "28 min",
    "minimum_order": 199.00,
    "description": "Rich curries, fresh breads and tandoor classics.",
    "image_url": "https://images.unsplash.com/..."
  },
  "stats": {
    "total_orders": 8,
    "total_revenue": 2234.00,
    "unique_customers": 5,
    "delivered_orders": 7,
    "cancelled_orders": 0,
    "menu_items": 3
  },
  "recentOrders": [
    {
      "id": 101,
      "order_number": "ORD-1729",
      "status": "DELIVERED",
      "total_amount": 557.00,
      "created_at": "2024-01-15 10:30:00",
      "customer_name": "Aarav Sharma"
    }
    // ... more orders
  ],
  "topItems": [
    {
      "id": 1,
      "name": "Paneer Butter Masala",
      "order_count": 5,
      "revenue": 1245.00
    }
    // ... more items
  ]
}
```

---

### User/Customer Dashboard
**GET** `/dashboard/user`

Get user-specific data including order history and preferences. Requires USER role.

**Headers:**
```
Authorization: Bearer <TOKEN>
```

**Response (200):**
```json
{
  "myOrders": [
    {
      "id": 101,
      "order_number": "ORD-1729",
      "status": "DELIVERED",
      "total_amount": 557.00,
      "created_at": "2024-01-15 10:30:00",
      "restaurant_name": "Tandoori House"
    }
    // ... more orders
  ],
  "stats": {
    "total_orders": 3,
    "total_spent": 1234.50,
    "delivered_orders": 3
  },
  "favoriteRestaurants": [
    {
      "id": 1,
      "name": "Tandoori House",
      "cuisine": "North Indian, Mughlai",
      "image_url": "https://images.unsplash.com/...",
      "rating": 4.6,
      "order_count": 2
    }
    // ... more restaurants
  ]
}
```

---

## Restaurant Endpoints

### Get All Restaurants
**GET** `/restaurants`

Get list of all restaurants.

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "Tandoori House",
    "cuisine": "North Indian, Mughlai",
    "image_url": "https://images.unsplash.com/...",
    "address": "18 Jubilee Road",
    "city": "Hyderabad",
    "delivery_time": "28 min",
    "minimum_order": 199.00,
    "description": "Rich curries, fresh breads and tandoor classics.",
    "is_featured": 1,
    "is_active": 1,
    "owner_name": "Rohan Mehta",
    "item_count": 3,
    "rating": 4.6
  }
  // ... more restaurants
]
```

---

### Get Restaurant Menu
**GET** `/restaurants/:id/menu`

Get menu items for a specific restaurant.

**Parameters:**
- `id` (integer) - Restaurant ID

**Response (200):**
```json
[
  {
    "id": 1,
    "restaurant_id": 1,
    "name": "Paneer Butter Masala",
    "description": "Creamy tomato gravy with soft paneer cubes.",
    "price": 249.00,
    "category": "Main Course",
    "image_url": null,
    "is_veg": 1,
    "is_available": 1,
    "created_at": "2024-01-01 10:00:00",
    "updated_at": "2024-01-01 10:00:00"
  }
  // ... more items
]
```

---

### Create Restaurant
**POST** `/restaurants`

Create a new restaurant. Requires authentication.

**Headers:**
```
Authorization: Bearer <TOKEN>
Content-Type: application/json
```

**Request:**
```json
{
  "ownerId": 2,
  "name": "New Restaurant",
  "cuisine": "Italian",
  "imageUrl": "https://example.com/image.jpg",
  "address": "123 Main Street",
  "city": "Mumbai",
  "deliveryTime": "30 min",
  "minimumOrder": 250.00,
  "description": "Authentic Italian cuisine"
}
```

**Response (201):**
```json
{
  "id": 4
}
```

---

## Menu Item Endpoints

### Create Menu Item
**POST** `/menu-items`

Add a new menu item to a restaurant.

**Headers:**
```
Authorization: Bearer <TOKEN>
Content-Type: application/json
```

**Request:**
```json
{
  "restaurantId": 1,
  "name": "Margherita Pizza",
  "description": "Fresh mozzarella, tomato, basil",
  "price": 299.00,
  "category": "Main Course",
  "imageUrl": null,
  "isVeg": true,
  "isAvailable": true
}
```

**Response (201):**
```json
{
  "id": 8
}
```

---

### Update Menu Item
**PUT** `/menu-items/:id`

Update an existing menu item.

**Headers:**
```
Authorization: Bearer <TOKEN>
Content-Type: application/json
```

**Request:**
```json
{
  "name": "Margherita Pizza",
  "description": "Fresh mozzarella, tomato, basil",
  "price": 319.00,
  "category": "Main Course",
  "imageUrl": null,
  "isVeg": true,
  "isAvailable": true
}
```

**Response (200):**
```json
{
  "ok": true
}
```

---

## Order Endpoints

### Get Orders
**GET** `/orders`

Get orders, filtered by restaurantId or userId.

**Query Parameters:**
- `restaurantId` (optional) - Filter by restaurant
- `userId` (optional) - Filter by customer

**Response (200):**
```json
[
  {
    "id": 101,
    "order_number": "ORD-1729",
    "user_id": 5,
    "restaurant_id": 1,
    "address_id": 1,
    "subtotal": 498.00,
    "delivery_fee": 39.00,
    "tax_amount": 26.90,
    "total_amount": 557.00,
    "payment_method": "COD",
    "status": "DELIVERED",
    "special_instructions": null,
    "created_at": "2024-01-15 10:30:00",
    "customer_name": "Aarav Sharma",
    "restaurant_name": "Tandoori House",
    "items": [
      {
        "id": 1,
        "order_id": 101,
        "menu_item_id": 1,
        "quantity": 1,
        "unit_price": 249.00,
        "line_total": 249.00,
        "item_name": "Paneer Butter Masala"
      }
      // ... more items
    ]
  }
  // ... more orders
]
```

---

### Create Order
**POST** `/orders`

Place a new order.

**Headers:**
```
Authorization: Bearer <TOKEN>
Content-Type: application/json
```

**Request:**
```json
{
  "userId": 5,
  "restaurantId": 1,
  "addressId": 1,
  "paymentMethod": "COD",
  "items": [
    {
      "menuItemId": 1,
      "quantity": 2
    },
    {
      "menuItemId": 2,
      "quantity": 3
    }
  ]
}
```

**Response (201):**
```json
{
  "id": 104,
  "orderNumber": "ORD-1704037800000",
  "total": 557.00
}
```

---

### Update Order Status
**PATCH** `/orders/:id/status`

Update the status of an order.

**Headers:**
```
Authorization: Bearer <TOKEN>
Content-Type: application/json
```

**Request:**
```json
{
  "status": "PREPARING"
}
```

**Valid Statuses:**
- PLACED
- ACCEPTED
- PREPARING
- OUT_FOR_DELIVERY
- DELIVERED
- CANCELLED

**Response (200):**
```json
{
  "ok": true
}
```

---

## Health Check

### Server Health
**GET** `/health`

Check if the backend server is running and database is connected.

**Response (200):**
```json
{
  "status": "ok",
  "database": true
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "All fields required"
}
```

### 401 Unauthorized
```json
{
  "message": "Invalid token"
}
```

### 403 Forbidden
```json
{
  "message": "Insufficient permissions"
}
```

### 500 Internal Server Error
```json
{
  "message": "Something went wrong.",
  "detail": "Error details here"
}
```

---

## Authentication Header Format

All protected endpoints require the JWT token in the Authorization header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkByZXN0YXVyYW50cHJvLmNvbSIsInJvbGUiOiJBRE1JTiIsIm5hbWUiOiJQbGF0Zm9ybSBBZG1pbiIsImlhdCI6MTcwNDAzNzgwMCwiZXhwIjoxNzA0MTI0MjAwfQ.xyz...
```

The token format is: `Bearer <JWT_TOKEN>`

---

## Rate Limiting

Currently no rate limiting is implemented. Consider adding for production.

---

## Testing with cURL

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@restaurantpro.com",
    "password": "admin123"
  }'
```

### Get Admin Dashboard
```bash
curl -X GET http://localhost:5000/api/dashboard/admin \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get All Restaurants
```bash
curl -X GET http://localhost:5000/api/restaurants
```
