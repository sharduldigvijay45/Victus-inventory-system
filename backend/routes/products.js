const express = require('express');
const pool = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// GET categories
router.get('/categories', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categories ORDER BY name ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all products with category & supplier names (supports ?search= and ?low_stock=true)
router.get('/', verifyToken, async (req, res) => {
  try {
    const { search, low_stock } = req.query;
    let query = `
      SELECT p.*, c.name AS category_name, s.company_name AS supplier_name
      FROM products p
      JOIN categories c ON p.category_id = c.id
      JOIN suppliers s ON p.supplier_id = s.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (p.name LIKE ? OR p.sku LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (low_stock === 'true') {
      query += ' AND p.available_stock <= p.min_stock_level';
    }

    query += ' ORDER BY p.id DESC';
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create product (Admin only)
router.post('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const {
      name, sku, category_id, supplier_id,
      purchase_price, selling_price, available_stock, min_stock_level, description
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO products 
       (name, sku, category_id, supplier_id, purchase_price, selling_price, available_stock, min_stock_level, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, sku, category_id, supplier_id, purchase_price, selling_price, available_stock || 0, min_stock_level || 5, description || null]
    );

    res.status(201).json({ id: result.insertId, message: 'Product created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update product (Admin only)
router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const {
      name, sku, category_id, supplier_id,
      purchase_price, selling_price, min_stock_level, description, status
    } = req.body;

    await pool.query(
      `UPDATE products SET name=?, sku=?, category_id=?, supplier_id=?, purchase_price=?, selling_price=?, min_stock_level=?, description=?, status=? WHERE id=?`,
      [name, sku, category_id, supplier_id, purchase_price, selling_price, min_stock_level, description || null, status || 'active', req.params.id]
    );

    res.json({ message: 'Product updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.patch('/:id/status', verifyToken, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    await pool.query('UPDATE products SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: `Product marked as ${status}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST manual Stock In / Reduction (Transactional Audit Trail)
// POST /api/products/:id/stock — Stock In / Manual Reduction with Supplier, Date & Required Reason
router.post('/:id/stock', verifyToken, isAdmin, async (req, res) => {
  const { movement_type, quantity, supplier_id, transaction_date, remarks } = req.body;
  const qty = Number(quantity);

  if (!['stock_in', 'manual_reduction'].includes(movement_type)) {
    return res.status(400).json({ error: 'Invalid movement type.' });
  }
  if (!qty || qty <= 0) {
    return res.status(400).json({ error: 'Quantity must be greater than 0.' });
  }
  if (movement_type === 'manual_reduction' && (!remarks || !remarks.trim())) {
    return res.status(400).json({ error: 'Reason / remarks is required for manual stock reduction.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query('SELECT available_stock FROM products WHERE id = ? FOR UPDATE', [req.params.id]);
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Product not found.' });
    }

    const prevQty = Number(rows[0].available_stock);
    const updatedQty = movement_type === 'stock_in' ? prevQty + qty : prevQty - qty;

    if (updatedQty < 0) {
      await conn.rollback();
      return res.status(400).json({ error: `Cannot reduce stock below 0. Available stock: ${prevQty}.` });
    }

    await conn.query('UPDATE products SET available_stock = ? WHERE id = ?', [updatedQty, req.params.id]);

    const movDate = transaction_date ? new Date(transaction_date) : new Date();
    const finalRemarks = supplier_id
      ? `[Supplier ID: ${supplier_id}] ${remarks || ''}`.trim()
      : (remarks || '');

    await conn.query(
      `INSERT INTO stock_movements
       (product_id, movement_type, previous_qty, movement_qty, updated_qty, responsible_user, remarks, movement_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.params.id, movement_type, prevQty, qty, updatedQty, req.user.id, finalRemarks, movDate]
    );

    await conn.commit();
    res.json({ message: 'Stock updated successfully.', previous_qty: prevQty, updated_qty: updatedQty });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});
// GET stock movements history
router.get('/movements/all', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT sm.*, p.name AS product_name, p.sku, u.name AS user_name
      FROM stock_movements sm
      JOIN products p ON sm.product_id = p.id
      JOIN users u ON sm.responsible_user = u.id
      ORDER BY sm.movement_date DESC
      LIMIT 100
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
