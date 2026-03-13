# Bulk User Management System

A scalable backend system for bulk user management built with **Node.js**, **Express**, and **MongoDB**, featuring a modern responsive web dashboard for managing user data.

## 🎯 Features

### Backend API
- **Bulk User Creation**: Create up to 10,000 users in a single request using `insertMany()`
- **Bulk User Update**: Update multiple users efficiently using `bulkWrite()`
- **Schema Validation**: Comprehensive validation for user data with unique indexes
- **Database Indexing**: Optimized indexes for fast queries and bulk operations
- **Data Export**: Export database in both BSON (via mongodump) and JSON formats
- **Graceful Error Handling**: Partial failure handling with detailed error reporting
- **Performance Optimized**: Designed to handle large bulk operations without crashes
- **API Documentation**: Complete Postman collection included

### Web Dashboard
- **User Management Interface**: View, create, update, and delete users
- **Real-time Search & Filtering**: Filter by name, email, phone, KYC status, and block status
- **Pagination**: Navigate through large datasets efficiently
- **Bulk Operations Panel**: Manage multiple users at once
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Statistics Dashboard**: Real-time stats showing total, active, blocked, and approved users
- **Server Status Indicator**: Visual indicator showing API connection status
- **Modern UI**: Clean, professional interface with intuitive controls

## 📋 Requirements

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **MongoDB Database Tools** (for BSON export functionality)
- **npm** or **yarn**

## 🗂️ Project Structure

```
bulk-user-management-system/
├── config/
│   └── database.js          # MongoDB connection configuration
├── models/
│   └── User.js              # User schema with validation and indexes
├── controllers/
│   └── userController.js    # API endpoint logic and bulk operations
├── routes/
│   └── userRoutes.js        # API route definitions
├── middleware/
│   └── errorHandler.js      # Global error handling middleware
├── utils/
│   └── validators.js        # Input validation utilities
├── scripts/
│   ├── initDatabase.js      # Initialize database and create indexes
│   ├── exportJSON.js        # Export users to JSON format
│   ├── exportBSON.js        # Export users to BSON format (requires mongodump)
│   └── generateSampleData.js # Generate sample test data
├── public/                  # Web Dashboard (Frontend)
│   ├── index.html           # Dashboard HTML interface
│   ├── css/
│   │   └── style.css        # Dashboard styling (responsive, modern)
│   └── js/
│       ├── api.js           # API communication layer
│       └── dashboard.js     # Dashboard logic and event handlers
├── postman/
│   └── Bulk_User_Management_System.json  # Postman API collection
├── server.js                # Main application entry point
├── package.json             # Project dependencies
├── .env                     # Environment variables
└── README.md               # This file
```

## 🔧 Installation

### 1. Clone and Install Dependencies

```bash
cd recipto
npm install
```

### 2. Configure MongoDB

Create or update the `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017/bulk-user-management
PORT=5000
NODE_ENV=development
```

**Alternative MongoDB URIs:**
- **MongoDB Atlas**: `mongodb+srv://username:password@cluster.mongodb.net/bulk-user-management`
- **Local MongoDB**: `mongodb://localhost:27017/bulk-user-management`

### 3. Start MongoDB

```bash
# On Windows (if MongoDB is installed)
mongod

# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 4. Initialize Database and Create Indexes

```bash
npm run init-db
```

This will:
- Connect to MongoDB
- Clear existing users collection
- Create mandatory and optimized indexes
- Display confirmation

## 🚀 Running the Application

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The server will start on `http://localhost:5000` (or your configured PORT)

### 🌐 Access the Web Dashboard

Once the server is running, open your browser and visit:

```
http://localhost:5000
```

The modern, responsive dashboard will load with:
- User management interface (view, create, update, delete)
- Real-time statistics and status indicators
- Search and filtering controls
- Pagination for large datasets
- Bulk operations panel for managing multiple users
- Responsive design for desktop, tablet, and mobile

**See [DASHBOARD_GUIDE.md](DASHBOARD_GUIDE.md) for comprehensive dashboard features and usage instructions.**

## 📚 User Schema

### Core Identity Fields (Mandatory)

| Field | Type | Validation | Index |
|-------|------|-----------|-------|
| `fullName` | String | Required, Min 3 chars, Trimmed | - |
| `email` | String | Required, Valid email, Unique | ✅ Unique |
| `phone` | String | Required, 10-15 digits, Unique | ✅ Unique |

### Financial Fields

| Field | Type | Default | Constraints |
|-------|------|---------|-------------|
| `walletBalance` | Number | 0 | Min: 0 |

### Account Status Fields

| Field | Type | Default/Enum |
|-------|------|--------------|
| `isBlocked` | Boolean | false |
| `kycStatus` | Enum | Pending, Approved, Rejected (Default: Pending) |

### Device & Tracking Information

| Field | Type | Enum |
|-------|------|------|
| `deviceInfo.ipAddress` | String | - |
| `deviceInfo.deviceType` | String | Mobile, Desktop |
| `deviceInfo.os` | String | Android, iOS, Windows, macOS |

### System Managed Fields

| Field | Type | Behavior |
|-------|------|----------|
| `createdAt` | Date | Auto-generated on creation |
| `updatedAt` | Date | Auto-updated on modification |

## 🔗 API Endpoints

### Health Check

```http
GET /health
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-03-13T10:30:00.000Z"
}
```

### API Overview

```http
GET /
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Bulk User Management System API",
  "version": "1.0.0",
  "endpoints": { ... }
}
```

### Bulk Create Users ⭐

```http
POST /api/users/bulk-create
Content-Type: application/json

[
  {
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "walletBalance": 100.50,
    "isBlocked": false,
    "kycStatus": "Approved",
    "deviceInfo": {
      "ipAddress": "192.168.1.1",
      "deviceType": "Mobile",
      "os": "Android"
    }
  }
]
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Successfully created 1000 users",
  "count": 1000,
  "insertedIds": ["61234567890abcd...", ...]
}
```

**Partial Failure Response (207 Multi-Status):**
```json
{
  "success": false,
  "message": "Partial failure: Some users created, others failed",
  "successCount": 900,
  "failureCount": 100,
  "errors": [
    {
      "index": 50,
      "code": 11000,
      "message": "E11000 duplicate key error"
    }
  ]
}
```

### Bulk Update Users ⭐

```http
PUT /api/users/bulk-update
Content-Type: application/json

[
  {
    "id": "507f1f77bcf86cd799439011",
    "data": {
      "walletBalance": 150.00,
      "kycStatus": "Approved"
    }
  },
  {
    "id": "507f1f77bcf86cd799439012",
    "data": {
      "isBlocked": true
    }
  }
]
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Bulk update completed",
  "matched": 2,
  "modified": 2,
  "upserted": 0
}
```

### Get All Users (with Pagination)

```http
GET /api/users?page=1&limit=100
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 5000,
    "page": 1,
    "limit": 100,
    "pages": 50
  }
}
```

### Get User by ID

```http
GET /api/users/:id
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": { ... }
}
```

### View Database Indexes

```http
GET /api/users/db/indexes
```

**Response (200 OK):**
```json
{
  "success": true,
  "indexes": {
    "_id_": { "v": 2 },
    "email_1": { "v": 2, "unique": true },
    "phone_1": { "v": 2, "unique": true },
    ...
  }
}
```

### View Database Statistics

```http
GET /api/users/db/stats
```

**Response (200 OK):**
```json
{
  "success": true,
  "totalUsers": 5000,
  "stats": {
    "size": 2048000,
    "avgObjSize": 409.6,
    "storageSize": 2597888
  }
}
```

## 🎨 Web Dashboard

The system includes a modern, responsive web-based dashboard for managing user data without using API clients.

### 🌐 Dashboard URL

```
http://localhost:5000
```

### Dashboard Features

**User Interface:**
- ✅ Display all users in a sortable, filterable table
- ✅ Create new users with form validation
- ✅ Edit existing user details
- ✅ Delete users with confirmation
- ✅ View detailed user information
- ✅ Real-time search (by name, email, phone)
- ✅ Multi-criteria filtering (KYC status, blocked status)
- ✅ Column sorting (click headers to sort ascending/descending)
- ✅ Pagination controls (10/25/50/100 items per page)

**Analytics & Statistics:**
- ✅ Total users count
- ✅ Active users (non-blocked)
- ✅ Blocked users
- ✅ KYC approved users
- ✅ Server status indicator

**Bulk Operations:**
- ✅ Multi-select users with checkboxes
- ✅ Bulk update KYC status
- ✅ Bulk delete multiple users
- ✅ Bulk block/unblock users
- ✅ Select all / deselect all controls

**Design & UX:**
- ✅ Modern, clean interface with professional styling
- ✅ Responsive design (desktop, tablet, mobile)
- ✅ Color-coded status badges
- ✅ Real-time notifications (toast messages)
- ✅ Smooth animations and transitions
- ✅ Intuitive navigation and controls

### Dashboard Files

Located in `public/` directory:
- **index.html** - Main dashboard interface
- **css/style.css** - Complete styling (900+ lines, responsive)
- **js/api.js** - API communication layer
- **js/dashboard.js** - Dashboard logic and event handlers

**See [DASHBOARD_GUIDE.md](DASHBOARD_GUIDE.md) for detailed dashboard documentation.**

**See [UI_IMPLEMENTATION.md](UI_IMPLEMENTATION.md) for technical implementation details.**

## 📊 Database Indexes

The system creates the following indexes for optimal performance:

| Index | Type | Purpose |
|-------|------|---------|
| `email: 1` | Unique | Enforce unique emails, fast email lookups |
| `phone: 1` | Unique | Enforce unique phones, fast phone lookups |
| `createdAt: -1` | Default | Sort users by creation date |
| `isBlocked: 1` | Default | Filter blocked users |
| `kycStatus: 1` | Default | Filter by KYC status |
| `createdAt: -1, isBlocked: 1, kycStatus: 1` | Compound | Optimized for complex queries |

## 💾 Database Export

### Export to JSON

```bash
npm run export-json
```

Creates `db_backup/users.json` with all user records in JSON format.

### Export to BSON (MongoDB Dump)

```bash
npm run export-bson
```

Creates `db_backup/` directory with BSON format files.

**Note:** Requires MongoDB Database Tools installed. Download from: https://www.mongodb.com/try/download/database-tools

## 🧪 Testing with Postman

### 1. Import Collection

1. Open Postman
2. Click **Import** → **File**
3. Select `postman/Bulk_User_Management_System.json`
4. Choose workspace and click **Import**

### 2. Run Sample Requests

- **Health Check**: Verify server is running
- **Bulk Create Users**: Test creating multiple users
- **Bulk Update Users**: Update user records in batch
- **Get All Users**: Retrieve paginated user list
- **View Indexes**: Confirm database optimization

### 3. Generate Test Data

Replace request bodies with bulk data:

```javascript
// Generate 1000 test users
const users = Array.from({ length: 1000 }, (_, i) => ({
  fullName: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  phone: `${1000000000 + i}`,
  walletBalance: Math.random() * 5000,
  isBlocked: Math.random() > 0.9,
  kycStatus: ['Pending', 'Approved', 'Rejected'][Math.floor(Math.random() * 3)],
  deviceInfo: {
    ipAddress: `192.168.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`,
    deviceType: Math.random() > 0.5 ? 'Mobile' : 'Desktop',
    os: ['Android', 'iOS', 'Windows', 'macOS'][Math.floor(Math.random() * 4)]
  }
}));
```

## 📈 Performance Optimization Tips

### For Bulk Create (5,000+ users):

```javascript
// ✅ DO: Use insertMany() with ordered: false
await User.insertMany(users, { ordered: false });

// ❌ DON'T: Individual saves in a loop
for (let user of users) {
  await user.save(); // SLOW and memory-intensive
}
```

### For Bulk Update (Multiple records):

```javascript
// ✅ DO: Use bulkWrite()
const operations = users.map(user => ({
  updateOne: {
    filter: { _id: user.id },
    update: { $set: user.data }
  }
}));
await User.collection.bulkWrite(operations);

// ❌ DON'T: Update inside loops
for (let user of users) {
  await User.findByIdAndUpdate(user.id, user.data); // SLOW
}
```

### Indexing Strategy:

1. **Unique constraints**: Email and phone are automatically indexed
2. **Query optimization**: Compound index on `createdAt`, `isBlocked`, `kycStatus`
3. **Sorting**: Descending index on `createdAt` for recent-first queries

## 🔒 Error Handling

The API gracefully handles:

- ✅ Duplicate value errors (HTTP 409)
- ✅ Validation errors (HTTP 400)
- ✅ Partial failures in bulk operations (HTTP 207)
- ✅ Missing required fields
- ✅ Invalid data types
- ✅ Malformed requests

## 🛠️ Available Scripts

```bash
npm start          # Start server (production mode)
npm run dev        # Start server with auto-reload (development)
npm run init-db    # Initialize database and create indexes
npm run export-json # Export users to JSON format
npm run export-bson # Export users to BSON format (requires mongodump)
```

## 📝 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `MONGODB_URI` | `mongodb://localhost:27017/bulk-user-management` | MongoDB connection string |
| `PORT` | `5000` | Server port |
| `NODE_ENV` | `development` | Environment type |

## 🔍 Troubleshooting

### MongoDB Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:** Ensure MongoDB is running:
```bash
mongod  # or use Docker
```

### Duplicate Key Error on Bulk Create

```
E11000 duplicate key error
```

**Solution:** Clear collection before bulk insert:
```bash
npm run init-db
```

### Export to BSON Fails

```
mongodump: command not found
```

**Solution:** Install MongoDB Database Tools:
- Download: https://www.mongodb.com/try/download/database-tools
- Add to PATH or use full path to mongodump

## 📚 Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [Postman Documentation](https://learning.postman.com/)

## ✅ Assignment Compliance Checklist

- ✅ Scalable backend system design
- ✅ Support for 5,000+ users per bulk request
- ✅ Efficient bulk update operations
- ✅ Schema validation and unique constraints
- ✅ Database export in BSON and JSON
- ✅ Postman collection for API verification
- ✅ Database indexing for performance
- ✅ Graceful error and partial failure handling
- ✅ Auto-update of `updatedAt` field
- ✅ Proper HTTP status codes
- ✅ No individual `save()` in loops (using `insertMany()` and `bulkWrite()`)

## 📄 License

ISC

---

**Last Updated:** March 13, 2024
