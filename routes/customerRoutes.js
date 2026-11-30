const express = require('express');
const pool = require('../db');
const { AppError, parsePositiveInt, validateCustomerInput } = require('../utils/validators');

const router = express.Router();


router.post('/', async (req, res, next) => {
  try {
    const data = validateCustomerInput(req.body, false);
    const [result] = await pool.execute(
      'INSERT INTO customers (full_name, email, phone, city, address) VALUES (?, ?, ?, ?, ?)',
      [data.full_name, data.email, data.phone, data.city, data.address]
    );
    const [rows] = await pool.execute('SELECT * FROM customers WHERE customer_id = ?', [
      result.insertId,
    ]);
    res.status(201).json({ message: 'Customer registered successfully.', data: rows[0] });
  } catch (err) {
    next(err);
  }
});


router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM customers ORDER BY customer_id ASC');
    res.status(200).json({ count: rows.length, data: rows });
  } catch (err) {
    next(err);
  }
});


router.get('/:id', async (req, res, next) => {
  try {
    const customerId = parsePositiveInt(req.params.id, 'customer_id');
    const [rows] = await pool.execute('SELECT * FROM customers WHERE customer_id = ?', [
      customerId,
    ]);
    if (rows.length === 0) {
      throw new AppError('Customer not found.', 404);
    }
    res.status(200).json({ data: rows[0] });
  } catch (err) {
    next(err);
  }
});


router.put('/:id', async (req, res, next) => {
  try {
    const customerId = parsePositiveInt(req.params.id, 'customer_id');
    const updates = validateCustomerInput(req.body, true);

    const fields = Object.keys(updates).map((col) => `${col} = ?`);
    const values = [...Object.values(updates), customerId];

    const [result] = await pool.execute(
      `UPDATE customers SET ${fields.join(', ')} WHERE customer_id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      throw new AppError('Customer not found.', 404);
    }

    const [rows] = await pool.execute('SELECT * FROM customers WHERE customer_id = ?', [
      customerId,
    ]);
    res.status(200).json({ message: 'Customer updated successfully.', data: rows[0] });
  } catch (err) {
    next(err);
  }
});


router.delete('/:id', async (req, res, next) => {
  try {
    const customerId = parsePositiveInt(req.params.id, 'customer_id');
    const [result] = await pool.execute('DELETE FROM customers WHERE customer_id = ?', [
      customerId,
    ]);
    if (result.affectedRows === 0) {
      throw new AppError('Customer not found.', 404);
    }
    res.status(200).json({ message: 'Customer deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
