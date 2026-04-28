const { Pool } = require('pg');
require('dotenv').config();

console.log('Testing database connection...');
console.log('Database:', process.env.DB_NAME);
console.log('User:', process.env.DB_USER);
console.log('Host:', process.env.DB_HOST);
console.log('Port:', process.env.DB_PORT);

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Connection failed:', err.message);
    console.error('Error code:', err.code);
  } else {
    console.log('✅ Database connection successful!');
    console.log('Server time:', res.rows[0].now);
  }
  pool.end();
});
