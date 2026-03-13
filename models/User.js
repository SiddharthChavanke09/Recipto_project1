const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    // Core Identity Fields (Mandatory)
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [3, 'Full name must be at least 3 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      unique: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      unique: true,
      match: [/^\d{10,15}$/, 'Phone must be between 10-15 digits'],
    },

    // Financial Fields
    walletBalance: {
      type: Number,
      default: 0,
      min: [0, 'Wallet balance cannot be negative'],
    },

    // Account Status Fields
    isBlocked: {
      type: Boolean,
      default: false,
    },
    kycStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },

    // Device & Tracking Information
    deviceInfo: {
      ipAddress: String,
      deviceType: {
        type: String,
        enum: ['Mobile', 'Desktop'],
      },
      os: {
        type: String,
        enum: ['Android', 'iOS', 'Windows', 'macOS'],
      },
    },

    // System Managed Fields
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Create Indexes
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ phone: 1 }, { unique: true });
userSchema.index({ createdAt: -1 });
userSchema.index({ isBlocked: 1 });
userSchema.index({ kycStatus: 1 });

module.exports = mongoose.model('User', userSchema);
