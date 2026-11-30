# Online Shopping System — REST API



This project is a backend REST API for an Online Shopping System, built using Node.js and Express.js with a MySQL relational database. It covers all core database concepts required by the assignment, including transaction management, concurrency control, and a fully normalized relational schema across three tables.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Database Design](#database-design)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Key Features](#key-features)

---

## Project Overview

The system allows customers to register, browse products, and place or cancel orders. All critical operations are handled inside database transactions to ensure data integrity. Concurrent order placements are managed using row-level locking to prevent stock inconsistencies such as overselling.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (v22) |
| Framework | Express.js |
| Database | MySQL 8.x (InnoDB) |
| DB Driver | mysql2/promise |
| Config | dotenv |

---

## Database Design

The database consists of three related tables stored in the `online_shopping_db` schema.

### `customers`
Stores registered customer information including their delivery city and address.

| Column | Type | Description |
|---|---|---|
| customer_id | INT (PK) | Auto-incremented unique identifier |
| full_name | VARCHAR(100) | Customer's full name |
| email | VARCHAR(120) | Unique email address |
| phone | VARCHAR(20) | Contact number |
| city | VARCHAR(60) | Customer's city |
| address | VARCHAR(255) | Delivery address |
| created_at | TIMESTAMP | Account registration time |

### `products`
Stores items available for purchase along with their current stock and pricing.

| Column | Type | Description |
|---|---|---|
| product_id | INT (PK) | Auto-incremented unique identifier |
| product_name | VARCHAR(120) | Name of the product |
| category | VARCHAR(60) | Product category |
| price | DECIMAL(10,2) | Unit selling price |
| stock_quantity | INT | Available inventory count |
| updated_at | TIMESTAMP | Last modified timestamp |

### `orders`
Records customer purchases and links each order back to a customer and product.

| Column | Type | Description |
|---|---|---|
| order_id | INT (PK) | Auto-incremented unique identifier |
| customer_id | INT (FK) | References customers table |
| product_id | INT (FK) | References products table |
| quantity | INT | Number of units ordered |
| total_amount | DECIMAL(10,2) | Total cost at time of order |
| order_status | VARCHAR(20) | CONFIRMED or CANCELLED |
| order_date | TIMESTAMP | Date and time of order |

---

## Project Structure

```
shopping-backend/
├── .env
├── package.json
├── schema.sql
├── db.js
├── server.js
├── middleware/
│   └── errorHandler.js
├── routes/
│   ├── customerRoutes.js
│   ├── productRoutes.js
│   └── orderRoutes.js
└── utils/
    └── validators.js
```

| File | Purpose |
|---|---|
| `db.js` | Creates and exports the MySQL connection pool |
| `server.js` | Initializes the Express app and registers all routes |
| `schema.sql` | SQL script to create the database, tables, and seed data |
| `routes/` | Route handlers for each resource (products, customers, orders) |
| `middleware/errorHandler.js` | Centralized error handling for all routes |
| `utils/validators.js` | Input validation and custom error class |

---

## Getting Started

### Prerequisites

- Node.js (v18 or above)
- MySQL Server (or XAMPP with MySQL running)

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd shopping-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up the database

Open phpMyAdmin or any MySQL client and import the `schema.sql` file. This will:
- Create the `online_shopping_db` database
- Create all three tables with constraints
- Insert sample customers, products, and orders

### 4. Configure environment variables

Create a `.env` file in the root directory (see section below).

### 5. Start the server

```bash
npm start
```

The server starts at `http://localhost:3000`

---

## Environment Variables

Create a `.env` file in the project root with the following:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=online_shopping_db
```

Replace `your_mysql_password` with your actual MySQL root password. If using XAMPP with no password set, leave `DB_PASSWORD` empty.

---

## API Endpoints

Base URL: `http://localhost:3000`

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check if the server is running |

### Products

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/products` | Add a new product |
| GET | `/api/products` | Retrieve all products |
| GET | `/api/products/:id` | Retrieve a single product |
| PUT | `/api/products/:id` | Update product details |
| DELETE | `/api/products/:id` | Delete a product |

### Customers

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/customers` | Register a new customer |
| GET | `/api/customers` | Retrieve all customers |
| GET | `/api/customers/:id` | Retrieve a single customer |
| PUT | `/api/customers/:id` | Update customer details |
| DELETE | `/api/customers/:id` | Delete a customer |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Place a new order |
| GET | `/api/orders` | Retrieve all orders |
| GET | `/api/orders/:id` | Retrieve a single order |
| PUT | `/api/orders/:id/cancel` | Cancel an order |
| DELETE | `/api/orders/:id` | Delete a cancelled order |

---

### Sample Request Bodies

**Place an Order**
```json
{
  "customer_id": 1,
  "product_id": 2,
  "quantity": 1
}
```

**Add a Product**
```json
{
  "product_name": "Gaming Headset",
  "category": "Electronics",
  "price": 8900.00,
  "stock_quantity": 12
}
```

**Register a Customer**
```json
{
  "full_name": "Kasun Perera",
  "email": "kasun@example.com",
  "phone": "0771234567",
  "city": "Colombo",
  "address": "45 Galle Road, Colombo 03"
}
```

---

## Key Features

### Transaction Management
Order placement and cancellation are wrapped inside MySQL transactions. If any step fails during the process, the entire operation rolls back automatically, leaving the database in a consistent state.

### Concurrency Control
When a customer places an order, the system locks the relevant product row using `SELECT ... FOR UPDATE` before checking and updating stock. This prevents two customers from simultaneously purchasing the same item when only limited stock is available, eliminating the risk of overselling.

### Input Validation
All incoming request data is validated before reaching the database. Invalid inputs return descriptive error messages with appropriate HTTP status codes rather than causing unhandled database errors.

### Error Handling
A centralized error handler catches and processes all errors across the application, including validation errors, database constraint violations, and unexpected server errors, returning consistent JSON responses.

---
