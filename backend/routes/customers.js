const express = require('express');
const pool = require('../config/db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET all customers
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM customers ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create customer
router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, mobile_number, email, address } = req.body;
    const [result] = await pool.query(
      'INSERT INTO customers (name, mobile_number, email, address) VALUES (?, ?, ?, ?)',
      [name, mobile_number, email || null, address || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Customer created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;