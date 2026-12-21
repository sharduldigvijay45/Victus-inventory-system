# Victus Inventory Management System
![React](https://img.shields.io/badge/Frontend-React%20(Vite)-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Backend-Node.js%20%26%20Express-339933?logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%26%20bcrypt-000000?logo=jsonwebtokens&logoColor=white)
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
node server.js
```
### 3.Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
## Verification & Testing
```bash
cd backend
node test/verify_logic.js
```
### 4. Screenshots
<img width="1912" height="891" alt="Screenshot 2026-12-21 143742" src="https://github.com/user-attachments/assets/9b1730e7-a387-4d13-8de5-f5a972fa4a6f" />
<img width="1876" height="880" alt="Screenshot 2026-12-21 143724" src="https://github.com/user-attachments/assets/9d7da612-5ddb-4aa3-a517-16f484285852" />
<img width="1737" height="802" alt="Screenshot 2026-12-21 143638" src="https://github.com/user-attachments/assets/211d5c14-7b7a-4119-9129-6bbeb6d578c6" />
<img width="1782" height="703" alt="Screenshot 2026-12-21 155346" src="https://github.com/user-attachments/assets/1d9d6921-d921-49d4-875e-0fd539e7f842" />
<img width="1556" height="728" alt="Screenshot 2026-12-21 155327" src="https://github.com/user-attachments/assets/fe01eceb-50d9-459e-baa0-1c88a5b88cf6" />
<img width="1202" height="807" alt="Screenshot 2026-12-21 155249" src="https://github.com/user-attachments/assets/3d6d897a-6e6b-4a87-b028-dc9747bde1cf" />

``
### Features Status

### Completed Features
- Role-based Authentication (Admin & Staff) using JWT and bcrypt
- Product Management (Add, Edit, Search, Status Active/Inactive, Low Stock filter)
- Category, Supplier, and Customer Management
- Stock In & Manual Stock Reduction with Transactional Audit Trail (`stock_movements`)
- Order Management Lifecycle (Pending, Confirmed, Completed, Cancelled) with Row-Level Locking (`FOR UPDATE`)
- Reports & Stock Movement History with date filtering and CSV export
- Verification test script (`backend/test/verify_logic.js`)

### Incomplete / Future Enhancements
- Cloud deployment (currently configured for local evaluation)
- Email/SMS notifications for low-stock alerts
- Automated PDF invoice mailing
### Demo Video
- [Watch Full Demo Video (Google Drive)](https://drive.google.com/file/d/1lr-Ufrcnm6OiwlBfSAxCVdRWM4WC2-cm/view?usp=sharing)


