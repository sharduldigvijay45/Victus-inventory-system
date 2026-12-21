const express = require('express');
const pool = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// GET all suppliers (Admin & Staff)
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM suppliers ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create supplier (Admin only)
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, company_name, contact_number, email, address } = req.body;
    const [result] = await pool.query(
      'INSERT INTO suppliers (name, company_name, contact_number, email, address) VALUES (?, ?, ?, ?, ?)',
      [name, company_name, contact_number, email || null, address || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Supplier created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update supplier (Admin only)
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, company_name, contact_number, email, address, status } = req.body;
    await pool.query(
      `UPDATE suppliers SET name=?, company_name=?, contact_number=?, email=?, address=?, status=? WHERE id=?`,
      [name, company_name, contact_number, email || null, address || null, status || 'active', req.params.id]
    );
    res.json({ message: 'Supplier updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// PUT /api/suppliers/:id — Edit supplier (Admin only)
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const { name, company_name, contact_number, email, address, status } = req.body;
    await pool.query(
      `UPDATE suppliers
       SET name = ?, company_name = ?, contact_number = ?, email = ?, address = ?, status = ?
       WHERE id = ?`,
      [name, company_name, contact_number, email || '', address || '', status || 'active', req.params.id]
    );
    res.json({ message: 'Supplier updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;