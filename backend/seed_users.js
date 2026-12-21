
const bcrypt = require('bcryptjs');
const pool = require('./config/db');

async function seedUsers() {
  try {
    const adminHash = await bcrypt.hash('admin123', 10);
    const staffHash = await bcrypt.hash('staff123', 10);

    await pool.query(
      `INSERT IGNORE INTO users (name, email, password_hash, role, status) VALUES
       ('Admin User', 'admin@webteam.com', ?, 'admin', 'active'),
       ('Staff User', 'staff@webteam.com', ?, 'staff', 'active')`,
      [adminHash, staffHash]
    );

    console.log('✅ Demo users ready!');
    console.log('Admin -> admin@webteam.com / admin123');
    console.log('Staff -> staff@webteam.com / staff123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

seedUsers();