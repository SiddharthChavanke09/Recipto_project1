require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

/**
 * Generate sample users for testing
 * Usage: node scripts/generateSampleData.js <count>
 * Example: node scripts/generateSampleData.js 1000
 */

const generateSampleUsers = (count = 100) => {
  const devices = ['Mobile', 'Desktop'];
  const osOptions = ['Android', 'iOS', 'Windows', 'macOS'];
  const kycStatuses = ['Pending', 'Approved', 'Rejected'];

  const users = Array.from({ length: count }, (_, index) => ({
    fullName: `User ${index + 1}`,
    email: `user${index + 1}_${Date.now()}@example.com`,
    phone: `${1000000000 + index}`,
    walletBalance: Math.random() * 5000,
    isBlocked: Math.random() > 0.9,
    kycStatus: kycStatuses[Math.floor(Math.random() * kycStatuses.length)],
    deviceInfo: {
      ipAddress: `192.168.${Math.floor(Math.random() * 256)}.${Math.floor(
        Math.random() * 256
      )}`,
      deviceType: devices[Math.floor(Math.random() * devices.length)],
      os: osOptions[Math.floor(Math.random() * osOptions.length)],
    },
  }));

  return users;
};

const insertSampleData = async () => {
  try {
    const count = parseInt(process.argv[2]) || 100;

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`Generating ${count} sample users...`);
    const users = generateSampleUsers(count);

    console.log(`Inserting ${count} users into database...`);
    const result = await User.insertMany(users, { ordered: false });

    console.log(`Successfully inserted ${result.length} users`);

    // Show statistics
    const totalUsers = await User.countDocuments();
    console.log(`Total users in database: ${totalUsers}`);

    await mongoose.connection.close();
    console.log('Sample data generation completed');
  } catch (error) {
    console.error('Sample data generation error:', error.message);
    if (error.writeErrors) {
      console.log(
        `Inserted ${error.insertedIds ? error.insertedIds.length : 0} records before failure`
      );
      console.log(`Failed: ${error.writeErrors.length} records`);
    }
    process.exit(1);
  }
};

insertSampleData();
