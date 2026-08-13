CREATE DATABASE IF NOT EXISTS rest_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rest_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS addresses;
DROP TABLE IF EXISTS restaurants;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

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

CREATE TABLE restaurants (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  owner_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(160) NOT NULL,
  cuisine VARCHAR(180) NOT NULL,
  image_url VARCHAR(500),
  address VARCHAR(255) NOT NULL,
  city VARCHAR(80) NOT NULL,
  delivery_time VARCHAR(40) NOT NULL,
  minimum_order DECIMAL(10,2) NOT NULL DEFAULT 0,
  description TEXT,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_restaurants_owner FOREIGN KEY (owner_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE addresses (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  label VARCHAR(80) NOT NULL,
  line1 VARCHAR(180) NOT NULL,
  line2 VARCHAR(180),
  city VARCHAR(80) NOT NULL,
  state VARCHAR(80) NOT NULL,
  pincode VARCHAR(12) NOT NULL,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  PRIMARY KEY (id),
  CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE menu_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  restaurant_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(160) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  image_url VARCHAR(500),
  is_veg TINYINT(1) NOT NULL DEFAULT 1,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_menu_restaurant (restaurant_id),
  CONSTRAINT fk_menu_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
) ENGINE=InnoDB;

CREATE TABLE reviews (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  restaurant_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment VARCHAR(500),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_reviews_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT chk_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;

CREATE TABLE orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_number VARCHAR(40) NOT NULL UNIQUE,
  user_id BIGINT UNSIGNED NOT NULL,
  restaurant_id BIGINT UNSIGNED NOT NULL,
  address_id BIGINT UNSIGNED NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  delivery_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
  tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL,
  payment_method ENUM('COD', 'UPI', 'CARD', 'WALLET') NOT NULL DEFAULT 'COD',
  status ENUM('PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED') NOT NULL DEFAULT 'PLACED',
  special_instructions VARCHAR(500),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_orders_restaurant_status (restaurant_id, status),
  INDEX idx_orders_user (user_id),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_orders_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
  CONSTRAINT fk_orders_address FOREIGN KEY (address_id) REFERENCES addresses(id)
) ENGINE=InnoDB;

CREATE TABLE order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  menu_item_id BIGINT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  line_total DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_order_items_menu FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
) ENGINE=InnoDB;

INSERT INTO users (id, name, email, phone, password_hash, role) VALUES
(1, 'Platform Admin', 'admin@restaurantpro.com', '+919900000001', '$2b$10$demo.hash.admin', 'ADMIN'),
(2, 'Rohan Mehta', 'owner.tandoori@restaurantpro.com', '+919900000002', '$2b$10$demo.hash.owner1', 'RESTAURANT_OWNER'),
(3, 'Sana Khan', 'owner.biryani@restaurantpro.com', '+919900000003', '$2b$10$demo.hash.owner2', 'RESTAURANT_OWNER'),
(4, 'Priya Nair', 'owner.freshbowl@restaurantpro.com', '+919900000004', '$2b$10$demo.hash.owner3', 'RESTAURANT_OWNER'),
(5, 'Aarav Sharma', 'aarav@example.com', '+919900000005', '$2b$10$demo.hash.user1', 'USER'),
(6, 'Neha Iyer', 'neha@example.com', '+919900000006', '$2b$10$demo.hash.user2', 'USER'),
(7, 'Kabir Khan', 'kabir@example.com', '+919900000007', '$2b$10$demo.hash.user3', 'USER');

INSERT INTO restaurants (id, owner_id, name, cuisine, image_url, address, city, delivery_time, minimum_order, description, is_featured) VALUES
(1, 2, 'Tandoori House', 'North Indian, Mughlai', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1000&q=80', '18 Jubilee Road', 'Hyderabad', '28 min', 199.00, 'Rich curries, fresh breads and tandoor classics.', 1),
(2, 3, 'Urban Biryani Co.', 'Biryani, Kebabs', 'https://images.unsplash.com/photo-1631515242808-497c3fbd3972?auto=format&fit=crop&w=1000&q=80', '44 Residency Layout', 'Bengaluru', '34 min', 249.00, 'Dum biryanis and charcoal grilled kebabs.', 1),
(3, 4, 'Fresh Bowl Kitchen', 'Healthy, Salads, Bowls', 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=1000&q=80', '9 Baner High Street', 'Pune', '22 min', 149.00, 'Balanced bowls, salads and wholesome lunches.', 0);

INSERT INTO addresses (id, user_id, label, line1, line2, city, state, pincode, latitude, longitude) VALUES
(1, 5, 'Home', 'Flat 401, Lake View Residency', 'Madhapur', 'Hyderabad', 'Telangana', '500081', 17.4485830, 78.3908030),
(2, 6, 'Office', 'Tower B, Embassy Tech Village', 'Outer Ring Road', 'Bengaluru', 'Karnataka', '560103', 12.9304270, 77.6784040),
(3, 7, 'Home', 'A-702, West Avenue', 'Baner', 'Pune', 'Maharashtra', '411045', 18.5590060, 73.7868080);

INSERT INTO menu_items (id, restaurant_id, name, description, price, category, image_url, is_veg, is_available) VALUES
(1, 1, 'Paneer Butter Masala', 'Creamy tomato gravy with soft paneer cubes.', 249.00, 'Main Course', NULL, 1, 1),
(2, 1, 'Butter Naan', 'Tandoor baked naan brushed with butter.', 59.00, 'Breads', NULL, 1, 1),
(3, 1, 'Chicken Tikka', 'Charred chicken tikka with mint chutney.', 299.00, 'Starters', NULL, 0, 1),
(4, 2, 'Hyderabadi Chicken Biryani', 'Dum cooked rice, tender chicken, salan and raita.', 329.00, 'Biryani', NULL, 0, 1),
(5, 2, 'Veg Dum Biryani', 'Layered basmati rice with vegetables and spices.', 249.00, 'Biryani', NULL, 1, 1),
(6, 2, 'Seekh Kebab', 'Spiced minced kebabs grilled over charcoal.', 279.00, 'Starters', NULL, 0, 1),
(7, 3, 'Protein Power Bowl', 'Quinoa, paneer, sprouts and house dressing.', 279.00, 'Bowls', NULL, 1, 1),
(8, 3, 'Greek Salad', 'Fresh greens, olives, feta and lemon dressing.', 219.00, 'Salads', NULL, 1, 1),
(9, 3, 'Cold Pressed Juice', 'Seasonal fruit and vegetable juice.', 139.00, 'Beverages', NULL, 1, 1);

INSERT INTO reviews (restaurant_id, user_id, rating, comment) VALUES
(1, 5, 5, 'Excellent tandoori taste and fast delivery.'),
(2, 6, 5, 'The biryani was aromatic and packed well.'),
(3, 7, 4, 'Fresh ingredients and clean flavors.');

INSERT INTO orders (id, order_number, user_id, restaurant_id, address_id, subtotal, delivery_fee, tax_amount, total_amount, payment_method, status, special_instructions) VALUES
(1, 'ORD-1729', 5, 1, 1, 426.00, 39.00, 21.30, 486.30, 'UPI', 'PREPARING', 'Less spicy.'),
(2, 'ORD-1730', 6, 2, 2, 329.00, 39.00, 16.45, 384.45, 'CARD', 'ACCEPTED', NULL),
(3, 'ORD-1731', 7, 3, 3, 279.00, 39.00, 13.95, 331.95, 'COD', 'DELIVERED', 'Call at arrival.');

INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, line_total) VALUES
(1, 1, 1, 249.00, 249.00),
(1, 2, 3, 59.00, 177.00),
(2, 4, 1, 329.00, 329.00),
(3, 7, 1, 279.00, 279.00);
