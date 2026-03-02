const express = require('express');
const router = express.Router();
const { Trade, User } = require('../models');
const { isAuthenticated } = require('../middleware/auth');
const { Op } = require('sequelize');

router.use(isAuthenticated);

// List all trades
router.get('/', async (req, res) => {
    try {
        const trades = await Trade.findAll({
            where: { userId: req.session.user.id },
            order: [['date', 'DESC'], ['time', 'DESC']]
        });
        
        res.render('trades/index', { 
            trades,
            title: 'Trade History'
        });
    } catch (error) {
        console.error(error);
        req.flash('error', 'Error loading trades');
        res.redirect('/dashboard');
    }
});

// Add trade form
router.get('/add', (req, res) => {
    res.render('trades/add', { 
        title: 'Add New Trade',
        trade: null 
    });
});

// Create trade
router.post('/add', async (req, res) => {
    try {
        const tradeData = {
            userId: req.session.user.id,
            date: req.body.date,
            time: req.body.time,
            currencyPair: req.body.currencyPair,
            direction: req.body.direction,
            entryPrice: parseFloat(req.body.entryPrice),
            positionSize: parseFloat(req.body.positionSize),
            stopLoss: req.body.stopLoss ? parseFloat(req.body.stopLoss) : null,
            takeProfit: req.body.takeProfit ? parseFloat(req.body.takeProfit) : null,
            strategy: req.body.strategy,
            timeframe: req.body.timeframe,
            session: req.body.session,
            confidenceLevel: req.body.confidenceLevel ? parseInt(req.body.confidenceLevel) : null,
            emotions: req.body.emotions,
            marketCondition: req.body.marketCondition,
            newsImpact: req.body.newsImpact === 'on',
            newsDescription: req.body.newsDescription,
            tradeRationale: req.body.tradeRationale,
            status: 'open'
        };
        
        // Add tags if provided
        if (req.body.tags) {
            tradeData.tags = req.body.tags.split(',').map(tag => tag.trim());
        }
        
        await Trade.create(tradeData);
        
        req.flash('success', 'Trade added successfully');
        res.redirect('/trades');
        
    } catch (error) {
        console.error(error);
        req.flash('error', 'Error adding trade');
        res.redirect('/trades/add');
    }
});

// Edit trade form
router.get('/edit/:id', async (req, res) => {
    try {
        const trade = await Trade.findOne({
            where: { 
                id: req.params.id,
                userId: req.session.user.id 
            }
        });
        
        if (!trade) {
            req.flash('error', 'Trade not found');
            return res.redirect('/trades');
        }
        
        res.render('trades/edit', { 
            trade,
            title: 'Edit Trade'
        });
    } catch (error) {
        console.error(error);
        req.flash('error', 'Error loading trade');
        res.redirect('/trades');
    }
});

// Update trade
router.post('/edit/:id', async (req, res) => {
    try {
        const trade = await Trade.findOne({
            where: { 
                id: req.params.id,
                userId: req.session.user.id 
            }
        });
        
        if (!trade) {
            req.flash('error', 'Trade not found');
            return res.redirect('/trades');
        }
        
        await trade.update({
            date: req.body.date,
            time: req.body.time,
            currencyPair: req.body.currencyPair,
            direction: req.body.direction,
            entryPrice: parseFloat(req.body.entryPrice),
            exitPrice: req.body.exitPrice ? parseFloat(req.body.exitPrice) : trade.exitPrice,
            positionSize: parseFloat(req.body.positionSize),
            stopLoss: req.body.stopLoss ? parseFloat(req.body.stopLoss) : trade.stopLoss,
            takeProfit: req.body.takeProfit ? parseFloat(req.body.takeProfit) : trade.takeProfit,
            strategy: req.body.strategy,
            timeframe: req.body.timeframe,
            session: req.body.session,
            confidenceLevel: req.body.confidenceLevel ? parseInt(req.body.confidenceLevel) : trade.confidenceLevel,
            emotions: req.body.emotions,
            marketCondition: req.body.marketCondition,
            newsImpact: req.body.newsImpact === 'on',
            newsDescription: req.body.newsDescription,
            tradeRationale: req.body.tradeRationale
        });
        
        req.flash('success', 'Trade updated successfully');
        res.redirect('/trades');
        
    } catch (error) {
        console.error(error);
        req.flash('error', 'Error updating trade');
        res.redirect(`/trades/edit/${req.params.id}`);
    }
});

// Close trade form
router.get('/close/:id', async (req, res) => {
    try {
        const trade = await Trade.findOne({
            where: { 
                id: req.params.id,
                userId: req.session.user.id,
                status: 'open'
            }
        });
        
        if (!trade) {
            req.flash('error', 'Open trade not found');
            return res.redirect('/trades');
        }
        
        res.render('trades/close', { 
            trade,
            title: 'Close Trade'
        });
    } catch (error) {
        console.error(error);
        req.flash('error', 'Error loading trade');
        res.redirect('/trades');
    }
});

// Process close trade
router.post('/close/:id', async (req, res) => {
    try {
        const trade = await Trade.findOne({
            where: { 
                id: req.params.id,
                userId: req.session.user.id,
                status: 'open'
            }
        });
        
        if (!trade) {
            req.flash('error', 'Open trade not found');
            return res.redirect('/trades');
        }
        
        const exitPrice = parseFloat(req.body.exitPrice);
        const commission = parseFloat(req.body.commission || 0);
        const swapFees = parseFloat(req.body.swapFees || 0);
        
        // Calculate pips
        const pipMultiplier = trade.currencyPair.includes('JPY') ? 100 : 10000;
        const priceDifference = trade.direction === 'buy' 
            ? exitPrice - trade.entryPrice
            : trade.entryPrice - exitPrice;
        const pipsGain = priceDifference * pipMultiplier;
        
        // Calculate profit/loss
        const pipValue = 10; // Standard $10 per pip for 1 standard lot
        const profitLoss = pipsGain * trade.positionSize * pipValue;
        
        // Calculate net profit
        const netProfit = profitLoss - commission - swapFees;
        
        await trade.update({
            exitPrice,
            exitTime: req.body.exitTime,
            pipsGain,
            profitLoss,
            commission,
            swapFees,
            netProfit,
            status: 'closed',
            closedAt: new Date(),
            lessonsLearned: req.body.lessonsLearned,
            disciplineScore: req.body.disciplineScore ? parseInt(req.body.disciplineScore) : null
        });
        
        req.flash('success', `Trade closed successfully. P&L: $${netProfit.toFixed(2)}`);
        res.redirect('/trades');
        
    } catch (error) {
        console.error(error);
        req.flash('error', 'Error closing trade');
        res.redirect(`/trades/close/${req.params.id}`);
    }
});

// Delete trade
router.post('/delete/:id', async (req, res) => {
    try {
        const trade = await Trade.findOne({
            where: { 
                id: req.params.id,
                userId: req.session.user.id 
            }
        });
        
        if (!trade) {
            req.flash('error', 'Trade not found');
            return res.redirect('/trades');
        }
        
        await trade.destroy();
        
        req.flash('success', 'Trade deleted successfully');
        res.redirect('/trades');
        
    } catch (error) {
        console.error(error);
        req.flash('error', 'Error deleting trade');
        res.redirect('/trades');
    }
});

// Export trades to CSV 
router.get('/export', async (req, res) => {
    try {
        const trades = await Trade.findAll({
            where: { userId: req.session.user.id },
            order: [['date', 'DESC']]
        });
        
        // Create CSV header
        let csv = 'Date,Time,Currency Pair,Direction,Entry Price,Exit Price,Position Size,Stop Loss,Take Profit,Pips,P&L,Strategy,Status\n';
        
        // Add each trade as a row
        trades.forEach(trade => {
            csv += `${trade.date},${trade.time},${trade.currencyPair},${trade.direction},`;
            csv += `${trade.entryPrice},${trade.exitPrice || ''},${trade.positionSize},`;
            csv += `${trade.stopLoss || ''},${trade.takeProfit || ''},`;
            csv += `${trade.pipsGain || ''},${trade.netProfit || ''},`;
            csv += `${trade.strategy || ''},${trade.status}\n`;
        });
        
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=trades.csv');
        res.send(csv);
        
    } catch (error) {
        console.error(error);
        req.flash('error', 'Error exporting trades');
        res.redirect('/trades');
    }
});

module.exports = router;