const express = require('express');
const router = express.Router();
const { 
    getSummary, 
    getTrends,
} = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('analyst', 'admin'));

router.get('/summary', getSummary);
router.get('/trends', getTrends);

module.exports = router;
