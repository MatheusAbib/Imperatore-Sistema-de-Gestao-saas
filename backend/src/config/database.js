const mysql = require('mysql2');
require('dotenv').config();

const isLocal = ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST);

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ...(isLocal ? {} : {
        ssl: {
            rejectUnauthorized: false
        }
    }),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool.promise();