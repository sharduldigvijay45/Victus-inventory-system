const express = require('express');
const pool = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

function toCsv(headers, rows) {
  const escape = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const headerLine = headers.map((h) => escape(h.label)).join(',');
  const dataLines = rows.map((row) => headers.map((h) => escape(row[h.key])).join(','));
  return [headerLine, ...dataLines].join('\n');
}

// GET /api/reports/stock (Sirf Admin)
router.get('/stock', verifyToken, isAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.sku, p.name, c.name AS category_name, s.company_name AS supplier_name,
             p.purchase_price, p.selling_price, p.available_stock, p.min_stock_level
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN suppliers s ON p.supplier_id = s.id
      ORDER BY p.name ASC
    `);

    const csv = toCsv(
      [
        { label: 'SKU', key: 'sku' },
        { label: 'Product Name', key: 'name' },
        { label: 'Category', key: 'category_name' },
        { label: 'Supplier', key: 'supplier_name' },
        { label: 'Purchase Price', key: 'purchase_price' },
        { label: 'Selling Price', key: 'selling_price' },
        { label: 'Available Stock', key: 'available_stock' },
        { label: 'Min Stock Level', key: 'min_stock_level' },
      ],
      rows
    );

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="stock_report.csv"');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/reports/sales (Sirf Admin)
router.get('/sales', verifyToken, isAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT o.order_number, o.invoice_number, c.name AS customer_name,
             o.subtotal, o.discount, o.payable_amount, o.status, o.created_at
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      ORDER BY o.created_at DESC
    `);

    const csv = toCsv(
      [
        { label: 'Order #', key: 'order_number' },
        { label: 'Invoice #', key: 'invoice_number' },
        { label: 'Customer', key: 'customer_name' },
        { label: 'Subtotal', key: 'subtotal' },
        { label: 'Discount', key: 'discount' },
        { label: 'Payable Amount', key: 'payable_amount' },
        { label: 'Status', key: 'status' },
        { label: 'Created At', key: 'created_at' },
      ],
      rows
    );

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="sales_report.csv"');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;