# AI-Powered Leave Management System

A full-stack web application for managing employee leave requests with AI-powered insights and decision support.

## 🚀 Features

### Employee Features
- ✅ Register and Login with JWT authentication
- ✅ Apply for leave (Sick, Casual, Earned)
- ✅ View leave history with status tracking
- ✅ See leave balance (Sick, Casual, Earned)
- ✅ AI-powered reason analysis with validity scoring

### HR Admin Features
- ✅ View all employee leave requests
- ✅ Approve or Reject leave applications
- ✅ AI-powered approval suggestions
- ✅ Dashboard with analytics and charts
- ✅ Monthly leave trends visualization
- ✅ List of frequent leave takers
- ✅ AI-generated professional replies

### AI Features (Mock Implementation)
1. **Smart Leave Reason Analyzer**: Improves reason text and provides validity score (1-10)
2. **Auto Approval Suggestion**: Suggests "Approve"/"Reject"/"Review" based on employee history
3. **HR Insights Generator**: Generates summary insights from leave data
4. **Auto Reply Generator**: Creates professional approval/rejection messages

## 🛠️ Tech Stack

- **Frontend**: React 18, React Router, Axios, Chart.js
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL with pg library
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcrypt for password hashing

## 📁 Project Structure

```
LeaveBot/
├── client/                 # React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── context/       # Auth context
│   │   ├── pages/         # Page components
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── EmployeeDashboard.js
│   │   │   └── HRDashboard.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── server/                # Node.js backend
│   ├── config/           # Database configuration
│   │   ├── database.js
│   │   └── schema.sql
│   ├── controllers/      # Route controllers
│   │   ├── authController.js
│   │   └── leaveController.js
│   ├── middleware/       # Auth middleware
│   │   └── auth.js
│   ├── routes/          # API routes
│   │   ├── authRoutes.js
│   │   └── leaveRoutes.js
│   ├── utils/           # AI functions
│   │   └── aiFunctions.js
│   └── server.js
├── package.json
└── README.md
```

## 📋 Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🔧 Installation & Setup

### 1. Clone or Download the Project

```bash
cd LeaveBot
```

### 2. Set Up PostgreSQL Database

Open PostgreSQL and run:

```sql
CREATE DATABASE leave_management;
```

Then connect to the database and run the schema:

```bash
psql -U postgres -d leave_management -f server/config/schema.sql
```

Or manually execute the SQL in `server/config/schema.sql`

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
DB_USER=postgres
DB_HOST=localhost
DB_NAME=leave_management
DB_PASSWORD=your_postgres_password
DB_PORT=5432
AI_API_KEY=DUMMY_OPENAI_KEY
```

### 4. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

Or use the shortcut:

```bash
npm run install-all
```

### 5. Run the Application

**Option 1: Run Backend and Frontend Separately**

Terminal 1 (Backend):
```bash
npm run dev
```

Terminal 2 (Frontend):
```bash
cd client
npm start
```

**Option 2: Run Backend Only**
```bash
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🔐 Demo Credentials

You can use these demo accounts or register new ones:

**HR Admin:**
- Email: `hr@demo.com`
- Password: `hr123456`

**Employee:**
- Email: `employee@demo.com`
- Password: `emp123456`

*Note: You need to register these accounts first or create your own.*

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Employee Routes (Requires Authentication)
- `POST /api/leaves/apply` - Apply for leave
- `GET /api/leaves/my` - Get my leave history
- `GET /api/leaves/balance` - Get leave balance

### HR Admin Routes (Requires HR Role)
- `GET /api/leaves/all` - Get all leave requests
- `PUT /api/leaves/approve/:id` - Approve leave
- `PUT /api/leaves/reject/:id` - Reject leave
- `GET /api/leaves/analytics` - Get dashboard analytics

## 🗄️ Database Schema

### Users Table
- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR)
- `email` (VARCHAR, UNIQUE)
- `password` (VARCHAR, hashed)
- `role` (employee/hr)
- `created_at` (TIMESTAMP)

### Leaves Table
- `id` (SERIAL PRIMARY KEY)
- `user_id` (FOREIGN KEY)
- `leave_type` (VARCHAR)
- `reason` (TEXT)
- `from_date` (DATE)
- `to_date` (DATE)
- `status` (Pending/Approved/Rejected)
- `ai_suggestion` (TEXT)
- `ai_improved_reason` (TEXT)
- `ai_validity_score` (INTEGER)
- `hr_reply` (TEXT)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Leave Balances Table
- `id` (SERIAL PRIMARY KEY)
- `user_id` (FOREIGN KEY)
- `year` (INTEGER)
- `sick_leaves` (INTEGER)
- `casual_leaves` (INTEGER)
- `earned_leaves` (INTEGER)
- `updated_at` (TIMESTAMP)

## 🎨 Features Showcase

### AI-Powered Reason Analysis
When an employee submits a leave request, the system:
- Analyzes the reason quality
- Provides a validity score (1-10)
- Suggests an improved professional version
- Gives constructive feedback

### Smart Approval Suggestions
The AI considers:
- Employee's leave history
- Leave duration
- Leave type
- Pending requests
- Overall attendance pattern

### HR Analytics Dashboard
- Total leaves by status (pie chart)
- Monthly leave trends (bar chart)
- Leave type distribution (doughnut chart)
- AI-generated insights
- Frequent leave takers list

## 🔒 Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Protected routes with role-based access control
- CORS enabled for frontend-backend communication
- Input validation on all forms

## 🚀 Future Enhancements

To integrate real AI APIs:

1. **OpenAI Integration**: Replace dummy functions in `server/utils/aiFunctions.js` with actual OpenAI API calls
2. **Email Notifications**: Add nodemailer for automated email alerts
3. **File Uploads**: Allow employees to attach medical certificates
4. **Advanced Analytics**: Implement predictive analytics for leave patterns
5. **Mobile App**: Create React Native mobile application
6. **Calendar Integration**: Sync with Google Calendar or Outlook

## 📝 Notes

- The AI functions currently use mock/dummy logic
- Replace `AI_API_KEY` in `.env` with real OpenAI key to enable actual AI features
- Update the AI functions in `server/utils/aiFunctions.js` to make real API calls
- The app is designed to be beginner-friendly with extensive comments

## 🐛 Troubleshooting

**Database Connection Error:**
- Ensure PostgreSQL is running
- Check database credentials in `.env`
- Verify database `leave_management` exists

**Port Already in Use:**
- Change PORT in `.env` to another port (e.g., 5001)
- Kill the process using the port

**Module Not Found:**
- Run `npm install` in root directory
- Run `npm install` in client directory

## 📄 License

This project is open-source and available for educational purposes.

## 👨‍💻 Author

Built as a comprehensive full-stack project demonstrating:
- React frontend development
- Node.js/Express backend
- PostgreSQL database management
- JWT authentication
- AI integration patterns
- Role-based access control

---

**Happy Coding! 🎉**
