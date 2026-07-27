const mysql = require('mysql2/promise');

/**
 * MySQL connection pool.
 * mysql2 uses prepared statements (`pool.execute`) which protects
 * against SQL injection.
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'emergency_connect',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: false,
});

module.exports = pool;
