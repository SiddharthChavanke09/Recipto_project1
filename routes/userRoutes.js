const express = require('express');
const router = express.Router();
const {
  bulkCreateUsers,
  bulkUpdateUsers,
  getAllUsers,
  getUserById,
  getIndexes,
  getStats,
  deleteUser,
  updateUser,
} = require('../controllers/userController');

// Bulk operations
router.post('/bulk-create', bulkCreateUsers);
router.put('/bulk-update', bulkUpdateUsers);

// Database information (must come before /:id route)
router.get('/db/indexes', getIndexes);
router.get('/db/stats', getStats);

// Get all users with pagination
router.get('/', getAllUsers);

// Single user operations
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
