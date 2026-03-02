const express = require('express');
const router = express.Router();
const { JournalEntry } = require('../models');
const { isAuthenticated } = require('../middleware/auth');

router.use(isAuthenticated);

// List journal entries
router.get('/', async (req, res) => {
    try {
        const entries = await JournalEntry.findAll({
            where: { userId: req.session.user.id },
            order: [['date', 'DESC']]
        });
        res.render('journal/index', { title: 'Journal', entries });
    } catch (error) {
        console.error(error);
        req.flash('error', 'Error loading journal entries');
        res.redirect('/dashboard');
    }
});

// Additional CRUD routes could be added here in future

module.exports = router;