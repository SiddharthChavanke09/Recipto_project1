#!/usr/bin/env node
require('dotenv').config();
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const exportToBSON = () => {
  try {
    // Create db_backup directory if it doesn't exist
    const backupDir = path.join(__dirname, '../db_backup');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // Extract MongoDB connection details from URI
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/bulk-user-management';
    const backupPath = path.join(backupDir, 'users');

    // Command to execute mongodump
    // mongodump --uri="mongodb://localhost:27017/bulk-user-management" --out=./db_backup
    const command = `mongodump --uri="${mongoUri}" --out="${backupDir}" --collection=users`;

    console.log('Starting BSON export using mongodump...');
    console.log(`Command: ${command}`);

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error('Mongodump error:', error.message);
        console.error(
          'Note: Ensure mongodump is installed and accessible in your PATH.'
        );
        console.error(
          'Download from: https://www.mongodb.com/try/download/database-tools'
        );
        process.exit(1);
      }

      if (stderr) {
        console.log('Mongodump output:', stderr);
      }

      console.log('BSON export output:', stdout);
      console.log('BSON export completed successfully');
      console.log(`Backup location: ${backupDir}`);
    });
  } catch (error) {
    console.error('BSON export setup error:', error);
    process.exit(1);
  }
};

exportToBSON();
