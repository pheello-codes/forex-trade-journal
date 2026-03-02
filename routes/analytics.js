const express = require('express');
const router = express.Router();
const { Trade } = require('../models');
const { isAuthenticated } = require('../middleware/auth');
const { Op } = require('sequelize');
const { sequelize } = require('../models');

router.use(isAuthenticated);

// Performance analytics
router.get('/', async (req, res) => {
    try {
        const userId = req.session.user.id;
        
        // Get filter parameters
        const { startDate, endDate, currencyPair } = req.query;
        
        // Build where clause
        let whereClause = { userId, status: 'closed' };
        
        if (startDate && endDate) {
            whereClause.date = {
                [Op.between]: [startDate, endDate]
            };
        }
        
        if (currencyPair) {
            whereClause.currencyPair = currencyPair;
        }
        
        const trades = await Trade.findAll({
            where: whereClause,
            order: [['date', 'DESC']]
        });
        
        // Advanced metrics 
        const totalTrades = trades.length;
        const winningTrades = trades.filter(t => t.netProfit > 0);
        const losingTrades = trades.filter(t => t.netProfit < 0);
        
        const winRate = totalTrades > 0 ? (winningTrades.length / totalTrades * 100).toFixed(2) : 0;
        
        const grossProfit = winningTrades.reduce((sum, t) => sum + parseFloat(t.netProfit), 0);
        const grossLoss = Math.abs(losingTrades.reduce((sum, t) => sum + parseFloat(t.netProfit), 0));
        const netProfit = grossProfit - grossLoss;
        
        // Profit factor
        const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : grossProfit > 0 ? '∞' : '0';
        
        // Average R multiple
        const avgR = trades.length > 0 
            ? (trades.reduce((sum, t) => sum + (parseFloat(t.netProfit) / Math.abs(parseFloat(t.riskAmount) || 1)), 0) / trades.length).toFixed(2)
            : 0;
        
        // Max drawdown
        let peak = 0;
        let maxDrawdown = 0;
        let runningTotal = 0;
        
        trades.sort((a, b) => new Date(a.date) - new Date(b.date)).forEach(trade => {
            runningTotal += parseFloat(trade.netProfit);
            if (runningTotal > peak) {
                peak = runningTotal;
            }
            const drawdown = peak - runningTotal;
            if (drawdown > maxDrawdown) {
                maxDrawdown = drawdown;
            }
        });
        
        // Performance by day of week
        const dayPerformance = {
            Monday: { trades: 0, wins: 0, profit: 0 },
            Tuesday: { trades: 0, wins: 0, profit: 0 },
            Wednesday: { trades: 0, wins: 0, profit: 0 },
            Thursday: { trades: 0, wins: 0, profit: 0 },
            Friday: { trades: 0, wins: 0, profit: 0 }
        };
        
        trades.forEach(trade => {
            const day = new Date(trade.date).toLocaleDateString('en-US', { weekday: 'long' });
            if (dayPerformance[day]) {
                dayPerformance[day].trades++;
                if (trade.netProfit > 0) dayPerformance[day].wins++;
                dayPerformance[day].profit += parseFloat(trade.netProfit);
            }
        });
        
        // Performance by session
        const sessionPerformance = {
            london: { trades: 0, wins: 0, profit: 0 },
            newyork: { trades: 0, wins: 0, profit: 0 },
            asia: { trades: 0, wins: 0, profit: 0 },
            overlap: { trades: 0, wins: 0, profit: 0 }
        };
        
        trades.forEach(trade => {
            if (trade.session && sessionPerformance[trade.session]) {
                sessionPerformance[trade.session].trades++;
                if (trade.netProfit > 0) sessionPerformance[trade.session].wins++;
                sessionPerformance[trade.session].profit += parseFloat(trade.netProfit);
            }
        });
        
        // Get unique currency pairs for filter
        const pairs = await Trade.findAll({
            where: { userId },
            attributes: [[sequelize.fn('DISTINCT', sequelize.col('currencyPair')), 'pair']],
            raw: true
        });
        
        res.render('analytics/index', {
            title: 'Advanced Analytics',
            metrics: {
                totalTrades,
                winRate,
                netProfit: netProfit.toFixed(2),
                profitFactor,
                avgR,
                maxDrawdown: maxDrawdown.toFixed(2),
                grossProfit: grossProfit.toFixed(2),
                grossLoss: grossLoss.toFixed(2),
                avgWin: winningTrades.length > 0 ? (grossProfit / winningTrades.length).toFixed(2) : 0,
                avgLoss: losingTrades.length > 0 ? (grossLoss / losingTrades.length).toFixed(2) : 0
            },
            dayPerformance,
            sessionPerformance,
            pairs: pairs.map(p => p.pair),
            filters: { startDate, endDate, currencyPair }
        });
        
    } catch (error) {
        console.error(error);
        req.flash('error', 'Error loading analytics');
        res.redirect('/dashboard');
    }
});

module.exports = router;