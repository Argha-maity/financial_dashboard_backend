const express = require('express');
const router = express.Router();
const {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
} = require('../controllers/recordController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  recordRules,
  updateRecordRules,
  recordFilterRules,
  validate,
} = require('../middleware/validators');

router.use(authenticate);

router.get('/', authorize('viewer', 'analyst', 'admin'), recordFilterRules, validate, getRecords);
router.get('/:id', authorize('viewer', 'analyst', 'admin'), getRecordById);
router.post('/', authorize('admin'), recordRules, validate, createRecord);
router.patch('/:id', authorize('admin'), updateRecordRules, validate, updateRecord);
router.delete('/:id', authorize('admin'), deleteRecord);

module.exports = router;