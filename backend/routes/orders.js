const express = require('express');
const pool = require('../config/db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET all orders (with customer & creator name)
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT o.*, c.name AS customer_name, c.mobile_number AS customer_mobile, u.name AS created_by_name
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN users u ON o.created_by = u.id
      ORDER BY o.id DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single order details + items (for Invoice / View Order)
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT o.*, c.name AS customer_name, c.mobile_number, c.email AS customer_email, c.address AS customer_address,
             u.name AS created_by_name
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN users u ON o.created_by = u.id
      WHERE o.id = ?
    `, [req.params.id]);

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const [items] = await pool.query(`
      SELECT oi.*, p.name AS product_name, p.sku
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [req.params.id]);

    res.json({ ...orders[0], items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create new order (starts in 'pending' status)
router.post('/', verifyToken, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { customer_id, discount = 0, items } = req.body;
    // items = [{ product_id: 1, quantity: 2 }, ...]

    if (!customer_id || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Customer and at least one product item are required.' });
    }

    await conn.beginTransaction();

    let subtotal = 0;
    const processedItems = [];

    for (const item of items) {
      const qty = parseInt(item.quantity, 10);
      if (!qty || qty <= 0) {
        await conn.rollback();
        return res.status(400).json({ error: 'Item quantity must be greater than 0.' });
      }

      const [prodRows] = await conn.query(
        'SELECT id, name, selling_price, available_stock FROM products WHERE id = ? AND status = "active"',
        [item.product_id]
      );

      if (prodRows.length === 0) {
        await conn.rollback();
        return res.status(404).json({ error: `Product ID ${item.product_id} not found or inactive.` });
      }

      const product = prodRows[0];
      const unitPrice = parseFloat(product.selling_price);
      const lineAmount = unitPrice * qty;
      subtotal += lineAmount;

      processedItems.push({
        product_id: product.id,
        quantity: qty,
        unit_price: unitPrice,
        line_amount: lineAmount,
      });
    }

    const discountVal = Math.max(0, parseFloat(discount) || 0);
    const payableAmount = Math.max(0, subtotal - discountVal);
    const orderNumber = `ORD-${Date.now()}`;

    const [orderRes] = await conn.query(
      `INSERT INTO orders (order_number, customer_id, created_by, subtotal, discount, payable_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [orderNumber, customer_id, req.user.id, subtotal, discountVal, payableAmount]
    );

    const orderId = orderRes.insertId;

    for (const pItem of processedItems) {
      await conn.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_amount)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, pItem.product_id, pItem.quantity, pItem.unit_price, pItem.line_amount]
      );
    }

    await conn.commit();
    res.status(201).json({
      id: orderId,
      order_number: orderNumber,
      subtotal,
      discount: discountVal,
      payable_amount: payableAmount,
      status: 'pending',
      message: 'Order created successfully',
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// PUT update order status (handles stock deduction & restoration inside transaction)
router.put('/:id/status', verifyToken, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { status: newStatus } = req.body;
    const validStatuses = ['confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json({ error: 'Invalid status transition.' });
    }

    await conn.beginTransaction();

    const [orders] = await conn.query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [req.params.id]);
    if (orders.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orders[0];
    const currentStatus = order.status;

    if (currentStatus === newStatus) {
      await conn.rollback();
      return res.status(400).json({ error: `Order is already ${newStatus}.` });
    }
    if (['completed', 'cancelled'].includes(currentStatus)) {
      await conn.rollback();
      return res.status(400).json({ error: `Cannot change status of a ${currentStatus} order.` });
    }

    const [items] = await conn.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);

    // 1. pending -> confirmed : Check & Deduct Stock + Generate Invoice Number
    if (currentStatus === 'pending' && newStatus === 'confirmed') {
      for (const item of items) {
        const [prodRows] = await conn.query(
          'SELECT name, available_stock FROM products WHERE id = ? FOR UPDATE',
          [item.product_id]
        );
        const product = prodRows[0];

        if (product.available_stock < item.quantity) {
          await conn.rollback();
          return res.status(400).json({
            error: `Insufficient stock for ${product.name}. Available: ${product.available_stock}, Required: ${item.quantity}`,
          });
        }

        const prevQty = product.available_stock;
        const updatedQty = prevQty - item.quantity;

        await conn.query('UPDATE products SET available_stock = ? WHERE id = ?', [updatedQty, item.product_id]);
        await conn.query(
          `INSERT INTO stock_movements (product_id, order_id, movement_type, previous_qty, movement_qty, updated_qty, remarks, responsible_user)
           VALUES (?, ?, 'stock_out', ?, ?, ?, ?, ?)`,
          [item.product_id, order.id, prevQty, item.quantity, updatedQty, `Order ${order.order_number} confirmed`, req.user.id]
        );
      }

      const invoiceNumber = `INV-${Date.now()}`;
      await conn.query(
        'UPDATE orders SET status = ?, invoice_number = ? WHERE id = ?',
        ['confirmed', invoiceNumber, order.id]
      );

      await conn.commit();
      return res.json({ message: 'Order confirmed & stock deducted', status: 'confirmed', invoice_number: invoiceNumber });
    }

    // 2. confirmed -> cancelled : Restore Stock
    if (currentStatus === 'confirmed' && newStatus === 'cancelled') {
      for (const item of items) {
        const [prodRows] = await conn.query(
          'SELECT available_stock FROM products WHERE id = ? FOR UPDATE',
          [item.product_id]
        );
        const prevQty = prodRows[0].available_stock;
        const updatedQty = prevQty + item.quantity;

        await conn.query('UPDATE products SET available_stock = ? WHERE id = ?', [updatedQty, item.product_id]);
        await conn.query(
          `INSERT INTO stock_movements (product_id, order_id, movement_type, previous_qty, movement_qty, updated_qty, remarks, responsible_user)
           VALUES (?, ?, 'order_restore', ?, ?, ?, ?, ?)`,
          [item.product_id, order.id, prevQty, item.quantity, updatedQty, `Order ${order.order_number} cancelled (stock restored)`, req.user.id]
        );
      }

      await conn.query('UPDATE orders SET status = ? WHERE id = ?', ['cancelled', order.id]);
      await conn.commit();
      return res.json({ message: 'Order cancelled & stock restored', status: 'cancelled' });
    }

    // 3. pending -> cancelled OR confirmed -> completed
    if (currentStatus === 'pending' && newStatus === 'completed') {
      await conn.rollback();
      return res.status(400).json({ error: 'Order must be confirmed before marking as completed.' });
    }

    await conn.query('UPDATE orders SET status = ? WHERE id = ?', [newStatus, order.id]);
    await conn.commit();
    res.json({ message: `Order marked as ${newStatus}`, status: newStatus });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;