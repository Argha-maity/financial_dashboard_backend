const express = require('express');
const { getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const { updateUserRules, validate } = require('../middleware/validators');

const router = express.Router();

router.use(authenticate, authorize('admin'));

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.patch('/:id', updateUserRules, validate, updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
