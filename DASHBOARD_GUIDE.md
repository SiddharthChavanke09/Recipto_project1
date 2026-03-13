# Dashboard UI Guide

## 🎨 Dashboard Features

The Bulk User Management System now includes a comprehensive web-based dashboard for managing user data with a modern, responsive interface.

### Access the Dashboard

Once the server is running, visit:

```
http://localhost:5000
```

## 📊 Dashboard Components

### 1. **Header Section**
- **Title**: "Bulk User Management System"
- **Add New User Button**: Create individual users
- **Bulk Operations Toggle**: Enable/disable bulk operation mode
- **Server Status Indicator**: Shows connection status (Online/Offline)

### 2. **Statistics Panel**
Real-time statistics showing:
- **Total Users**: Total count of all users
- **Active Users**: Non-blocked users
- **Blocked Users**: Users with isBlocked = true
- **KYC Approved**: Users with kycStatus = 'Approved'

These update automatically when data changes.

### 3. **Search & Filter Section**
- **Search Box**: Search by name, email, or phone number (real-time)
- **KYC Status Filter**: Filter by Pending/Approved/Rejected
- **Block Filter**: View all users, active only, or blocked only
- **Items Per Page**: Choose 10, 25, 50, or 100 users per page

### 4. **Users Table**
Displays all users with the following columns:
- ✓ Checkbox (for bulk selection)
- Full Name (sortable)
- Email (sortable)
- Phone (sortable)
- Wallet Balance
- KYC Status (sortable) - with color-coded badges
- Blocked Status - with indicator
- Device Info - Shows device type, OS, and IP address
- Created Date (sortable)
- Actions - View, Edit, Delete buttons

**Table Features:**
- Click column headers to sort ascending/descending
- Hover over rows for better visibility
- Color-coded status badges
- Device information display

### 5. **Pagination Controls**
- Previous/Next navigation buttons
- Current page and total pages display
- Auto-disable when at first/last page

### 6. **Bulk Operations Panel**
*(Visible when bulk mode is enabled)*

Available operations:
- ✏️ **Update Selected**: Batch update KYC status
- 🗑️ **Delete Selected**: Delete multiple users
- 🚫 **Block Selected**: Block multiple users at once
- ✓ **Unblock Selected**: Unblock multiple users
- Selection counter showing how many users are selected

## 🔧 User Management Operations

### Creating a User
1. Click **"➕ Add New User"** button
2. Fill in the form:
   - **Full Name** * (Required, min 3 characters)
   - **Email** * (Required, must be valid and unique)
   - **Phone** * (Required, must be unique, 10-15 digits)
   - **Wallet Balance** (Optional, default 0)
   - **KYC Status** (Select: Pending/Approved/Rejected)
   - **Block User** (Checkbox to block immediately)
   - **Device Info** (Optional):
     - Device Type (Mobile/Desktop)
     - Operating System (Android/iOS/Windows/macOS)
     - IP Address
3. Click **"Save User"** to create

### Editing a User
1. Click the **✏️ Edit button** in the user's row
2. Form opens with current user data pre-filled
3. Make changes to any fields
4. Click **"Save User"** to apply changes
5. Updated timestamp is automatically set

### Viewing User Details
1. Click the **👁️ View button** in the user's row
2. A detailed view shows:
   - All user information
   - Device details
   - Created and updated timestamps

### Deleting a User
1. Click the **🗑️ Delete button** in the user's row
2. Confirm deletion in the popup
3. User is permanently removed from database

### Formatting and Rules
- Email is automatically lowercase
- Phone must be 10-15 digits only
- Wallet balance cannot be negative
- Full name is trimmed of whitespace

## 🔄 Bulk Operations

### Enable Bulk Mode
1. Click **"📦 Bulk Operations"** button in header
2. Bulk operations panel appears at the bottom of the table

### Select Users
- Click checkboxes in individual rows, or
- Click **"Select All"** checkbox to select all visible users

### Bulk Update KYC Status
1. Select users using checkboxes
2. Click **"✏️ Update Selected"**
3. Enter new KYC status (Pending/Approved/Rejected)
4. Updates are applied immediately

### Bulk Delete
1. Select users
2. Click **"🗑️ Delete Selected"**
3. Confirm deletion
4. All selected users are removed

### Bulk Block/Unblock
1. Select users
2. Click **"🚫 Block Selected"** to block or **"✓ Unblock Selected"** to unblock
3. Changes applied immediately

## 🔍 Search and Filtering

### Search Function
- Type in search box to find users by:
  - Full Name
  - Email
  - Phone Number
- Search is **real-time** as you type
- Clear button (✕) to reset search

### Apply Filters
- **KYC Filter**: One of Pending/Approved/Rejected
- **Block Filter**: All users, Active only, or Blocked only
- **Limit**: Adjust items per page
- Filters apply immediately

### Sorting
- Click any column header to sort:
  - **First click**: Sort ascending (↑)
  - **Second click**: Sort descending (↓)
- Sortable columns: Full Name, Email, Phone, KYC Status, Created At

## 🎨 Visual Indicators

### Status Badges
- **Pending** (amber/yellow): KYC status pending
- **Approved** (green): KYC status approved
- **Rejected** (red): KYC status rejected
- **Active** (green): User is not blocked
- **Blocked** (red): User account is blocked

### Server Status
- 🟢 Green dot: Server is online
- 🔴 Red dot: Server is offline

### Device Information Icon
- 📱 Mobile/Desktop indicator
- 🖥️ Operating System
- 🌐 IP Address

## 📱 Responsive Design

The dashboard is fully responsive and works on:
- Desktop (1400px+)
- Tablet (768px+)
- Mobile (< 768px)

Features on mobile:
- Condensed layout
- Horizontal scroll table
- Touch-friendly buttons
- Stacked form fields

## 🎯 Keyboard Shortcuts

- **Escape**: Close any open modal
- **Tab**: Navigate through form fields
- **Enter**: Submit forms in modals

## 💾 Data Persistence

- All changes are saved to MongoDB
- Every operation triggers an `updatedAt` timestamp update
- No local caching - always shows fresh data from server
- Pagination resets after modifications

## ⚠️ Limitations and Notes

1. **Delete Operations**: 
   - Deletion is permanent
   - No undo available
   - Always confirm before deleting

2. **Unique Fields**:
   - Email and Phone must be unique
   - Attempting duplicate values shows error

3. **Bulk Operations**:
   - Operates on selected users only
   - Selection clears after operation
   - Maximum 10,000 users per bulk operation

4. **Search Performance**:
   - Search works on currently loaded page data
   - For large datasets, use filters for better performance

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| "Server is not responding" | Check if MongoDB is running and server is started |
| Form fields won't save | Check for validation errors (shown in red below field) |
| Delete button doesn't work | Ensure user hasn't been deleted already |
| Search not finding users | Check spelling, or clear filters and try again |
| Pagination missing | Reduce users per page or check total count |

## 🔐 Data Validation

The dashboard enforces all backend validations:
- ✓ Email format validation
- ✓ Phone number length (10-15 digits)
- ✓ Full name minimum length (3 chars)
- ✓ Unique email enforcement
- ✓ Unique phone enforcement
- ✓ Wallet balance non-negative

## 📈 Performance Tips

1. **Use Pagination**: View 25-50 users at a time for better performance
2. **Filter First**: Use filters before searching for faster results
3. **Avoid Large Bulk Operations**: Split very large bulk operations (5000+) into smaller batches
4. **Clear Filters**: Remove filters after use for faster page loads

## 🎨 UI Customization

The dashboard uses CSS variables for easy theming. Edit `public/css/style.css` to customize:
- Colors
- Spacing
- Font sizes
- Shadows
- Animations

---

**Dashboard Version**: 1.0.0
**Last Updated**: March 13, 2026
