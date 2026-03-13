require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const User = require('../models/User');

const exportToJSON = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Fetch all users
    const users = await User.find({});
    console.log(`Fetched ${users.length} users`);

    // Create db_backup directory if it doesn't exist
    const backupDir = path.join(__dirname, '../db_backup');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Export to JSON file
    const jsonFile = path.join(backupDir, 'users.json');
    fs.writeFileSync(jsonFile, JSON.stringify(users, null, 2));
    console.log(`Users exported to ${jsonFile}`);

    // Also create a summary file
    const summary = {
      exportDate: new Date().toISOString(),
      totalRecords: users.length,
      fileName: 'users.json',
      format: 'JSON',
    };

    const summaryFile = path.join(backupDir, 'export_summary.json');
    fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2));
    console.log(`Export summary saved to ${summaryFile}`);

    await mongoose.connection.close();
    console.log('JSON export completed successfully');
  } catch (error) {
    console.error('JSON export error:', error);
    process.exit(1);
  }
};

exportToJSON();
