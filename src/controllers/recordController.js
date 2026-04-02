const Record = require('../models/Record');

// GET /api/records — Viewer, Analyst, Admin
const getRecords = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [records, total] = await Promise.all([
      Record.find(filter)
        .populate('createdBy', 'name email role')
        .sort({ date: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Record.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        records,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/records/:id — Viewer, Analyst, Admin
const getRecordById = async (req, res, next) => {
  try {
    const record = await Record.findById(req.params.id).populate('createdBy', 'name email role');
    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }
    res.json({ success: true, data: { record } });
  } catch (error) {
    next(error);
  }
};

// POST /api/records — Admin only
const createRecord = async (req, res, next) => {
  try {
    const { amount, type, category, date, description } = req.body;

    const record = await Record.create({
      amount,
      type,
      category,
      date: date || Date.now(),
      description,
      createdBy: req.user._id,
    });

    await record.populate('createdBy', 'name email role');

    res.status(201).json({
      success: true,
      message: 'Financial record created successfully.',
      data: { record },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/records/:id — Admin only
const updateRecord = async (req, res, next) => {
  try {
    const allowedFields = ['amount', 'type', 'category', 'date', 'description'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields provided to update.' });
    }

    const record = await Record.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('createdBy', 'name email role');

    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }

    res.json({ success: true, message: 'Record updated successfully.', data: { record } });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/records/:id — Admin only (soft delete)
const deleteRecord = async (req, res, next) => {
  try {
    // findByIdAndUpdate bypasses the pre-find hook so we can soft-delete
    const record = await Record.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );

    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found.' });
    }

    res.json({ success: true, message: 'Record deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRecords, getRecordById, createRecord, updateRecord, deleteRecord };
