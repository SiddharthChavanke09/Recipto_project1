const User = require('../models/User');

/**
 * Bulk create users
 * POST /api/users/bulk-create
 * Must use insertMany() for performance
 */
exports.bulkCreateUsers = async (req, res) => {
  try {
    const users = req.body;

    // Validate input
    if (!Array.isArray(users)) {
      return res.status(400).json({
        success: false,
        message: 'Request body must be an array of users',
      });
    }

    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Array cannot be empty',
      });
    }

    if (users.length > 10000) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 10,000 users per request',
      });
    }

    // Add timestamps to all users
    const usersWithTimestamps = users.map(user => ({
      ...user,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    // Insert users using insertMany() with ordered: false for partial success handling
    const result = await User.insertMany(usersWithTimestamps, {
      ordered: false,
    });

    res.status(201).json({
      success: true,
      message: `Successfully created ${result.length} users`,
      count: result.length,
      insertedIds: result.map(user => user._id),
    });
  } catch (error) {
    // Handle duplicate key errors and other validation errors gracefully
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern)[0];
      return res.status(409).json({
        success: false,
        message: `Duplicate ${duplicateField} exists`,
        field: duplicateField,
      });
    }

    if (error.writeErrors && error.writeErrors.length > 0) {
      // Partial success case
      const successCount = error.insertedIds ? error.insertedIds.length : 0;
      const failureCount = error.writeErrors.length;

      return res.status(207).json({
        success: false,
        message: 'Partial failure: Some users created, others failed',
        successCount,
        failureCount,
        errors: error.writeErrors.map(err => ({
          index: err.index,
          code: err.err.code,
          message: err.err.errmsg,
        })),
      });
    }

    res.status(400).json({
      success: false,
      message: error.message || 'Failed to create users',
      errors: error.errors || [],
    });
  }
};

/**
 * Bulk update users
 * PUT /api/users/bulk-update
 * Must use bulkWrite() for performance
 */
exports.bulkUpdateUsers = async (req, res) => {
  try {
    const updates = req.body;

    // Validate input
    if (!Array.isArray(updates)) {
      return res.status(400).json({
        success: false,
        message: 'Request body must be an array of update operations',
      });
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Array cannot be empty',
      });
    }

    // Build bulk write operations
    const bulkOps = updates.map(update => ({
      updateOne: {
        filter: { _id: update.id },
        update: {
          $set: {
            ...update.data,
            updatedAt: new Date(), // Automatically update updatedAt
          },
        },
      },
    }));

    // Execute bulkWrite() operation
    const result = await User.collection.bulkWrite(bulkOps, {
      ordered: false,
    });

    res.status(200).json({
      success: true,
      message: 'Bulk update completed',
      matched: result.matchedCount,
      modified: result.modifiedCount,
      upserted: result.upsertedCount,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update users',
    });
  }
};

/**
 * Get all users with pagination
 */
exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 100;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments();

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get user by ID
 */
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get database indexes
 */
exports.getIndexes = async (req, res) => {
  try {
    const indexes = await User.collection.getIndexes();

    res.status(200).json({
      success: true,
      indexes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get database statistics
 */
exports.getStats = async (req, res) => {
  try {
    const stats = await User.collection.stats();
    const totalUsers = await User.countDocuments();

    res.status(200).json({
      success: true,
      totalUsers,
      stats: {
        size: stats.size,
        avgObjSize: stats.avgObjSize,
        storageSize: stats.storageSize,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Delete user by ID
 * DELETE /api/users/:id
 */
/**
 * Update single user
 * PUT /api/users/:id
 */
exports.updateUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const updateData = req.body;

    // Prevent updating timestamps manually
    delete updateData.createdAt;

    // Add updatedAt timestamp
    updateData.updatedAt = new Date();

    // Validate required fields if provided
    if (updateData.fullName && updateData.fullName.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be at least 3 characters',
      });
    }

    if (updateData.phone && (updateData.phone.length < 10 || updateData.phone.length > 15)) {
      return res.status(400).json({
        success: false,
        message: 'Phone must be 10-15 digits',
      });
    }

    // Update user
    const result = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
    });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: result,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      });
    }

    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern)[0];
      return res.status(409).json({
        success: false,
        message: `${duplicateField} already exists`,
        field: duplicateField,
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update user',
    });
  }
};

/**
 * Delete user
 * DELETE /api/users/:id
 */
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    const result = await User.findByIdAndDelete(userId);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      deletedId: userId,
    });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
