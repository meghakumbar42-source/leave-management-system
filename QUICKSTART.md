# Quick Start Guide

## Step 1: Install PostgreSQL

If you don't have PostgreSQL installed:
- Download from: https://www.postgresql.org/download/
- During installation, remember the password you set for the postgres user

## Step 2: Create Database

Open pgAdmin or PostgreSQL command line and run:

```sql
CREATE DATABASE leave_management;
```

## Step 3: Create Tables

Connect to the `leave_management` database and run:

```bash
psql -U postgres -d leave_management -f setup-database.sql
```

Or copy-paste the contents of `setup-database.sql` into pgAdmin and execute.

## Step 4: Configure Environment

1. Copy `.env.example` to `.env`:
```bash
copy .env.example .env
```

2. Edit `.env` and update your PostgreSQL password:
```env
DB_PASSWORD=your_actual_postgres_password
```

## Step 5: Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

## Step 6: Start the Application

**Terminal 1 - Backend:**
```bash
npm run dev
```

You should see:
```
🚀 Server is running on port 5000
📡 API available at http://localhost:5000
✅ Connected to PostgreSQL database
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

The browser will automatically open to http://localhost:3000

## Step 7: Register and Test

1. **Register an HR Admin account:**
   - Go to http://localhost:3000/register
   - Fill in the form and select "HR Admin" role
   - Click Register

2. **Register an Employee account:**
   - Logout from HR account
   - Register again with "Employee" role

3. **Test Employee Features:**
   - Login as employee
   - Apply for leave
   - View leave history and balance
   - See AI analysis of your reason

4. **Test HR Features:**
   - Login as HR admin
   - View all leave requests
   - See AI suggestions
   - Approve/Reject leaves
   - View analytics dashboard

## Troubleshooting

### "Database connection error"
- Check if PostgreSQL is running
- Verify credentials in `.env` file
- Ensure database `leave_management` exists

### "Port 5000 already in use"
- Change PORT in `.env` to 5001 or another available port

### "Module not found"
- Run `npm install` in the root directory
- Run `npm install` in the client directory

### Frontend won't start
- Make sure you're in the `client` directory
- Run `npm install` inside `client` folder
- Then run `npm start`

## API Testing with Postman

You can test the API directly:

1. **Register User:**
```
POST http://localhost:5000/api/auth/register
Body (JSON):
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "employee"
}
```

2. **Login:**
```
POST http://localhost:5000/api/auth/login
Body (JSON):
{
  "email": "john@example.com",
  "password": "password123"
}
```

3. **Apply for Leave (requires token):**
```
POST http://localhost:5000/api/leaves/apply
Headers: Authorization: Bearer YOUR_TOKEN
Body (JSON):
{
  "leave_type": "Sick",
  "reason": "Not feeling well",
  "from_date": "2026-04-27",
  "to_date": "2026-04-28"
}
```

Enjoy your LeaveBot! 🎉
