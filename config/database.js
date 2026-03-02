const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

dotenv.config();

// Create MySQL connection using environment variables
const sequelize = new Sequelize(
    process.env.DB_NAME || 'forex_journal',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || '',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: false
    }
);

// Test connection
sequelize.authenticate()
    .then(() => console.log('✅ Database connected successfully'))
    .catch(err => console.error('❌ Database connection failed:', err));

module.exports = sequelize;