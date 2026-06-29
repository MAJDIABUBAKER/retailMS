# 🛒 Retail Management System

A full-featured, production-ready Retail Management System built with **Node.js**, **Express.js**, **MySQL**, **Sequelize ORM**, **EJS**, and **Bootstrap 5**.

---

## 📁 Project Structure

```
retail-management-system/
├── app.js                        ← Express entry point
├── .env                          ← Environment variables (do not commit)
├── .env.example                  ← Environment template
├── .sequelizerc                  ← Sequelize CLI path config
├── package.json
│
├── config/
│   ├── database.js               ← Sequelize + DB config (dev/test/prod)
│   └── auth.js                   ← Session, bcrypt, role config
│
├── controllers/
│   ├── authController.js         ← Login, logout, profile, password
│   ├── dashboardController.js    ← KPI dashboard data
│   ├── userController.js         ← User CRUD + password reset
│   ├── categoryController.js     ← Category CRUD
│   ├── productController.js      ← Product CRUD + search
│   ├── inventoryController.js    ← Stock view + adjustments + low-stock alerts
│   ├── procurementController.js  ← Purchase orders + receive/cancel
│   ├── saleController.js         ← POS, sale creation, void, invoice
│   ├── cashierController.js      ← Shift open/close + variance
│   └── notificationController.js ← Notification read/clear
│
├── middleware/
│   ├── auth.js                   ← isAuthenticated, isGuest guards
│   ├── roleCheck.js              ← requireRole(), requireOwnerOrRole()
│   └── locals.js                 ← res.locals: user, flash, unreadCount
│
├── migrations/
│   ├── 20240101000001-create-roles.js
│   ├── 20240101000002-create-users.js
│   ├── 20240101000003-create-categories.js
│   ├── 20240101000004-create-products.js
│   ├── 20240101000005-create-procurements.js
│   ├── 20240101000006-create-inventories.js
│   ├── 20240101000007-create-sales.js
│   ├── 20240101000008-create-sale-items.js
│   ├── 20240101000009-create-cashier-balances.js
│   └── 20240101000010-create-notifications.js
│
├── models/
│   ├── index.js                  ← Sequelize loader + associations
│   ├── Role.js
│   ├── User.js                   ← bcrypt hooks, comparePassword()
│   ├── Category.js               ← auto-slug hook
│   ├── Product.js
│   ├── Procurement.js            ← auto referenceNo, totalCost hook
│   ├── Inventory.js              ← virtual: quantityAvailable
│   ├── Sale.js                   ← auto invoiceNo, changeGiven hook
│   ├── SaleItem.js               ← auto lineTotal hook
│   ├── CashierBalance.js         ← virtual: expectedBalance, variance
│   └── Notification.js
│
├── routes/
│   ├── index.js                  ← Master router, mounts all sub-routers
│   ├── auth.js
│   ├── users.js
│   ├── categories.js
│   ├── products.js
│   ├── inventory.js
│   ├── procurements.js
│   ├── sales.js
│   ├── cashier.js
│   └── notifications.js
│
├── seeders/
│   ├── 20240101000001-seed-roles.js       ← Director, Branch Manager, Sales Agent
│   └── 20240101000002-seed-admin-user.js  ← admin@retailms.com / Admin@1234
│
├── views/
│   ├── layouts/main.ejs          ← Bootstrap 5 shell layout
│   ├── partials/
│   │   ├── navbar.ejs            ← Top navbar with notifications bell
│   │   └── sidebar.ejs           ← Role-aware sidebar navigation
│   ├── auth/
│   │   ├── login.ejs             ← Standalone login page
│   │   └── profile.ejs           ← Profile edit + change password
│   ├── dashboard/index.ejs       ← KPI cards + recent sales + notifications
│   ├── users/                    ← index, create, edit
│   ├── categories/               ← index, create, edit
│   ├── products/                 ← index, create, edit, show
│   ├── inventory/                ← index, adjust
│   ├── procurements/             ← index, create, show
│   ├── sales/                    ← index, new (POS), show (invoice+print)
│   ├── cashier/                  ← index, show
│   ├── notifications/            ← index
│   └── errors/                   ← 404, 500
│
└── public/
    ├── css/
    │   ├── app.css               ← Sidebar, KPI cards, responsive layout
    │   └── auth.css              ← Login page styles
    ├── js/
    │   └── app.js                ← Sidebar toggle, alerts, method-override
    └── uploads/                  ← User/product image uploads
```

---

## 🚀 Installation

### Prerequisites
- **Node.js** v18 or later
- **MySQL** 8.x running locally or remotely
- **npm** v9 or later

---

### Step 1 – Clone / enter project directory

```bash
cd retail-management-system
```

### Step 2 – Install dependencies

```bash
npm install
```

### Step 3 – Configure environment

```bash
cp .env.example .env
```

Edit `.env` and fill in your MySQL credentials:

```env
APP_NAME=RetailMS
NODE_ENV=development
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=retail_management_db
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_DIALECT=mysql

SESSION_SECRET=change_this_to_a_long_random_string
SESSION_MAX_AGE=86400000

BCRYPT_ROUNDS=12
```

### Step 4 – Create the database

Log into MySQL and run:

```sql
CREATE DATABASE retail_management_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or use the Sequelize CLI:

```bash
npx sequelize-cli db:create
```

### Step 5 – Run database migrations

```bash
npm run db:migrate
```

### Step 6 – Seed default data

```bash
npm run db:seed
```

This creates:
- ✅ 3 Roles: **Director**, **Branch Manager**, **Sales Agent**
- ✅ 1 Admin account: `admin@retailms.com` / `Admin@1234`

---

## ▶️ Running the Application

### Development (with auto-reload)

```bash
npm run dev
```

### Production

```bash
npm start
```

Open your browser at → **http://localhost:3000**

---

## 🔐 Default Login Credentials

| Field    | Value                   |
|----------|-------------------------|
| Email    | `admin@retailms.com`    |
| Password | `Admin@1234`            |
| Role     | Director (full access)  |

> ⚠️ Change this password immediately after first login in production.

---

## 🗄️ Database Commands

| Command                    | Description                                     |
|----------------------------|-------------------------------------------------|
| `npm run db:migrate`       | Run all pending migrations                      |
| `npm run db:migrate:undo`  | Undo all migrations                             |
| `npm run db:seed`          | Run all seeders                                 |
| `npm run db:seed:undo`     | Undo all seeders                                |
| `npm run db:reset`         | Undo migrations → re-migrate → re-seed          |
| `npm run db:fresh`         | Drop DB → create → migrate → seed (full reset)  |

---

## 👥 Role Permissions

| Feature            | Director | Branch Manager | Sales Agent |
|--------------------|:--------:|:--------------:|:-----------:|
| Dashboard          | ✅       | ✅             | ✅          |
| Products (view)    | ✅       | ✅             | ✅          |
| Products (manage)  | ✅       | ✅             | ❌          |
| Categories         | ✅       | ✅             | ❌          |
| Inventory (view)   | ✅       | ✅             | ✅          |
| Inventory (adjust) | ✅       | ✅             | ❌          |
| Procurement        | ✅       | ✅             | ❌          |
| Sales (create)     | ✅       | ✅             | ✅          |
| Sales (void)       | ✅       | ✅             | ❌          |
| Cashier Shifts     | ✅       | ✅             | ❌          |
| User Management    | ✅       | ❌             | ❌          |
| Notifications      | ✅       | ✅             | ✅          |

---

## 🔌 Key Routes

| Method | Path                          | Description               |
|--------|-------------------------------|---------------------------|
| GET    | `/auth/login`                 | Login page                |
| POST   | `/auth/login`                 | Authenticate              |
| GET    | `/auth/logout`                | Logout                    |
| GET    | `/dashboard`                  | Main dashboard            |
| GET    | `/products`                   | Product list              |
| GET    | `/sales/new`                  | POS terminal              |
| POST   | `/sales`                      | Create sale               |
| GET    | `/sales/:id`                  | Invoice detail            |
| POST   | `/inventory/adjust`           | Adjust stock levels       |
| POST   | `/procurements/:id/receive`   | Receive a purchase order  |
| POST   | `/cashier/open`               | Open cashier shift        |
| POST   | `/cashier/:id/close`          | Close cashier shift       |

---

## ⚙️ Architecture Notes

- **Sessions** are persisted in MySQL via `connect-session-sequelize`
- **Passwords** are hashed with `bcryptjs` in Sequelize `beforeCreate`/`beforeUpdate` hooks
- **Method override** enables PUT/DELETE from HTML forms via `?_method=PUT`
- **Flash messages** via `connect-flash` with Bootstrap 5 auto-dismiss alerts
- **Virtual fields** on Inventory (`quantityAvailable`), CashierBalance (`expectedBalance`, `variance`)
- **Low-stock notifications** auto-created when stock falls below `product.reorderLevel`
- **POS** uses vanilla JS cart with real-time total calculation; submits as JSON via hidden field
- **Invoice print** via CSS `@media print` that hides nav/sidebar

---

## 📦 Tech Stack

| Layer       | Technology               |
|-------------|--------------------------|
| Runtime     | Node.js 18+              |
| Framework   | Express.js 4.x           |
| Database    | MySQL 8.x                |
| ORM         | Sequelize 6.x            |
| Templating  | EJS 3.x                  |
| CSS         | Bootstrap 5.3            |
| Icons       | Bootstrap Icons 1.11     |
| Auth        | express-session + bcryptjs |
| Session Store | connect-session-sequelize |

---

## 📄 License

MIT — free for personal and commercial use.
