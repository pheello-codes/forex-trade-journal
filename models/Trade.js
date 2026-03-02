const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Trade = sequelize.define('Trade', {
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
    // Core trade details
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    time: {
        type: DataTypes.TIME,
        allowNull: false
    },
    currencyPair: {
        type: DataTypes.STRING(10),
        allowNull: false,
        validate: {
            isIn: [['EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 
                    'AUD/USD', 'USD/CAD', 'NZD/USD', 'EUR/GBP',
                    'EUR/JPY', 'GBP/JPY', 'XAU/USD', 'XAG/USD']]
        }
    },
    direction: {
        type: DataTypes.ENUM('buy', 'sell'),
        allowNull: false
    },
    
    // Entry details
    entryPrice: {
        type: DataTypes.DECIMAL(10, 5),
        allowNull: false
    },
    exitPrice: {
        type: DataTypes.DECIMAL(10, 5)
    },
    positionSize: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    
    // Risk management 
    stopLoss: {
        type: DataTypes.DECIMAL(10, 5)
    },
    takeProfit: {
        type: DataTypes.DECIMAL(10, 5)
    },
    riskAmount: {
        type: DataTypes.DECIMAL(10, 2)  // Dollar amount risked
    },
    riskRewardRatio: {
        type: DataTypes.DECIMAL(5, 2)    // Calculated R:R
    },
    
    // Trade outcome
    exitTime: {
        type: DataTypes.TIME
    },
    pipsGain: {
        type: DataTypes.DECIMAL(10, 2)   // Pips gained/lost
    },
    profitLoss: {
        type: DataTypes.DECIMAL(10, 2)   // Actual P&L in dollars
    },
    commission: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    swapFees: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    netProfit: {
        type: DataTypes.DECIMAL(10, 2)   // P&L after fees
    },
    
    // Strategy & analysis
    strategy: {
        type: DataTypes.STRING,
        comment: 'Strategy used (e.g., Breakout, Trend Following)'
    },
    timeframe: {
        type: DataTypes.STRING(10),       // M5, M15, H1, H4, D1
        validate: {
            isIn: [['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1']]
        }
    },
    session: {
        type: DataTypes.ENUM('london', 'newyork', 'asia', 'overlap')
    },
    
    // Psychology tracking 
    confidenceLevel: {
        type: DataTypes.INTEGER,
        validate: { min: 1, max: 10 }
    },
    emotions: {
        type: DataTypes.STRING,           // Calm, anxious, excited, fearful
        allowNull: true
    },
    disciplineScore: {
        type: DataTypes.INTEGER,          // Did you follow your plan? 1-10
        validate: { min: 1, max: 10 }
    },
    
    // Market context 
    marketCondition: {
        type: DataTypes.ENUM('trending', 'ranging', 'volatile', 'quiet')
    },
    newsImpact: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    newsDescription: {
        type: DataTypes.TEXT
    },
    
    // Notes and documentation
    tradeRationale: {
        type: DataTypes.TEXT,
        comment: 'Why did you enter this trade?'
    },
    lessonsLearned: {
        type: DataTypes.TEXT,
        comment: 'What did you learn from this trade?'
    },
    screenshot: {
        type: DataTypes.STRING,           // Path to chart screenshot
        allowNull: true
    },
    
    // Trade status
    status: {
        type: DataTypes.ENUM('open', 'closed'),
        defaultValue: 'open'
    },
    closedAt: {
        type: DataTypes.DATE
    },
    
    // Tags for filtering 
    tags: {
        type: DataTypes.TEXT,             // Comma-separated tags
        allowNull: true,
        get() {
            const rawValue = this.getDataValue('tags');
            return rawValue ? rawValue.split(',') : [];
        },
        set(tagsArray) {
            this.setDataValue('tags', tagsArray.join(','));
        }
    }
}, {
    timestamps: true
});

// Calculate R-multiple on save
Trade.beforeCreate(async (trade) => {
    if (trade.entryPrice && trade.stopLoss && trade.positionSize) {
        // Calculate risk amount based on stop loss in pips
        const pipValue = 10; // Standard $10 per pip for 1 standard lot
        const pipDifference = Math.abs(trade.entryPrice - trade.stopLoss) * 10000;
        trade.riskAmount = pipDifference * trade.positionSize;
    }
});

// Relationships
User.hasMany(Trade, { foreignKey: 'userId' });
Trade.belongsTo(User, { foreignKey: 'userId' });

module.exports = Trade;