const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const JournalEntry = sequelize.define('JournalEntry', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        references: {
            model: User,
            key: 'id'
        },
        allowNull: false
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    marketObservations: {
        type: DataTypes.TEXT
    },
    emotionalState: {
        type: DataTypes.STRING
    },
    lessonsLearned: {
        type: DataTypes.TEXT
    },
    goalsForTomorrow: {
        type: DataTypes.TEXT
    }
}, {
    timestamps: true
});

User.hasMany(JournalEntry, { foreignKey: 'userId' });
JournalEntry.belongsTo(User, { foreignKey: 'userId' });

module.exports = JournalEntry;