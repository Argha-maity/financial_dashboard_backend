require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Record = require('../models/Record');

const users = [
  { name: 'Super Admin', email: 'admin@finance.com', password: 'admin123', role: 'admin' },
  { name: 'Alice Analyst', email: 'analyst@finance.com', password: 'analyst123', role: 'analyst' },
  { name: 'Victor Viewer', email: 'viewer@finance.com', password: 'viewer123', role: 'viewer' },
];

const generateRecords = (adminId) => {
  const categories = ['salary', 'freelance', 'rent', 'utilities', 'food', 'transport', 'entertainment', 'investment'];
  const records = [];
  const now = new Date();

  for (let i = 0; i < 40; i++) {
    const isIncome = i % 3 === 0;
    const date = new Date(now);
    date.setDate(date.getDate() - i * 3);

    records.push({
      amount: parseFloat((Math.random() * 4500 + 100).toFixed(2)),
      type: isIncome ? 'income' : 'expense',
      category: categories[i % categories.length],
      date,
      description: isIncome ? `Income entry ${i + 1}` : `Expense entry ${i + 1}`,
      createdBy: adminId,
    });
  }
  return records;
};

const seed = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Record.deleteMany({});
    console.log('Cleared existing data.');

    const createdUsers = await User.create(users);
    console.log(`Created ${createdUsers.length} users.`);

    const admin = createdUsers.find((u) => u.role === 'admin');
    const records = generateRecords(admin._id);
    await Record.create(records);
    console.log(`Created ${records.length} financial records.`);

    console.log('\n--- Seed credentials ---');
    console.log('Admin:    admin@finance.com   / admin123');
    console.log('Analyst:  analyst@finance.com / analyst123');
    console.log('Viewer:   viewer@finance.com  / viewer123');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
