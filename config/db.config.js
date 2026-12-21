// config/db.config.js
require('dotenv').config();

module.exports = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'all_luts',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || ''
};