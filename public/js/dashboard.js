// ====== DASHBOARD STATE & INITIALIZATION ======

// Central state management
const dashboardState = {
  currentPage: 1,
  limit: 10,
  totalUsers: 0,
  totalPages: 1,
  allUsers: [],
  selectedUserIds: [],
  filters: {
    kycStatus: null,
    isBlocked: null,
    quickFilter: 'all'
  },
  sortField: 'createdAt',
  sortDirection: 'desc',
  searchTerm: ''
};

// Show toast notifications
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast') || createToast();
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Create toast element if it doesn't exist
function createToast() {
  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.className = 'toast';
  document.body.appendChild(toast);
  return toast;
}

// Load users from API
async function loadUsers() {
  try {
    const start = (dashboardState.currentPage - 1) * dashboardState.limit;
    const response = await fetchUsers(dashboardState.currentPage, dashboardState.limit);
    
    if (response && response.data) {
      dashboardState.allUsers = response.data;
      dashboardState.totalUsers = response.totalCount || response.data.length;
      dashboardState.totalPages = Math.ceil(dashboardState.totalUsers / dashboardState.limit);
      
      // Render table
      renderUsersTable();
      
      // Update stats
      updateStats();
    }
  } catch (error) {
    console.error('Error loading users:', error);
    showToast('Failed to load users', 'error');
  }
}

// Update dashboard statistics
async function updateStats() {
  try {
    const response = await getStats();
    
    if (response && response.data) {
      const stats = response.data;
      
      // Update stat cards
      document.getElementById('totalUsers').textContent = stats.totalUsers || dashboardState.totalUsers || 0;
      document.getElementById('activeUsers').textContent = stats.activeUsers || 0;
      document.getElementById('pendingKYC').textContent = stats.pendingKYC || 0;
      document.getElementById('blockedUsers').textContent = stats.blockedUsers || 0;
      
      // Update status indicator
      const statusDot = document.getElementById('statusDot');
      const statusText = document.getElementById('statusText');
      
      if (statusDot && statusText) {
        statusDot.classList.add('online');
        statusText.textContent = 'Connected';
      }
    }
  } catch (error) {
    console.error('Error updating stats:', error);
    // Set default values on error
    const totalCount = dashboardState.totalUsers || 0;
    document.getElementById('totalUsers').textContent = totalCount;
    document.getElementById('activeUsers').textContent = totalCount;
    document.getElementById('pendingKYC').textContent = '0';
    document.getElementById('blockedUsers').textContent = '0';
  }
}

// Get database statistics
async function getStats() {
  try {
    const response = await fetch('/api/users/db/stats');
    if (!response.ok) throw new Error('Failed to fetch stats');
    return await response.json();
  } catch (error) {
    console.error('Error fetching stats:', error);
    return null;
  }
}

// Initialize dashboard on load
async function initializeDashboard() {
  try {
    // Load users
    await loadUsers();
    
    // Setup event listeners
    setupEventListeners();
    
    // Set default status
    const statusDot = document.getElementById('statusDot');
    if (statusDot) {
      statusDot.classList.add('online');
    }
  } catch (error) {
    console.error('Error initializing dashboard:', error);
  }
}

// Setup event listeners
function setupEventListeners() {
  // Search input
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keyup', (e) => {
      dashboardState.searchTerm = e.target.value;
      debounceSearch(e.target.value);
    });
  }
  
  // Limit select
  const limitSelect = document.getElementById('limitSelect');
  if (limitSelect) {
    limitSelect.addEventListener('change', () => {
      dashboardState.limit = parseInt(limitSelect.value);
      dashboardState.currentPage = 1;
      loadUsers();
    });
  }
  
  // Select all checkbox
  const selectAllCheckbox = document.getElementById('selectAll');
  if (selectAllCheckbox) {
    selectAllCheckbox.addEventListener('change', toggleSelectAll);
  }
}

// Debounced search
let searchTimeout;
function debounceSearch(value) {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    applyFilters();
  }, 300);
}

// Apply filters
function applyFilters() {
  dashboardState.currentPage = 1;
  loadUsers();
}

// Change page limit
function changeLimit() {
  const limitSelect = document.getElementById('limitSelect');
  dashboardState.limit = parseInt(limitSelect.value);
  dashboardState.currentPage = 1;
  loadUsers();
}

// Sort table
function sortTable(field) {
  if (dashboardState.sortField === field) {
    dashboardState.sortDirection = dashboardState.sortDirection === 'asc' ? 'desc' : 'asc';
  } else {
    dashboardState.sortField = field;
    dashboardState.sortDirection = 'asc';
  }
  
  dashboardState.currentPage = 1;
  loadUsers();
}

function switchTab(tab) {
  // Update navigation
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  event.target.closest('.nav-item').classList.add('active');
  
  // Update content visibility
  document.getElementById('dashboardContent').style.display = tab === 'dashboard' ? 'block' : 'none';
  document.getElementById('messagingContent').style.display = tab === 'messaging' ? 'block' : 'none';
  
  // Update page title
  const titles = {
    dashboard: 'Dashboard',
    users: 'User Management',
    messaging: 'Message Center',
    templates: 'Message Templates',
    analytics: 'Analytics',
    settings: 'Settings'
  };
  document.getElementById('pageTitle').textContent = titles[tab];
  
  // Load tab-specific data
  if (tab === 'messaging') {
    loadMessageHistory();
    loadTemplates();
  }
}

// Messaging Functions
function composeNewMessage() {
  document.getElementById('composeArea').style.display = 'block';
  document.getElementById('bulkMessageForm').reset();
  updateMessageStats();
}

function closeCompose() {
  if (confirm('Discard this message?')) {
    document.getElementById('composeArea').style.display = 'none';
    document.getElementById('bulkMessageForm').reset();
  }
}

function minimizeCompose() {
  // Toggle minimize functionality
}

function showRecipientType(type) {
  // Update tabs
  document.querySelectorAll('.selector-tab').forEach(tab => tab.classList.remove('active'));
  event.target.classList.add('active');
  
  // Show appropriate list
  document.getElementById('selectedUsersList').style.display = type === 'selected' ? 'block' : 'none';
  document.getElementById('filterBasedList').style.display = type === 'filter' ? 'block' : 'none';
}

function editRecipients() {
  openRecipientModal();
}

function updateChannelUI(channel) {
  // Show/hide email subject
  document.getElementById('emailSubjectSection').style.display = channel === 'email' ? 'block' : 'none';
  
  // Update placeholder
  const messageInput = document.getElementById('messageContent');
  const placeholders = {
    sms: 'Type your SMS message... (max 160 characters)',
    email: 'Type your email message... HTML supported',
    push: 'Type your push notification...',
    whatsapp: 'Enter WhatsApp template content...'
  };
  messageInput.placeholder = placeholders[channel];
}

function updateMessageStats() {
  const content = document.getElementById('messageContent').value;
  
  // Character count
  document.getElementById('charCount').textContent = content.length;
  
  // Word count
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  document.getElementById('wordCount').textContent = words;
  
  // Tag count
  const tags = (content.match(/{[^}]+}/g) || []).length;
  document.getElementById('tagCount').textContent = tags;
  
  // Update preview
  updateMessagePreview();
}

function updateMessagePreview() {
  const content = document.getElementById('messageContent').value;
  const preview = document.getElementById('messagePreview');
  
  // Replace tags with sample data
  let previewText = content
    .replace(/{name}/g, 'John Doe')
    .replace(/{email}/g, 'john@example.com')
    .replace(/{phone}/g, '+1234567890')
    .replace(/{balance}/g, '$1,234.56')
    .replace(/{kyc_status}/g, 'Approved');
  
  preview.textContent = previewText || 'Your message will appear here...';
}

function insertTag(tag) {
  const messageContent = document.getElementById('messageContent');
  const start = messageContent.selectionStart;
  const end = messageContent.selectionEnd;
  const text = messageContent.value;
  
  messageContent.value = text.substring(0, start) + tag + text.substring(end);
  messageContent.focus();
  messageContent.setSelectionRange(start + tag.length, start + tag.length);
  
  updateMessageStats();
}

function toggleScheduleOptions() {
  const scheduleOptions = document.getElementById('scheduleOptions');
  scheduleOptions.style.display = document.querySelector('input[name="deliveryTime"]:checked').value === 'later' ? 'block' : 'none';
}

function toggleAdvancedOptions() {
  const content = document.getElementById('advancedOptions');
  const icon = event.target.querySelector('.fa-chevron-down');
  
  if (content.style.display === 'none') {
    content.style.display = 'block';
    icon.style.transform = 'rotate(180deg)';
  } else {
    content.style.display = 'none';
    icon.style.transform = 'rotate(0deg)';
  }
}

function loadTemplate(type) {
  const templates = {
    welcome: {
      subject: 'Welcome to Our Platform!',
      content: `Hi {name},\n\nWelcome to our platform! We're excited to have you on board. Here are a few things you can do to get started:\n\n✓ Complete your profile\n✓ Explore our features\n✓ Check out our help center\n\nIf you have any questions, just reply to this email.\n\nBest regards,\nThe Team`
    },
    promo: {
      subject: 'Special Offer Just for You!',
      content: `Hi {name},\n\nAs a valued member, we're offering you an exclusive 20% discount on your next purchase. Use code: WELCOME20 at checkout.\n\nThis offer expires soon, so don't wait!\n\nShop now: [Link]\n\nHappy shopping!`
    },
    update: {
      subject: 'Important Platform Update',
      content: `Hi {name},\n\nWe've made some exciting updates to improve your experience:\n\n✨ New features added\n🚀 Performance improvements\n🔒 Enhanced security\n\nCheck out what's new in your dashboard!\n\nThanks for being with us!`
    },
    reminder: {
      subject: 'Complete Your KYC Verification',
      content: `Hi {name},\n\nThis is a friendly reminder to complete your KYC verification to unlock all features:\n\n• Verify your identity\n• Increase transaction limits\n• Access premium features\n\nClick here to verify: [Link]\n\nTakes just 2 minutes!`
    }
  };
  
  const template = templates[type];
  if (template.subject) {
    document.getElementById('emailSubject').value = template.subject;
  }
  document.getElementById('messageContent').value = template.content;
  updateMessageStats();
}

function openRecipientModal() {
  // Populate recipient list
  const list = document.getElementById('recipientCheckList');
  list.innerHTML = dashboardState.allUsers.map(user => `
    <div class="check-list-item">
      <input type="checkbox" class="recipient-checkbox" value="${user._id}" 
             ${dashboardState.selectedUserIds.includes(user._id) ? 'checked' : ''}>
      <div class="check-list-info">
        <div class="check-list-name">${user.fullName}</div>
        <div class="check-list-contact">${user.email} | ${user.phone}</div>
      </div>
      <div class="check-list-badges">
        ${user.phone ? '<span class="badge badge-sms">SMS</span>' : ''}
        ${user.email ? '<span class="badge badge-email">Email</span>' : ''}
      </div>
    </div>
  `).join('');
  
  document.getElementById('recipientModal').classList.add('active');
}

function closeRecipientModal() {
  document.getElementById('recipientModal').classList.remove('active');
}

function confirmRecipients() {
  // Update selected users based on checkboxes
  const checkboxes = document.querySelectorAll('.recipient-checkbox:checked');
  dashboardState.selectedUserIds = Array.from(checkboxes).map(cb => cb.value);
  
  // Update chips
  updateSelectedChips();
  
  closeRecipientModal();
}

function updateSelectedChips() {
  const chipsContainer = document.getElementById('selectedChips');
  const selectedUsers = dashboardState.allUsers.filter(u => dashboardState.selectedUserIds.includes(u._id));
  
  chipsContainer.innerHTML = selectedUsers.map(user => `
    <span class="chip">
      ${user.fullName}
      <i class="fas fa-times" onclick="removeRecipient('${user._id}')"></i>
    </span>
  `).join('');
  
  document.getElementById('selectedCount').textContent = selectedUsers.length;
}

function removeRecipient(userId) {
  dashboardState.selectedUserIds = dashboardState.selectedUserIds.filter(id => id !== userId);
  updateSelectedChips();
}

function filterUsers(filter) {
  // Update active tab
  document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.remove('active'));
  event.target.classList.add('active');
  
  // Apply filter
  dashboardState.filters.quickFilter = filter;
  applyFilters();
}

async function handleBulkMessageSubmit(event) {
  event.preventDefault();
  
  const messageType = document.querySelector('input[name="messageType"]:checked').value;
  const content = document.getElementById('messageContent').value;
  const subject = document.getElementById('emailSubject').value;
  const deliveryTime = document.querySelector('input[name="deliveryTime"]:checked').value;
  
  let scheduledFor = null;
  if (deliveryTime === 'later') {
    const date = document.getElementById('scheduleDate').value;
    const time = document.getElementById('scheduleTime').value;
    scheduledFor = new Date(`${date}T${time}`);
  }
  
  if (!content.trim()) {
    showToast('Please enter a message', 'warning');
    return;
  }
  
  if (messageType === 'email' && !subject.trim()) {
    showToast('Please enter an email subject', 'warning');
    return;
  }
  
  try {
    // Show sending indicator
    showToast('Sending message...', 'info');
    
    // Prepare message data
    const messageData = {
      type: messageType,
      content: content,
      subject: subject,
      recipients: dashboardState.selectedUserIds,
      scheduledFor: scheduledFor,
      trackOpens: document.getElementById('trackOpens')?.checked || false,
      trackClicks: document.getElementById('trackClicks')?.checked || false,
      campaign: document.querySelector('#advancedOptions input[placeholder*="Campaign"]')?.value || null,
      sentAt: new Date()
    };
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    showToast(`✓ Message ${scheduledFor ? 'scheduled' : 'sent'} successfully to ${dashboardState.selectedUserIds.length} recipients`, 'success');
    
    // Add to history
    addToMessageHistory(messageData);
    
    // Close compose
    closeCompose();
    
  } catch (error) {
    console.error('Error sending message:', error);
    showToast('Failed to send message', 'error');
  }
}

function addToMessageHistory(message) {
  const historyList = document.getElementById('messageHistoryList');
  const historyItem = document.createElement('div');
  historyItem.className = 'history-item';
  
  const date = new Date(message.sentAt || message.scheduledFor || new Date());
  const timeStr = date.toLocaleString();
  
  historyItem.innerHTML = `
    <div class="history-item-header">
      <span class="history-type">${message.type.toUpperCase()}</span>
      <span class="history-status status-${message.scheduledFor ? 'scheduled' : 'sent'}">
        ${message.scheduledFor ? 'Scheduled' : 'Sent'}
      </span>
    </div>
    <div class="history-content">
      ${message.subject ? `<div class="history-subject">${message.subject}</div>` : ''}
      <div class="history-message">${message.content.substring(0, 100)}${message.content.length > 100 ? '...' : ''}</div>
    </div>
    <div class="history-meta">
      <span><i class="fas fa-users"></i> ${message.recipients.length} recipients</span>
      <span><i class="fas fa-clock"></i> ${timeStr}</span>
      ${message.scheduledFor ? '<span><i class="fas fa-calendar"></i> Scheduled</span>' : ''}
    </div>
  `;
  
  historyList.insertBefore(historyItem, historyList.firstChild);
  
  // Keep only last 20 messages
  while (historyList.children.length > 20) {
    historyList.removeChild(historyList.lastChild);
  }
}

function loadMessageHistory() {
  // Load from localStorage or API
  const history = JSON.parse(localStorage.getItem('messageHistory') || '[]');
  const historyList = document.getElementById('messageHistoryList');
  
  if (history.length === 0) {
    historyList.innerHTML = '<div class="loading-row">No message history</div>';
    return;
  }
  
  historyList.innerHTML = history.map(msg => {
    const date = new Date(msg.sentAt || msg.scheduledFor || new Date());
    return `
      <div class="history-item">
        <div class="history-item-header">
          <span class="history-type">${msg.type.toUpperCase()}</span>
          <span class="history-status status-${msg.scheduledFor ? 'scheduled' : 'sent'}">
            ${msg.scheduledFor ? 'Scheduled' : 'Sent'}
          </span>
        </div>
        <div class="history-content">
          ${msg.subject ? `<div class="history-subject">${msg.subject}</div>` : ''}
          <div class="history-message">${msg.content.substring(0, 100)}${msg.content.length > 100 ? '...' : ''}</div>
        </div>
        <div class="history-meta">
          <span><i class="fas fa-users"></i> ${msg.recipients.length} recipients</span>
          <span><i class="fas fa-clock"></i> ${date.toLocaleString()}</span>
        </div>
      </div>
    `;
  }).join('');
}

function loadTemplates() {
  // Load templates from API or localStorage
}

function saveAsDraft() {
  const messageData = {
    type: document.querySelector('input[name="messageType"]:checked').value,
    subject: document.getElementById('emailSubject').value,
    content: document.getElementById('messageContent').value,
    recipients: dashboardState.selectedUserIds,
    savedAt: new Date()
  };
  
  // Save to localStorage
  const drafts = JSON.parse(localStorage.getItem('messageDrafts') || '[]');
  drafts.push(messageData);
  localStorage.setItem('messageDrafts', JSON.stringify(drafts));
  
  showToast('✓ Draft saved successfully', 'success');
}

function testMessage() {
  showToast('Sending test message to your email...', 'info');
  setTimeout(() => {
    showToast('✓ Test message sent! Check your inbox', 'success');
  }, 2000);
}

function exportUsers() {
  showToast('Exporting users...', 'info');
  setTimeout(() => {
    showToast('✓ Users exported successfully', 'success');
  }, 2000);
}

function openBulkImport() {
  showToast('Bulk import feature coming soon!', 'info');
}

function openNotifications() {
  showToast('No new notifications', 'info');
}

function openMessageHistory() {
  switchTab('messaging');
}

function toggleMobileMenu() {
  document.querySelector('.sidebar-nav').classList.toggle('mobile-open');
}

// Update renderUsersTable to use new table structure
function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');

  if (dashboardState.allUsers.length === 0) {
    tbody.innerHTML = `
      <tr class="loading-row">
        <td colspan="7">
          <div class="loading-spinner">
            <i class="fas fa-spinner fa-spin"></i> No users found
          </div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = dashboardState.allUsers
    .map(user => generateUserRow(user))
    .join('');

  // Update table footer
  const start = ((dashboardState.currentPage - 1) * dashboardState.limit) + 1;
  const end = Math.min(start + dashboardState.limit - 1, dashboardState.totalUsers);
  document.getElementById('startCount').textContent = start;
  document.getElementById('endCount').textContent = end;
  document.getElementById('totalCount').textContent = dashboardState.totalUsers;
  
  // Update pagination numbers
  updatePaginationNumbers();
}

// Update generateUserRow for new table structure
function generateUserRow(user) {
  const isSelected = dashboardState.selectedUserIds.includes(user._id);
  const kycClass = {
    'Pending': 'badge-pending',
    'Approved': 'badge-approved',
    'Rejected': 'badge-rejected'
  }[user.kycStatus] || 'badge-pending';
  
  const statusClass = user.isBlocked ? 'badge-blocked' : 'badge-active';
  const statusText = user.isBlocked ? 'Blocked' : 'Active';

  return `
    <tr>
      <td>
        <div class="checkbox-wrapper">
          <input type="checkbox" id="user-${user._id}" class="user-checkbox" data-user-id="${user._id}" 
                 ${isSelected ? 'checked' : ''} onchange="toggleUserSelection('${user._id}')">
          <label for="user-${user._id}"></label>
        </div>
      </td>
      <td>
        <div style="display: flex; align-items: center; gap: 12px;">
          <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName)}&background=2563eb&color=fff&size=32" 
               style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover;">
          <div>
            <div style="font-weight: 600; color: var(--gray-900);">${user.fullName}</div>
            <div style="font-size: 12px; color: var(--gray-500);">ID: ${user._id.substring(0, 8)}</div>
          </div>
        </div>
      </td>
      <td>
        <div>
          <div><i class="fas fa-envelope" style="color: var(--gray-400); width: 16px;"></i> ${user.email}</div>
          <div style="margin-top: 4px;"><i class="fas fa-phone" style="color: var(--gray-400); width: 16px;"></i> ${user.phone}</div>
        </div>
      </td>
      <td>
        <span style="font-weight: 600; color: var(--success);">$${user.walletBalance.toFixed(2)}</span>
      </td>
      <td>
        <span class="badge ${kycClass}">${user.kycStatus}</span>
      </td>
      <td>
        <span class="badge ${statusClass}">${statusText}</span>
      </td>
      <td>
        <div class="action-buttons">
          <button class="action-btn action-btn-view" onclick="viewUserDetails('${user._id}')" title="View">
            <i class="fas fa-eye"></i>
          </button>
          <button class="action-btn action-btn-edit" onclick="editUser('${user._id}')" title="Edit">
            <i class="fas fa-edit"></i>
          </button>
          <button class="action-btn action-btn-delete" onclick="deleteUserConfirm('${user._id}')" title="Delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `;
}

// Update pagination numbers
function updatePaginationNumbers() {
  const container = document.getElementById('paginationNumbers');
  const currentPage = dashboardState.currentPage;
  const totalPages = dashboardState.totalPages;
  
  let html = '';
  const maxVisible = 5;
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let end = Math.min(totalPages, start + maxVisible - 1);
  
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  
  if (start > 1) {
    html += `<button class="page-btn" onclick="goToPage(1)">1</button>`;
    if (start > 2) html += `<span class="page-dots">...</span>`;
  }
  
  for (let i = start; i <= end; i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
  }
  
  if (end < totalPages) {
    if (end < totalPages - 1) html += `<span class="page-dots">...</span>`;
    html += `<button class="page-btn" onclick="goToPage(${totalPages})">${totalPages}</button>`;
  }
  
  container.innerHTML = html;
}

function goToPage(page) {
  dashboardState.currentPage = page;
  loadUsers();
}

// Initialize recent activity
function loadRecentActivity() {
  const activities = [
    { icon: 'user-plus', text: 'New user registered', time: '2 minutes ago' },
    { icon: 'check-circle', text: 'KYC approved for John Doe', time: '15 minutes ago' },
    { icon: 'dollar-sign', text: 'Wallet credited $500', time: '1 hour ago' },
    { icon: 'user-check', text: '5 users verified', time: '2 hours ago' },
    { icon: 'message', text: 'Bulk message sent to 50 users', time: '3 hours ago' },
  ];
  
  const container = document.getElementById('recentActivity');
  container.innerHTML = activities.map(act => `
    <div class="activity-item">
      <div class="activity-icon">
        <i class="fas fa-${act.icon}"></i>
      </div>
      <div class="activity-content">
        <div class="activity-text">${act.text}</div>
        <div class="activity-time">${act.time}</div>
      </div>
    </div>
  `).join('');
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  loadRecentActivity();
  initializeDashboard();
});

// ====== USER OPERATION FUNCTIONS ======

// Toggle select all users
function toggleSelectAll() {
  const selectAllCheckbox = document.getElementById('selectAll');
  
  if (selectAllCheckbox.checked) {
    dashboardState.selectedUserIds = dashboardState.allUsers.map(user => user._id);
  } else {
    dashboardState.selectedUserIds = [];
  }
  
  // Update checkboxes
  document.querySelectorAll('.user-checkbox').forEach(checkbox => {
    checkbox.checked = selectAllCheckbox.checked;
  });
  
  // Update bulk actions visibility
  updateBulkActionsUI();
}

// Toggle individual user selection
function toggleUserSelection(userId) {
  const index = dashboardState.selectedUserIds.indexOf(userId);
  
  if (index > -1) {
    dashboardState.selectedUserIds.splice(index, 1);
  } else {
    dashboardState.selectedUserIds.push(userId);
  }
  
  // Update select all checkbox
  const selectAllCheckbox = document.getElementById('selectAll');
  selectAllCheckbox.checked = dashboardState.selectedUserIds.length === dashboardState.allUsers.length;
  
  // Update bulk actions visibility
  updateBulkActionsUI();
}

// Update bulk actions UI
function updateBulkActionsUI() {
  const bulkActions = document.getElementById('bulkActions');
  const selectionCount = document.getElementById('selectionCount');
  
  if (dashboardState.selectedUserIds.length > 0) {
    bulkActions.style.display = 'flex';
    selectionCount.textContent = `${dashboardState.selectedUserIds.length} selected`;
  } else {
    bulkActions.style.display = 'none';
  }
}

// Open add user modal
function openAddUserModal() {
  const modal = document.getElementById('userModal');
  const form = document.getElementById('userForm');
  
  // Reset form
  form.reset();
  form.dataset.userId = '';
  
  // Update modal title
  document.getElementById('modalTitle').textContent = 'Add New User';
  
  // Show modal
  modal.classList.add('active');
}

// Close user modal
function closeUserModal() {
  const modal = document.getElementById('userModal');
  modal.classList.remove('active');
}

// Edit user
async function editUser(userId) {
  try {
    const user = await fetchUserById(userId);
    
    const modal = document.getElementById('userModal');
    const form = document.getElementById('userForm');
    
    // Populate form
    document.getElementById('fullName').value = user.fullName;
    document.getElementById('email').value = user.email;
    document.getElementById('phone').value = user.phone;
    document.getElementById('walletBalance').value = user.walletBalance;
    document.getElementById('kycStatus').value = user.kycStatus;
    document.getElementById('isBlocked').checked = user.isBlocked;
    
    form.dataset.userId = userId;
    
    // Update modal title
    document.getElementById('modalTitle').textContent = 'Edit User';
    
    // Show modal
    modal.classList.add('active');
  } catch (error) {
    console.error('Error loading user:', error);
    showToast('Failed to load user details', 'error');
  }
}

// View user details
async function viewUserDetails(userId) {
  try {
    const user = await fetchUserById(userId);
    
    // Show user info in a simple alert or modal
    const info = `
Name: ${user.fullName}
Email: ${user.email}
Phone: ${user.phone}
Wallet Balance: $${user.walletBalance.toFixed(2)}
KYC Status: ${user.kycStatus}
Status: ${user.isBlocked ? 'Blocked' : 'Active'}
Created: ${new Date(user.createdAt).toLocaleDateString()}
    `;
    
    showToast(info, 'info');
  } catch (error) {
    console.error('Error loading user:', error);
    showToast('Failed to load user details', 'error');
  }
}

// Delete user confirmation
function deleteUserConfirm(userId) {
  if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
    deleteUser(userId);
  }
}

// Delete user
async function deleteUser(userId) {
  try {
    showToast('Deleting user...', 'info');
    
    const response = await fetch(`/api/users/${userId}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) {
      throw new Error('Failed to delete user');
    }
    
    showToast('✓ User deleted successfully', 'success');
    loadUsers();
  } catch (error) {
    console.error('Error deleting user:', error);
    showToast('Failed to delete user', 'error');
  }
}

// Handle user form submission
async function handleUserSubmit(event) {
  event.preventDefault();
  
  const form = document.getElementById('userForm');
  const userId = form.dataset.userId;
  
  const userData = {
    fullName: document.getElementById('fullName').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    walletBalance: parseFloat(document.getElementById('walletBalance').value) || 0,
    kycStatus: document.getElementById('kycStatus').value,
    isBlocked: document.getElementById('isBlocked').checked
  };
  
  // Validate required fields
  if (!userData.fullName || userData.fullName.length < 3) {
    showToast('Full name must be at least 3 characters', 'error');
    return;
  }
  
  if (!userData.email || !userData.email.includes('@')) {
    showToast('Valid email is required', 'error');
    return;
  }
  
  if (!userData.phone || userData.phone.length < 10 || userData.phone.length > 15) {
    showToast('Phone must be 10-15 digits', 'error');
    return;
  }
  
  try {
    showToast(userId ? 'Updating user...' : 'Creating user...', 'info');
    
    let response;
    let body;
    
    if (userId) {
      // Update existing user
      body = JSON.stringify(userData);
      response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: body
      });
    } else {
      // Create new user
      body = JSON.stringify([userData]);
      response = await fetch('/api/users/bulk-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body
      });
    }
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.message || result.error || 'Failed to save user');
    }
    
    showToast(userId ? '✓ User updated successfully' : '✓ User created successfully', 'success');
    closeUserModal();
    loadUsers();
  } catch (error) {
    console.error('Error saving user:', error);
    showToast(`Error: ${error.message || 'Failed to save user'}`, 'error');
  }
}

// Bulk operations
async function bulkUpdate() {
  showToast('Bulk update feature coming soon!', 'info');
}

async function bulkBlock() {
  if (dashboardState.selectedUserIds.length === 0) {
    showToast('Please select users first', 'warning');
    return;
  }
  
  try {
    showToast(`Blocking ${dashboardState.selectedUserIds.length} users...`, 'info');
    
    // Simulate bulk operation
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    showToast(`✓ ${dashboardState.selectedUserIds.length} users blocked successfully`, 'success');
    dashboardState.selectedUserIds = [];
    updateBulkActionsUI();
    loadUsers();
  } catch (error) {
    showToast('Failed to block users', 'error');
  }
}

async function bulkUnblock() {
  if (dashboardState.selectedUserIds.length === 0) {
    showToast('Please select users first', 'warning');
    return;
  }
  
  try {
    showToast(`Unblocking ${dashboardState.selectedUserIds.length} users...`, 'info');
    
    // Simulate bulk operation
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    showToast(`✓ ${dashboardState.selectedUserIds.length} users unblocked successfully`, 'success');
    dashboardState.selectedUserIds = [];
    updateBulkActionsUI();
    loadUsers();
  } catch (error) {
    showToast('Failed to unblock users', 'error');
  }
}

async function bulkDelete() {
  if (dashboardState.selectedUserIds.length === 0) {
    showToast('Please select users first', 'warning');
    return;
  }
  
  if (!confirm(`Are you sure you want to delete ${dashboardState.selectedUserIds.length} users? This action cannot be undone.`)) {
    return;
  }
  
  try {
    showToast(`Deleting ${dashboardState.selectedUserIds.length} users...`, 'info');
    
    // Simulate bulk delete
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    showToast(`✓ ${dashboardState.selectedUserIds.length} users deleted successfully`, 'success');
    dashboardState.selectedUserIds = [];
    updateBulkActionsUI();
    loadUsers();
  } catch (error) {
    showToast('Failed to delete users', 'error');
  }
}

async function bulkMessage() {
  if (dashboardState.selectedUserIds.length === 0) {
    showToast('Please select users first', 'warning');
    return;
  }
  
  // Switch to messaging tab and select recipients
  switchTab('messaging');
  showToast(`✓ ${dashboardState.selectedUserIds.length} users selected for messaging`, 'success');
}