const sequelize = require('../config/database');
const User = require('./User');
const Trade = require('./Trade');
const JournalEntry = require('./JournalEntry');

// Sync all models with database
const syncDatabase = async () => {
    try {
        await sequelize.sync({ alter: true });
        console.log('✅ Database synced successfully');
    } catch (error) {
        console.error('❌ Error syncing database:', error);
    }
};

module.exports = {
    sequelize,
    User,
    Trade,
    JournalEntry,
    syncDatabase
};