const express = require('express');
const pool = require('../db');
const { AppError, parsePositiveInt, validateOrderInput } = require('../utils/validators');

const router = express.Router();


router.post('/', async (req, res, next) => {
  const conn = await pool.getConnection();
  let txStarted = false;
  try {
    const { customer_id, product_id, quantity } = validateOrderInput(req.body);

    await conn.beginTransaction();
    txStarted = true;

    const [customers] = await conn.execute(
      'SELECT customer_id FROM customers WHERE customer_id = ?',
      [customer_id]
    );
    if (customers.length === 0) {
      throw new AppError('Customer not found.', 404);
    }


    const [products] = await conn.execute(
      'SELECT product_id, product_name, price, stock_quantity FROM products WHERE product_id = ? FOR UPDATE',
      [product_id]
    );
    if (products.length === 0) {
      throw new AppError('Product not found.', 404);
    }

    const product = products[0];
    if (product.stock_quantity < quantity) {
      throw new AppError(
        `Insufficient stock for ${product.product_name}. Available: ${product.stock_quantity}.`,
        409
      );
    }

    const totalAmount = Number((Number(product.price) * quantity).toFixed(2));

    await conn.execute(
      'UPDATE products SET stock_quantity = stock_quantity - ? WHERE product_id = ?',
      [quantity, product_id]
    );

    const [orderResult] = await conn.execute(
      `INSERT INTO orders (customer_id, product_id, quantity, total_amount, order_status)
       VALUES (?, ?, ?, ?, 'CONFIRMED')`,
      [customer_id, product_id, quantity, totalAmount]
    );

    await conn.commit();
    txStarted = false;

    const [createdRows] = await pool.execute(
      `SELECT o.*, c.full_name AS customer_name, p.product_name
       FROM orders o
       JOIN customers c ON o.customer_id = c.customer_id
       JOIN products p ON o.product_id = p.product_id
       WHERE o.order_id = ?`,
      [orderResult.insertId]
    );

    res.status(201).json({
      message: 'Order placed successfully.',
      data: createdRows[0],
    });
  } catch (err) {
    if (txStarted) {
      try {
        await conn.rollback();
      } catch (_) {}
    }
    next(err);
  } finally {
    conn.release();
  }
});


router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT o.order_id, o.customer_id, c.full_name AS customer_name,
              o.product_id, p.product_name, o.quantity, o.total_amount,
              o.order_status, o.order_date
       FROM orders o
       JOIN customers c ON o.customer_id = c.customer_id
       JOIN products p ON o.product_id = p.product_id
       ORDER BY o.order_id DESC`
    );
    res.status(200).json({ count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
});


router.get('/:id', async (req, res, next) => {
  try {
    const orderId = parsePositiveInt(req.params.id, 'order_id');
    const [rows] = await pool.execute(
      `SELECT o.order_id, o.customer_id, c.full_name AS customer_name,
              o.product_id, p.product_name, o.quantity, o.total_amount,
              o.order_status, o.order_date
       FROM orders o
       JOIN customers c ON o.customer_id = c.customer_id
       JOIN products p ON o.product_id = p.product_id
       WHERE o.order_id = ?`,
      [orderId]
    );
    if (rows.length === 0) {
      throw new AppError('Order not found.', 404);
    }
    res.status(200).json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});


router.put('/:id/cancel', async (req, res, next) => {
  const conn = await pool.getConnection();
  let txStarted = false;
  try {
    const orderId = parsePositiveInt(req.params.id, 'order_id');

    await conn.beginTransaction();
    txStarted = true;

    const [orders] = await conn.execute(
      'SELECT order_id, product_id, quantity, order_status FROM orders WHERE order_id = ? FOR UPDATE',
      [orderId]
    );
    if (orders.length === 0) {
      throw new AppError('Order not found.', 404);
    }

    const order = orders[0];
    if (order.order_status === 'CANCELLED') {
      throw new AppError('Order is already cancelled.', 409);
    }

    await conn.execute('SELECT product_id FROM products WHERE product_id = ? FOR UPDATE', [
      order.product_id,
    ]);

    await conn.execute("UPDATE orders SET order_status = 'CANCELLED' WHERE order_id = ?", [
      orderId,
    ]);

    await conn.execute(
      'UPDATE products SET stock_quantity = stock_quantity + ? WHERE product_id = ?',
      [order.quantity, order.product_id]
    );

    await conn.commit();
    txStarted = false;

    const [updatedRows] = await pool.execute('SELECT * FROM orders WHERE order_id = ?', [orderId]);
    res.status(200).json({
      message: 'Order cancelled and stock restored.',
      data: updatedRows[0],
    });
  } catch (err) {
    if (txStarted) {
      try {
        await conn.rollback();
      } catch (_) {}
    }
    next(err);
  } finally {
    conn.release();
  }
});


router.delete('/:id', async (req, res, next) => {
  try {
    const orderId = parsePositiveInt(req.params.id, 'order_id');
    const [rows] = await pool.execute('SELECT order_status FROM orders WHERE order_id = ?', [
      orderId,
    ]);
    if (rows.length === 0) {
      throw new AppError('Order not found.', 404);
    }
    if (rows[0].order_status !== 'CANCELLED') {
      throw new AppError('Only cancelled orders can be deleted. Cancel the order first.', 409);
    }

    await pool.execute('DELETE FROM orders WHERE order_id = ?', [orderId]);
    res.status(200).json({ message: 'Cancelled order deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
