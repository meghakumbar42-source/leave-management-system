# LeaveBot Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                          │
│                   http://localhost:3000                      │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ HTTP Requests
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   REACT FRONTEND                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  React Router                                         │   │
│  │  ├─ /login                                            │   │
│  │  ├─ /register                                         │   │
│  │  ├─ /employee (Protected)                            │   │
│  │  └─ /hr (Protected + HR Role)                        │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Components                                           │   │
│  │  ├─ AuthContext (JWT Management)                     │   │
│  │  ├─ Login/Register Forms                             │   │
│  │  ├─ Employee Dashboard                               │   │
│  │  │  ├─ Leave Application Form                        │   │
│  │  │  ├─ Leave History Table                           │   │
│  │  │  └─ Balance Cards                                 │   │
│  │  └─ HR Dashboard                                     │   │
│  │     ├─ Leave Requests Table                          │   │
│  │     ├─ Analytics Charts                              │   │
│  │     └─ AI Insights Panel                             │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ Axios API Calls
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                 EXPRESS BACKEND                              │
│                 http://localhost:5000                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Middleware Stack                                     │   │
│  │  ├─ CORS                                              │   │
│  │  ├─ Body Parser                                       │   │
│  │  ├─ JWT Authentication                                │   │
│  │  └─ Role-based Authorization                          │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Routes                                               │   │
│  │  ├─ /api/auth/register                               │   │
│  │  ├─ /api/auth/login                                  │   │
│  │  ├─ /api/leaves/apply                                │   │
│  │  ├─ /api/leaves/my                                   │   │
│  │  ├─ /api/leaves/balance                              │   │
│  │  ├─ /api/leaves/all                                  │   │
│  │  ├─ /api/leaves/approve/:id                          │   │
│  │  ├─ /api/leaves/reject/:id                           │   │
│  │  └─ /api/leaves/analytics                            │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Controllers                                          │   │
│  │  ├─ authController.js                                 │   │
│  │  │  ├─ register() - Create user + hash password       │   │
│  │  │  └─ login() - Verify + JWT token                   │   │
│  │  └─ leaveController.js                                │   │
│  │     ├─ applyLeave() - AI analysis + save              │   │
│  │     ├─ getMyLeaves() - Employee history               │   │
│  │     ├─ getAllLeaves() - HR view all                   │   │
│  │     ├─ approveLeave() - AI reply + update             │   │
│  │     ├─ rejectLeave() - AI reply + update              │   │
│  │     └─ getDashboardAnalytics() - Stats + AI insights  │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  AI Functions (server/utils/aiFunctions.js)           │   │
│  │  ├─ analyzeLeaveReason()                              │   │
│  │  │  └─ Returns: improved reason, score (1-10)         │   │
│  │  ├─ suggestLeaveDecision()                            │   │
│  │  │  └─ Returns: Approve/Reject/Review                 │   │
│  │  ├─ generateHRInsights()                              │   │
│  │  │  └─ Returns: insights, stats, patterns             │   │
│  │  └─ generateHRReply()                                 │   │
│  │     └─ Returns: professional message                  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          │ pg Pool Queries
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    POSTGRESQL                                │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Database: leave_management                           │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Table: users                                   │  │   │
│  │  │  ├─ id (SERIAL PK)                             │  │   │
│  │  │  ├─ name (VARCHAR)                             │  │   │
│  │  │  ├─ email (VARCHAR UNIQUE)                     │  │   │
│  │  │  ├─ password (VARCHAR hashed)                  │  │   │
│  │  │  ├─ role (employee/hr)                         │  │   │
│  │  │  └─ created_at (TIMESTAMP)                     │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Table: leaves                                  │  │   │
│  │  │  ├─ id (SERIAL PK)                             │  │   │
│  │  │  ├─ user_id (FK → users)                       │  │   │
│  │  │  ├─ leave_type (VARCHAR)                       │  │   │
│  │  │  ├─ reason (TEXT)                              │  │   │
│  │  │  ├─ from_date (DATE)                           │  │   │
│  │  │  ├─ to_date (DATE)                             │  │   │
│  │  │  ├─ status (Pending/Approved/Rejected)         │  │   │
│  │  │  ├─ ai_suggestion (TEXT)                       │  │   │
│  │  │  ├─ ai_improved_reason (TEXT)                  │  │   │
│  │  │  ├─ ai_validity_score (INTEGER)                │  │   │
│  │  │  ├─ hr_reply (TEXT)                            │  │   │
│  │  │  ├─ created_at (TIMESTAMP)                     │  │   │
│  │  │  └─ updated_at (TIMESTAMP)                     │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │  Table: leave_balances                          │  │   │
│  │  │  ├─ id (SERIAL PK)                             │  │   │
│  │  │  ├─ user_id (FK → users)                       │  │   │
│  │  │  ├─ year (INTEGER)                             │  │   │
│  │  │  ├─ sick_leaves (INTEGER)                      │  │   │
│  │  │  ├─ casual_leaves (INTEGER)                    │  │   │
│  │  │  ├─ earned_leaves (INTEGER)                    │  │   │
│  │  │  └─ updated_at (TIMESTAMP)                     │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow Examples

### 1. Employee Applies for Leave

```
Employee Dashboard
    │
    ├─ User fills leave form
    │  (type, reason, dates)
    │
    ├─ POST /api/leaves/apply
    │  Header: Authorization: Bearer <JWT>
    │  Body: { leave_type, reason, from_date, to_date }
    │
    ├─ Backend validates JWT
    │
    ├─ AI: analyzeLeaveReason(reason)
    │  └─ Returns: improved_reason, validity_score
    │
    ├─ AI: suggestLeaveDecision(leaveData, userHistory)
    │  └─ Returns: suggestion (Approve/Reject/Review)
    │
    ├─ INSERT INTO leaves
    │  (with AI fields)
    │
    └─ Response to frontend
       ├─ Leave data
       ├─ AI analysis
       └─ AI suggestion
```

### 2. HR Approves Leave

```
HR Dashboard
    │
    ├─ Click "Approve" button
    │
    ├─ PUT /api/leaves/approve/:id
    │  Header: Authorization: Bearer <JWT>
    │
    ├─ Backend validates JWT + HR role
    │
    ├─ AI: generateHRReply('Approved', leaveDetails)
    │  └─ Returns: professional reply message
    │
    ├─ UPDATE leaves
    │  SET status='Approved', hr_reply=...
    │
    └─ Response to frontend
       ├─ Updated leave
       └─ HR reply message
```

### 3. HR Views Analytics

```
HR Dashboard
    │
    ├─ GET /api/leaves/analytics
    │  Header: Authorization: Bearer <JWT>
    │
    ├─ Backend validates JWT + HR role
    │
    ├─ Query: Status statistics
    ├─ Query: Employee statistics
    ├─ Query: Monthly trends
    ├─ Query: Type distribution
    │
    ├─ AI: generateHRInsights(allLeaves)
    │  └─ Returns: insights, patterns, frequent takers
    │
    └─ Response to frontend
       ├─ All statistics
       ├─ AI insights
       └─ Render charts
```

## Security Flow

### Authentication
```
User Login
    │
    ├─ POST /api/auth/login
    │  Body: { email, password }
    │
    ├─ Find user in database
    ├─ bcrypt.compare(password, hashed_password)
    │
    ├─ If valid:
    │  └─ jwt.sign({ id, email, role }, secret)
    │     └─ Token expires in 7 days
    │
    └─ Response: { user, token }
```

### Authorization
```
Protected Route Request
    │
    ├─ Extract JWT from Authorization header
    │  "Bearer <token>"
    │
    ├─ jwt.verify(token, secret)
    │
    ├─ Attach user to request
    │  req.user = { id, email, role }
    │
    ├─ Check role (if required)
    │  └─ requireHR or requireEmployee
    │
    └─ Allow/Deny access
```

## AI Integration Points

```
Current (Mock):
    analyzeLeaveReason() → Static logic based on keywords
    
Future (Real API):
    analyzeLeaveReason() → OpenAI API call
        │
        ├─ const response = await openai.chat.completions.create({
        │    model: "gpt-4",
        │    messages: [{ role: "user", content: prompt }]
        │  })
        │
        └─ Parse and return response
```

## Technology Stack Layers

```
┌─────────────────────────────────────┐
│         PRESENTATION LAYER          │
│  React 18                           │
│  ├─ Components                      │
│  ├─ Context API                     │
│  ├─ React Router                    │
│  └─ Chart.js                        │
└─────────────────────────────────────┘
              ↕ HTTP
┌─────────────────────────────────────┐
│         APPLICATION LAYER           │
│  Node.js + Express                  │
│  ├─ RESTful API                     │
│  ├─ Middleware                      │
│  ├─ Controllers                     │
│  └─ AI Functions                    │
└─────────────────────────────────────┘
              ↕ SQL
┌─────────────────────────────────────┐
│         DATA LAYER                  │
│  PostgreSQL                         │
│  ├─ Users Table                     │
│  ├─ Leaves Table                    │
│  └─ Leave Balances Table            │
└─────────────────────────────────────┘
```

---

**This architecture supports easy scaling and feature additions!**
