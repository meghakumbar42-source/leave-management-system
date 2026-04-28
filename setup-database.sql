-- Quick Setup Script for Leave Management Database
-- Run this after creating the database

-- Create database (run this separately first)
-- CREATE DATABASE leave_management;

-- Connect to leave_management database and run the rest

-- Create Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) CHECK (role IN ('employee', 'hr')) DEFAULT 'employee',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Leaves Table
CREATE TABLE IF NOT EXISTS leaves (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    leave_type VARCHAR(50) NOT NULL,
    reason TEXT NOT NULL,
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    status VARCHAR(20) CHECK (status IN ('Pending', 'Approved', 'Rejected')) DEFAULT 'Pending',
    ai_suggestion TEXT,
    ai_improved_reason TEXT,
    ai_validity_score INTEGER,
    hr_reply TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Leave Balances Table
CREATE TABLE IF NOT EXISTS leave_balances (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    sick_leaves INTEGER DEFAULT 10,
    casual_leaves INTEGER DEFAULT 15,
    earned_leaves INTEGER DEFAULT 12,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, year)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_leaves_user_id ON leaves(user_id);
CREATE INDEX IF NOT EXISTS idx_leaves_status ON leaves(status);
CREATE INDEX IF NOT EXISTS idx_leaves_created_at ON leaves(created_at);

-- Insert sample HR admin user (password: hr123456)
-- Note: You'll need to register through the app to get proper hashed passwords
-- This is just for reference

-- Sample query to check if tables are created
SELECT tablename FROM pg_tables WHERE schemaname = 'public';
