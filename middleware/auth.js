// Check if user is authenticated
const isAuthenticated = (req, res, next) => {
    if (!req.session.user) {
        req.flash('error', 'Please log in to access this page');
        return res.redirect('/login');
    }
    next();
};

// Redirect if already logged in
const isGuest = (req, res, next) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    next();
};

module.exports = { isAuthenticated, isGuest };