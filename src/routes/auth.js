const express = require('express');
const { 
    register, 
    login, 
    getMe 
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { 
    registerRules, 
    loginRules, 
    validate 
} = require('../middleware/validators');

const router = express.Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.get('/me', authenticate, getMe);

module.exports = router;
