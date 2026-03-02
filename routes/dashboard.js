const express = require('express');
const router = express.Router();
const { Trade, User } = require('../models');
const { isAuthenticated } = require('../middleware/auth');
const { Op, fn, col, literal } = require('sequelize');

router.use(isAuthenticated);

router.get('/', async (req, res) => {
    try {
        const userId = req.session.user.id;
        
        // Get all trades
        const trades = await Trade.findAll({
            where: { userId },
            order: [['date', 'DESC']]
        });
        
        // Calculate statistics 
        const totalTrades = trades.length;
        const closedTrades = trades.filter(t => t.status === 'closed');
        const winningTrades = closedTrades.filter(t => t.netProfit > 0);
        const losingTrades = closedTrades.filter(t => t.netProfit < 0);
        
        const winRate = closedTrades.length > 0 
            ? (winningTrades.length / closedTrades.length * 100).toFixed(2)
            : 0;
        
        const totalProfit = closedTrades.reduce((sum, t) => sum + (parseFloat(t.netProfit) || 0), 0);
        const avgWin = winningTrades.length > 0
            ? winningTrades.reduce((sum, t) => sum + parseFloat(t.netProfit), 0) / winningTrades.length
            : 0;
        const avgLoss = losingTrades.length > 0
            ? losingTrades.reduce((sum, t) => sum + parseFloat(t.netProfit), 0) / losingTrades.length
            : 0;
        
        // Get open positions
        const openTrades = trades.filter(t => t.status === 'open');
        
        // Get recent trades (last 10)
        const recentTrades = trades.slice(0, 10);
        
        // Performance by currency pair
        const pairPerformance = {};
        trades.forEach(trade => {
            if (trade.status === 'closed' && trade.netProfit) {
                if (!pairPerformance[trade.currencyPair]) {
                    pairPerformance[trade.currencyPair] = {
                        trades: 0,
                        wins: 0,
                        profit: 0
                    };
                }
                pairPerformance[trade.currencyPair].trades++;
                if (trade.netProfit > 0) pairPerformance[trade.currencyPair].wins++;
                pairPerformance[trade.currencyPair].profit += parseFloat(trade.netProfit);
            }
        });
        
        // Monthly performance
        const monthlyData = {};
        trades.forEach(trade => {
            if (trade.status === 'closed') {
                const month = new Date(trade.date).toLocaleString('default', { month: 'short', year: '2-digit' });
                if (!monthlyData[month]) {
                    monthlyData[month] = { profit: 0, trades: 0 };
                }
                monthlyData[month].profit += parseFloat(trade.netProfit) || 0;
                monthlyData[month].trades++;
            }
        });
        
        res.render('dashboard/index', {
            title: 'Dashboard',
            stats: {
                totalTrades,
                winRate,
                totalProfit: totalProfit.toFixed(2),
                avgWin: avgWin.toFixed(2),
                avgLoss: Math.abs(avgLoss).toFixed(2),
                openPositions: openTrades.length,
                winningTrades: winningTrades.length,
                losingTrades: losingTrades.length
            },
            openTrades,
            recentTrades,
            pairPerformance,
            monthlyData,
            chartLabels: Object.keys(monthlyData),
            chartData: Object.values(monthlyData).map(m => m.profit)
        });
        
    } catch (error) {
        console.error('Dashboard error:', error);
        req.flash('error', 'Error loading dashboard');
        res.render('dashboard/index', { 
            title: 'Dashboard',
            stats: {},
            openTrades: [],
            recentTrades: [],
            pairPerformance: {},
            monthlyData: {}
        });
    }
});

module.exports = router;