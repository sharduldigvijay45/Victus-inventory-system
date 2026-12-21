# Victus Inventory Management System

A full-stack Inventory & Sales Order Management System built with **React**, **Node.js / Express**, and **MySQL**.

## Demo Login Credentials (Local Evaluation Only)
- **Admin:** `admin@victus.com` / `admin123`
- **Staff:** `staff@victus.com` / `staff123`

## Tech Stack
- **Frontend:** React (Vite)
- **Backend:** Node.js, Express, JWT Authentication, bcrypt
- **Database:** MySQL (Transactions + Row-Level Locking `FOR UPDATE`)

## Setup & Run Instructions

### 1. Database Setup
1. Start MySQL (e.g., via XAMPP).
2. Create a database named `victus_inventory` (or your configured DB name).
3. Import the `.sql` file from the `database/` folder into phpMyAdmin or MySQL Workbench.

### 2. Backend Setup
```bash
cd backend
npm install