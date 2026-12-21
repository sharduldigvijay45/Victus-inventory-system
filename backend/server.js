const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');

const authRoutes = require('./routes/auth');
const supplierRoutes = require('./routes/suppliers');
const customerRoutes = require('./routes/customers');
const productRoutes = require('./routes/products');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/reports', require('./routes/reports'));
app.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT NOW() AS server_time');
    res.json({ message: 'Inventory API is running!', time: rows[0].server_time });
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    res.status(500).json({ error: err.message || err.code || 'Database error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
const orderRoutes = require('./routes/orders');
// ...
app.use('/api/orders', orderRoutes);