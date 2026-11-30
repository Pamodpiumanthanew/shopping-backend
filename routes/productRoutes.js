const express = require('express');
const pool = require('../db');
const { AppError, parsePositiveInt, validateProductInput } = require('../utils/validators');

const router = express.Router();


router.post('/', async (req, res, next) => {
  try {
    const data = validateProductInput(req.body, false);
    const [result] = await pool.execute(
      'INSERT INTO products (product_name, category, price, stock_quantity) VALUES (?, ?, ?, ?)',
      [data.product_name, data.category, data.price, data.stock_quantity]
    );
    const [rows] = await pool.execute('SELECT * FROM products WHERE product_id = ?', [
      result.insertId,
    ]);
    res.status(201).json({ message: 'Product created successfully.', data: rows[0] });
  } catch (err) {
    next(err);
  }
});


router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM products ORDER BY product_id ASC');
    res.status(200).json({ count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
});


router.get('/:id', async (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.params.id, 'product_id');
    const [rows] = await pool.execute('SELECT * FROM products WHERE product_id = ?', [productId]);
    if (rows.length === 0) {
      throw new AppError('Product not found.', 404);
    }
    res.status(200).json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});


router.put('/:id', async (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.params.id, 'product_id');
    const updates = validateProductInput(req.body, true);

    const fields = Object.keys(updates).map((col) => `${col} = ?`);
    const values = [...Object.values(updates), productId];

    const [result] = await pool.execute(
      `UPDATE products SET ${fields.join(', ')} WHERE product_id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      throw new AppError('Product not found.', 404);
    }

    const [rows] = await pool.execute('SELECT * FROM products WHERE product_id = ?', [productId]);
    res.status(200).json({ message: 'Product updated successfully.', data: rows[0] });
  } catch (err) {
    next(err);
  }
});


router.delete('/:id', async (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.params.id, 'product_id');
    const [result] = await pool.execute('DELETE FROM products WHERE product_id = ?', [productId]);
    if (result.affectedRows === 0) {
      throw new AppError('Product not found.', 404);
    }
    res.status(200).json({ message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
