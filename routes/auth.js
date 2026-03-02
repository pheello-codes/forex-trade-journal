const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { User } = require('../models');
const { isGuest } = require('../middleware/auth');

// Login page
router.get('/login', isGuest, (req, res) => {
    res.render('login', { title: 'Login' });
});

// Login handler
router.post('/login', [
    body('username').notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            req.flash('error', errors.array()[0].msg);
            return res.redirect('/login');
        }

        const { username, password } = req.body;
        
        // Find user
        const user = await User.findOne({ where: { username } });
        
        if (!user) {
            req.flash('error', 'Invalid username or password');
            return res.redirect('/login');
        }
        
        // Check password
        const isValid = await user.checkPassword(password);
        
        if (!isValid) {
            req.flash('error', 'Invalid username or password');
            return res.redirect('/login');
        }
        
        // Set session
        req.session.user = {
            id: user.id,
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            accountBalance: user.accountBalance
        };
        
        req.flash('success', `Welcome back, ${user.firstName || user.username}!`);
        res.redirect('/dashboard');
        
    } catch (error) {
        console.error('Login error:', error);
        req.flash('error', 'Login failed. Please try again.');
        res.redirect('/login');
    }
});

// Register page
router.get('/register', isGuest, (req, res) => {
    res.render('register', { title: 'Register' });
});

// Register handler
router.post('/register', [
    body('username').isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('confirmPassword').custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error('Passwords do not match');
        }
        return true;
    })
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            req.flash('error', errors.array()[0].msg);
            return res.redirect('/register');
        }

        const { username, email, password, firstName, lastName } = req.body;
        
        // Check if user exists
        const existingUser = await User.findOne({
            where: {
                [require('sequelize').Op.or]: [
                    { username },
                    { email }
                ]
            }
        });
        
        if (existingUser) {
            req.flash('error', 'Username or email already exists');
            return res.redirect('/register');
        }
        
        // Create user
        await User.create({
            username,
            email,
            password,
            firstName,
            lastName,
            accountBalance: 0
        });
        
        req.flash('success', 'Registration successful! Please log in.');
        res.redirect('/login');
        
    } catch (error) {
        console.error('Registration error:', error);
        req.flash('error', 'Registration failed. Please try again.');
        res.redirect('/register');
    }
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

module.exports = router;