import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || '145.223.21.117',
  user: process.env.DB_USER || 'debian-sys-maint',
  password: process.env.DB_PASSWORD || 'Str0ngP@ssw0rd!',
  database: process.env.DB_NAME || 'lostnet_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test connection
pool.getConnection()
  .then(connection => {
    console.log('✅ MySQL Database connected successfully');
    connection.release();
  })
  .catch(err => {
    console.error('❌ MySQL connection error:', err.message);
  });

export default pool;

