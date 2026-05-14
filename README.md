# 🛒 Grocery Mart

A modern, full-stack grocery management system built with the MERN stack (using SQLite/TypeORM). This application allows users to browse products, manage their cart, and checkout with EMI options, while providing a robust dashboard for administrators.

## 🚀 Features

### For Users
- **Authentication**: Secure registration and login system.
- **Product Browsing**: View a wide variety of grocery items with real-time pricing.
- **Cart Management**: Add/remove items and see total calculations.
- **EMI Options**: Integrated EMI calculator for flexible payment planning.
- **Order History**: Track past purchases and bill details.

### For Admins
- **Product Management**: Add, update, or delete products and manage inventory.
- **Order Tracking**: Monitor all customer orders and billings.
- **Dashboard**: Overview of store performance.

## 🛠️ Tech Stack

- **Frontend**: React.js, TypeScript, Vite, Tailwind CSS / Vanilla CSS.
- **Backend**: Node.js, Express.js, TypeScript.
- **Database**: SQLite (managed via TypeORM).
- **Authentication**: JWT (JSON Web Tokens).

## 📦 Project Structure

```text
grocery-mart/
├── frontend/     # React application
└── backend/      # Express API & Database
```

## ⚙️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/mansoorxdev/grocery-mart.git
cd grocery-mart
```

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
```
*Note: Make sure to configure your `.env` file based on `.env.sample`.*

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

## 📝 License
This project is for educational purposes. Feel free to use and modify it!

---
Developed with ❤️ by [Mansoor](https://github.com/mansoorxdev)
