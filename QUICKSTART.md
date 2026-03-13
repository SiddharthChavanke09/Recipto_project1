# Quick Start Guide

## 📋 Prerequisites

1. **Node.js** installed (v14+)
2. **MongoDB** running locally or access to MongoDB Atlas
3. **npm** or **yarn**

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Start MongoDB

**Option A - Local MongoDB:**
```bash
mongod
```

**Option B - Docker:**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Option C - MongoDB Atlas (Cloud):**
Update `.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/bulk-user-management
```

### Step 3: Initialize Database

```bash
npm run init-db
```

This creates all necessary indexes and confirms setup.

### Step 4: Start Server

```bash
npm run dev
```

You should see:
```
Server running on port 5000
Environment: development
Connected to MongoDB: localhost
```

## ✅ Verify Installation

```bash
# In another terminal
curl http://localhost:5000/health
```

Response should be:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-03-13T10:30:00.000Z"
}
```

## 🌐 Access the Dashboard

Open your browser and go to:

```
http://localhost:5000
```

You'll see the user management dashboard with:
- List of all users (or empty if no users created yet)
- Search and filter controls
- Add/Edit/Delete buttons
- Real-time statistics
- Bulk operations panel

**First time using the dashboard?** Create some test data first:
```bash
node scripts/generateSampleData.js 50
```

Then refresh your browser to see the users!

## 🧪 Test the API

### Option 1: Using the Dashboard (Easiest)

1. Open `http://localhost:5000` in your browser
2. Click "Add New User" to create a user
3. Fill in the form and submit
4. See the user appear in the table
5. Use search, filters, edit, and delete as needed

### Option 2: Using cURL

### Option 2: Using cURL

**Bulk Create Users:**
```bash
curl -X POST http://localhost:5000/api/users/bulk-create \
  -H "Content-Type: application/json" \
  -d '[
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
  ]'
```

**Get All Users:**
```bash
curl http://localhost:5000/api/users?page=1&limit=10
```

### Option 3: Using Postman

1. Open Postman
2. Import: `postman/Bulk_User_Management_System.json`
3. Run requests from the collection

## 📊 Generate Test Data

Create 5,000 sample users:

```bash
node scripts/generateSampleData.js 5000
```

## 📤 Export Database

**JSON Format:**
```bash
npm run export-json
# Output: db_backup/users.json
```

**BSON Format:**
```bash
npm run export-bson
# Output: db_backup/ (requires mongodump)
```

## 🔍 Check Database Status

```bash
# View all indexes
curl http://localhost:5000/api/users/db/indexes

# View statistics
curl http://localhost:5000/api/users/db/stats
```

## 📝 Common Tasks

### Create 1000 Users Quickly

```bash
node scripts/generateSampleData.js 1000
```

### Clear All Data

```bash
npm run init-db
```

### View Database in MongoDB

```bash
mongosh
use bulk-user-management
db.users.find().limit(5)
db.users.getIndexes()
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| MongoDB connection error | Run `mongod` or Docker container |
| Port 5000 already in use | Change `PORT` in `.env` |
| Duplicate key error | Run `npm run init-db` to reset |
| Postman import fails | Ensure JSON is valid format |

## 📚 Next Steps

- Read [README.md](README.md) for full API documentation
- Check [Postman Collection](postman/Bulk_User_Management_System.json)
- Review [User Schema](models/User.js) for validation rules
- Explore [Route Handlers](routes/userRoutes.js)

## 📞 API Endpoints Reference

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/users/bulk-create` | Create 1-10,000 users |
| PUT | `/api/users/bulk-update` | Update multiple users |
| GET | `/api/users` | List all users (paginated) |
| GET | `/api/users/:id` | Get specific user |
| GET | `/api/users/db/indexes` | View database indexes |
| GET | `/api/users/db/stats` | View database statistics |

---

**Ready to go!** Your bulk user management system is now set up and ready to use. 🎉
