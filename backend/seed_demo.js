const mysql = require('mysql2/promise');
require('dotenv').config();

async function seed() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3307,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'inventory_db',
    multipleStatements: true,
  });

  // 1. Categories
  await conn.query(`
    INSERT IGNORE INTO categories (name) VALUES
    ('Electronics'),
    ('Accessories'),
    ('Office Supplies'),
    ('Networking');
  `);

  const [cats] = await conn.query('SELECT id, name FROM categories');
  const catMap = Object.fromEntries(cats.map((c) => [c.name, c.id]));

  // 2. Suppliers
  await conn.query(`
    INSERT IGNORE INTO suppliers (name, company_name, contact_number, email, address, status) VALUES
    ('Rajesh Sharma', 'TechZone Distributors', '9823011223', 'rajesh@techzone.in', 'Lamington Road, Mumbai', 'active'),
    ('Amit Kulkarni', 'OfficeHub Supplies', '9890122334', 'sales@officehub.in', 'Shivajinagar, Pune', 'active'),
    ('Suresh Nair', 'NetLink India', '9764001122', 'suresh@netlink.in', 'Hinjewadi Phase 2, Pune', 'active');
  `);

  const [sups] = await conn.query('SELECT id, company_name FROM suppliers');
  const supMap = Object.fromEntries(sups.map((s) => [s.company_name, s.id]));

  // 3. Products (2 items low stock mein rakhe hain)
  const products = [
    ['Wireless Mouse', 'ELEC-101', catMap['Electronics'], supMap['TechZone Distributors'], 350, 599, 25, 5, '2.4GHz ergonomic wireless mouse'],
    ['Mechanical Keyboard', 'ELEC-102', catMap['Electronics'], supMap['TechZone Distributors'], 1800, 2699, 15, 5, 'Blue switch backlit keyboard'],
    ['USB-C Hub 7-in-1', 'ACC-201', catMap['Accessories'], supMap['TechZone Distributors'], 700, 1199, 3, 5, 'HDMI, USB 3.0, SD card reader'],
    ['Laptop Cooling Pad', 'ACC-202', catMap['Accessories'], supMap['TechZone Distributors'], 550, 999, 12, 4, 'Dual silent fan cooling pad'],
    ['A4 Printer Paper (500 Sheets)', 'OFF-301', catMap['Office Supplies'], supMap['OfficeHub Supplies'], 190, 280, 40, 10, '75 GSM JK Copier paper'],
    ['Dual-Band Wi-Fi Router', 'NET-401', catMap['Networking'], supMap['NetLink India'], 1400, 2199, 2, 5, 'AC1200 Gigabit wireless router'],
  ];

  for (const p of products) {
    await conn.query(
      `INSERT IGNORE INTO products
       (name, sku, category_id, supplier_id, purchase_price, selling_price, available_stock, min_stock_level, description, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      p
    );
  }

  // 4. Customers
  await conn.query(`
    INSERT IGNORE INTO customers (name, mobile_number, email, address) VALUES
    ('Priya Deshmukh', '9765432100', 'priya.d@gmail.com', 'Kothrud, Pune'),
    ('Rohan Patil', '9850112233', 'rohan.patil@gmail.com', 'Nashik Road, Nashik'),
    ('Sneha Joshi', '9822334455', 'sneha.j@gmail.com', 'FC Road, Pune'),
    ('Karan Verma', '9921003344', 'karan.v@gmail.com', 'Wakad, Pune');
  `);

  console.log('✅ Saara demo data inventory_db mein successfully insert ho gaya!');
  await conn.end();
}

seed().catch((err) => {
  console.error('❌ SEED ERROR:', err);
  process.exit(1);
});