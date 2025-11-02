# Community Problem Management System

A comprehensive web-based platform for managing community problems with roles for Citizens, NGOs, and Administrators. Built with modern web technologies and featuring a robust database management system.

## 🚀 Features

### 👤 Citizen Features
- ✅ User registration and secure login
- ✅ Report community problems with detailed information
- ✅ Priority selection (Low, Medium, High)
- ✅ Multiple categories (Infrastructure, Health, Education, Environment, Safety, Other)
- ✅ View all your reported problems
- ✅ Track problem status in real-time
- ✅ See which problems are assigned to NGOs

### 🤝 NGO Features
- ✅ Organization registration requiring admin approval
- ✅ Login after admin approval
- ✅ Search and filter community problems
- ✅ View all community problems with priority indicators
- ✅ Filter by category
- ✅ Collaborate on community issues

### 👔 Admin Features
- ✅ **Statistics Dashboard** - View comprehensive system analytics
- ✅ **Advanced Search** - Search problems by title, description, location, or category
- ✅ **Filter System** - Filter by category and status
- ✅ **Problem Management** - Update problem status (Pending, In Progress, Solved)
- ✅ **NGO Assignment** - Assign problems to specific NGOs
- ✅ **NGO Approval** - Approve or reject NGO registrations
- ✅ **Delete Problems** - Remove problematic or resolved issues
- ✅ **Real-time Statistics** - Track total, solved, pending, and in-progress problems
- ✅ **NGO Analytics** - Monitor active NGOs and assignments

## 🎯 Key Enhancements

### Database Management
- ✅ Centralized database service layer (`database.js`)
- ✅ Automatic statistics calculation
- ✅ Notification system
- ✅ Assignment tracking
- ✅ Search and filter capabilities
- ✅ Data export/import functionality

### User Interface
- ✅ Modern, gradient-based design
- ✅ Responsive layout for all devices
- ✅ Priority badges with color coding
- ✅ Status indicators
- ✅ Tab-based admin interface
- ✅ Search and filter bars
- ✅ Statistics cards with icons

## 📋 Getting Started

1. Open `index.html` in any modern web browser
2. No server setup required - uses LocalStorage for data persistence
3. Start managing community problems!

## 🔐 Default Credentials

**Admin:**
- Username: `admin`
- Password: `admin123`

**Citizens & NGOs:** Register new accounts through the registration forms

## 🛠 Technology Stack

- **HTML5** - Semantic markup
- **CSS3** - Modern gradients, animations, and responsive design
- **JavaScript ES6+** - OOP-based architecture
- **LocalStorage API** - Client-side data persistence
- **Class-based Database Service** - Centralized data management

## 📁 Project Structure

```
├── index.html              # Main landing page with login options
├── citizen-dashboard.html  # Citizen problem reporting interface
├── ngo-dashboard.html      # NGO problem viewing interface
├── admin-dashboard.html    # Admin management interface
├── database.js             # Database service layer
├── app.js                  # Application logic and routing
├── styles.css              # Comprehensive styling
└── README.md               # This documentation
```

## 🎨 Features Breakdown

### Problem Reporting
- Title and detailed description
- Priority levels: Low, Medium, High
- Category selection (Infrastructure, Health, Education, Environment, Safety, Other)
- Location and date selection
- Automatic timestamping
- Status tracking

### NGO Registration
- Organization name and description
- Contact details (email, phone, address)
- Admin approval workflow
- Status tracking (Pending/Approved/Rejected)
- Full profile management

### Admin Dashboard
- **Problems Tab:** Search, filter, update status, assign to NGOs
- **NGO Approvals Tab:** Review and approve NGO registrations
- **Statistics Tab:** Real-time analytics and insights
- Tab-based interface for easy navigation
- Real-time updates
- Advanced filtering capabilities

### Search & Filter
- Full-text search across problem fields
- Filter by category
- Filter by status
- Combined search and filter
- Real-time results

### Statistics Dashboard
- Total problems
- Solved problems
- Pending problems
- In-progress problems
- Active NGOs
- Active assignments

## 🌐 Browser Compatibility

Works seamlessly on all modern browsers:
- ✅ Chrome (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Opera

## 💾 Data Storage

All data is stored locally in the browser using LocalStorage:
- User accounts (Citizens, NGOs, Admin)
- Problem reports
- NGO registrations
- Notifications
- Assignments
- Statistics

**Note:** Data will persist across browser sessions but will be cleared if browser cache/localStorage is cleared.

## 🎯 Priority System

Problems are marked with visual priority badges:
- 🟢 **LOW** - Green badge
- 🟡 **MEDIUM** - Yellow badge
- 🔴 **HIGH** - Red badge

## 📊 Status Tracking

Problems progress through these statuses:
- ⏳ **Pending** - Awaiting action
- 🔧 **In Progress** - Currently being worked on
- ✅ **Solved** - Successfully resolved

## 🔔 Notifications

The system includes a notification framework for:
- New problem submissions
- Status updates
- Assignment notifications
- NGO approvals

## 📈 Future Enhancements

Potential features for future versions:
- Real-time email notifications
- File upload for problem documentation
- Comments and discussions on problems
- NGO rating system
- Mobile app
- Integration with mapping services
- Export reports to PDF/Excel
- SMS notifications

## 👥 User Roles & Permissions

### Citizen
- Register and login
- Submit problems
- View own problems
- Track problem status

### NGO
- Register (requires approval)
- Login (after approval)
- View all community problems
- Search and filter problems

### Admin
- Full system access
- Manage all problems
- Approve/reject NGOs
- View statistics
- Assign problems to NGOs
- Delete problems

## 🔄 Workflow

1. **Citizen** reports a problem with details
2. **Admin** reviews the problem in the dashboard
3. **Admin** assigns problem to an appropriate **NGO**
4. **Admin** updates status as work progresses
5. **Admin** marks as solved when complete
6. All parties can track progress in real-time

## 💡 Usage Tips

- Use search to quickly find specific problems
- Filter by category to organize by type
- Check statistics regularly to track progress
- Assign high-priority problems promptly
- Update statuses as work progresses
- Review NGO registrations regularly

---

**Built with ❤️ for better community management**
