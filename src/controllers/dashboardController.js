const Record = require('../models/Record');

// GET /api/dashboard/summary
// Returns: total income, total expenses, net balance, category-wise totals, recent activity
const getSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.date = {};
      if (startDate) dateFilter.date.$gte = new Date(startDate);
      if (endDate) dateFilter.date.$lte = new Date(endDate);
    }

    const baseMatch = { isDeleted: false, ...dateFilter };

    // Run all aggregations in parallel
    const [totalsResult, categoryTotals, recentRecords] = await Promise.all([
      // Total income & expenses
      Record.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]),

      // Category-wise breakdown
      Record.aggregate([
        { $match: baseMatch },
        {
          $group: {
            _id: { category: '$category', type: '$type' },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        {
          $group: {
            _id: '$_id.category',
            breakdown: {
              $push: { type: '$_id.type', total: '$total', count: '$count' },
            },
            categoryTotal: { $sum: '$total' },
          },
        },
        { $sort: { categoryTotal: -1 } },
      ]),

      // Recent 10 records
      Record.find(baseMatch)
        .sort({ date: -1 })
        .limit(10)
        .populate('createdBy', 'name'),
    ]);

    // Compute totals
    const totals = { income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
    totalsResult.forEach(({ _id, total, count }) => {
      if (_id === 'income') { totals.income = total; totals.incomeCount = count; }
      if (_id === 'expense') { totals.expense = total; totals.expenseCount = count; }
    });

    res.json({
      success: true,
      data: {
        summary: {
          totalIncome: totals.income,
          totalExpenses: totals.expense,
          netBalance: totals.income - totals.expense,
          totalRecords: totals.incomeCount + totals.expenseCount,
          incomeRecords: totals.incomeCount,
          expenseRecords: totals.expenseCount,
        },
        categoryBreakdown: categoryTotals,
        recentActivity: recentRecords,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dashboard/trends?period=monthly|weekly
// Returns: income vs expense trend over time
const getTrends = async (req, res, next) => {
  try {
    const { period = 'monthly', year } = req.query;
    const targetYear = Number(year) || new Date().getFullYear();

    const isMonthly = period === 'monthly';

    const matchStage = {
      isDeleted: false,
      date: {
        $gte: new Date(`${targetYear}-01-01`),
        $lte: new Date(`${targetYear}-12-31`),
      },
    };

    const groupId = isMonthly
      ? { year: { $year: '$date' }, month: { $month: '$date' } }
      : { year: { $year: '$date' }, week: { $week: '$date' } };

    const trends = await Record.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { ...groupId, type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: isMonthly
            ? { year: '$_id.year', month: '$_id.month' }
            : { year: '$_id.year', week: '$_id.week' },
          entries: {
            $push: { type: '$_id.type', total: '$total', count: '$count' },
          },
        },
      },
      { $sort: isMonthly ? { '_id.month': 1 } : { '_id.week': 1 } },
    ]);

    // Shape into flat period -> income/expense map
    const shaped = trends.map((t) => {
      const income = t.entries.find((e) => e.type === 'income')?.total || 0;
      const expense = t.entries.find((e) => e.type === 'expense')?.total || 0;
      return {
        period: isMonthly
          ? `${t._id.year}-${String(t._id.month).padStart(2, '0')}`
          : `${t._id.year}-W${String(t._id.week).padStart(2, '0')}`,
        income,
        expense,
        net: income - expense,
      };
    });

    res.json({
      success: true,
      data: {
        period,
        year: targetYear,
        trends: shaped,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getSummary, getTrends };
