CREATE DATABASE IF NOT EXISTS online_shopping_db;
USE online_shopping_db;

DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name   VARCHAR(100) NOT NULL,
    email       VARCHAR(120) NOT NULL UNIQUE,
    phone       VARCHAR(20)  NOT NULL,
    city        VARCHAR(60)  NOT NULL,
    address     VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


CREATE TABLE products (
    product_id     INT AUTO_INCREMENT PRIMARY KEY,
    product_name   VARCHAR(120)   NOT NULL,
    category       VARCHAR(60)    NOT NULL,
    price          DECIMAL(10, 2) NOT NULL CHECK (price > 0),
    stock_quantity INT            NOT NULL CHECK (stock_quantity >= 0),
    updated_at     TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;


CREATE TABLE orders (
    order_id     INT AUTO_INCREMENT PRIMARY KEY,
    customer_id  INT            NOT NULL,
    product_id   INT            NOT NULL,
    quantity     INT            NOT NULL CHECK (quantity > 0),
    total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount >= 0),
    order_status VARCHAR(20)    NOT NULL DEFAULT 'CONFIRMED',
    order_date   TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_customer
        FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT fk_orders_product
        FOREIGN KEY (product_id) REFERENCES products(product_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB;


INSERT INTO customers (full_name, email, phone, city, address) VALUES
('Kasun Perera', 'kasun.perera@example.com', '0771234567', 'Colombo', '45 Galle Road, Colombo 03'),
('Nethmi Silva', 'nethmi.silva@example.com', '0719876543', 'Kandy', '12 Peradeniya Road, Kandy'),
('Dinuka Fernando', 'dinuka.fernando@example.com', '0765554321', 'Galle', '88 Wakwella Road, Galle');


INSERT INTO products (product_name, category, price, stock_quantity) VALUES
('Wireless Mouse', 'Electronics', 3500.00, 25),
('Mechanical Keyboard', 'Electronics', 12500.00, 15),
('USB-C Hub', 'Accessories', 4800.00, 30),
('Laptop Backpack', 'Accessories', 7200.00, 18);


INSERT INTO orders (customer_id, product_id, quantity, total_amount, order_status) VALUES
(1, 1, 2, 7000.00, 'CONFIRMED'),
(2, 2, 1, 12500.00, 'CONFIRMED'),
(3, 3, 3, 14400.00, 'CANCELLED');
