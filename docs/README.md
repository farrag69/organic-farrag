# Organic API Documentation

This directory contains the API documentation and Postman collection for the Organic Grocery App.

## 🚀 Postman Collection

You can import the [Organic Postman Collection](./api/organic_postman_collection.json) into Postman to test all endpoints.

### Setup
1. Import the JSON file into Postman.
2. Configure the **Collection Variables**:
   - `base_url`: The URL of your backend (e.g., `http://127.0.0.1:8000`).
   - `auth_token`: The Bearer token received after login.

## 🔑 Authentication
The API uses **Laravel Sanctum**. Most endpoints require a `Bearer` token in the `Authorization` header.

## 📁 Key Endpoints

### 👤 Auth
- `POST /api/register`: Register a new user.
- `POST /api/login`: Login and receive a token.
- `POST /api/logout`: Logout from current device.
- `POST /api/logout-all`: Logout from all devices.
- `POST /api/user/change-password`: Change user password.
- `POST /api/user/avatar`: Upload profile picture.

### 📍 Addresses
- `GET /api/addresses`: List my addresses.
- `POST /api/addresses`: Save a new address.
- `PUT /api/addresses/{id}`: Update an address.

### ❤️ Favorites
- `GET /api/favorites`: List user's favorite products.
- `POST /api/favorites/toggle`: Toggle a product as favorite.

### 🔔 Notifications
- `GET /api/notifications`: List user notifications.
- `PATCH /api/notifications/{id}/read`: Mark as read.

### 🛒 User App
- `GET /api/products`: List products with filtering.
- `GET /api/categories`: List all categories.
- `GET /api/offers`: List active offers/banners.
- `POST /api/orders`: Place a new order.

### 🛡 Admin
- `GET /api/admin/stats`: General dashboard statistics.
- `POST /api/admin/notifications/broadcast`: Send a push notification to all users.
- `GET /api/admin/products`: Manage products (Admin/Manager only).

## 📱 Mobile Integration
The API is fully JSON-compatible. Ensure you include `Accept: application/json` in your request headers. All image URLs returned by the API are absolute URLs.
