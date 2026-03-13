require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const initializeDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing users collection
    await User.deleteMany({});
    console.log('Cleared existing users collection');

    // Create indexes
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await User.collection.createIndex({ phone: 1 }, { unique: true });
    await User.collection.createIndex({ createdAt: -1 });
    await User.collection.createIndex({ isBlocked: 1 });
    await User.collection.createIndex({ kycStatus: 1 });
    await User.collection.createIndex(
      { createdAt: -1, isBlocked: 1, kycStatus: 1 },
      { name: 'compound_index' }
    );

    console.log('Database indexes created successfully');

    // Display indexes
    const indexes = await User.collection.getIndexes();
    console.log('Current indexes:', indexes);

    await mongoose.connection.close();
    console.log('Database initialization completed');
  } catch (error) {
    console.error('Database initialization error:', error);
    process.exit(1);
  }
};

initializeDatabase();
