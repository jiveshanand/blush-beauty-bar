# 🌸 Blush Beauty Bar

> A full-stack cosmetic e-commerce web application — BCA Final Year Project
> By **Manvi & Vipan Yadav**

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18 (Vite) + Tailwind CSS      |
| Backend     | Node.js + Express                   |
| Database    | PostgreSQL 15                       |
| Auth        | JWT + bcryptjs                      |
| File Upload | Multer                              |
| Container   | Docker + Docker Compose             |
| Web Server  | Nginx (serves React build + proxy)  |

---

## Quick Start (Docker)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### 1. Clone / navigate to the project
```bash
cd blush-beauty-bar
```

### 2. Build and start all services
```bash
docker-compose up --build
```

This starts three containers:
- **frontend** → Nginx serving the React build on port `3000`
- **backend** → Express API on port `5000`
- **db** → PostgreSQL 15 on port `5432` (schema + seed data auto-applied)

### 3. Open in browser
| Service        | URL                        |
|----------------|----------------------------|
| React App      | http://localhost:3000      |
| Express API    | http://localhost:5000/api  |
| Health Check   | http://localhost:5000/api/health |

---

## Default Credentials

| Role  | Email                          | Password   |
|-------|--------------------------------|------------|
| Admin | admin@blushbeautybar.com       | `password` |

Register a new user account from the Sign Up page.

---

## Common Commands

```bash
# Start in background (detached mode)
docker-compose up -d --build

# Stop all containers
docker-compose down

# Wipe the database and start fresh
docker-compose down -v && docker-compose up --build

# View live backend logs
docker-compose logs -f backend

# View all container logs
docker-compose logs -f

# Rebuild only one service
docker-compose up --build backend
```

---

## Project Structure

```
blush-beauty-bar/
├── docker-compose.yml          # Orchestrates all 3 services
├── README.md
│
├── frontend/                   # React app (Vite + Tailwind)
│   ├── Dockerfile              # Multi-stage: build → Nginx
│   ├── nginx.conf              # Serves React, proxies /api & /uploads
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── api/axios.js        # Configured Axios instance (auto JWT)
│       ├── context/
│       │   ├── AuthContext.jsx # Login, logout, register state
│       │   └── CartContext.jsx # Cart CRUD, synced to backend
│       ├── components/
│       │   ├── Navbar.jsx      # Sticky nav with cart badge + user menu
│       │   ├── Footer.jsx
│       │   ├── ProductCard.jsx # Grid card with add-to-cart + wishlist
│       │   ├── CartItem.jsx    # Cart row with quantity controls
│       │   └── StarRating.jsx  # Static + interactive star rating
│       └── pages/
│           ├── Home.jsx        # Hero + categories + featured products
│           ├── Products.jsx    # Filterable product grid
│           ├── ProductDetail.jsx # Product info + reviews
│           ├── Cart.jsx        # Cart + coupon code + checkout
│           ├── Checkout.jsx    # Shipping form + order placement
│           ├── Wishlist.jsx    # Saved products
│           ├── OrderHistory.jsx # Orders + status tracker
│           ├── Profile.jsx     # Edit name, address, password
│           ├── Login.jsx
│           ├── Register.jsx
│           └── admin/
│               ├── Dashboard.jsx       # Stats + recent orders
│               ├── ManageProducts.jsx  # CRUD + image upload
│               ├── ManageOrders.jsx    # Status updates
│               └── ManageUsers.jsx     # User list + delete
│
├── backend/                    # Express API
│   ├── Dockerfile
│   ├── server.js               # Entry point, all routes registered
│   ├── config/db.js            # PostgreSQL pool (DATABASE_URL)
│   ├── middleware/
│   │   ├── auth.js             # JWT Bearer token verification
│   │   └── isAdmin.js          # Role guard (admin only)
│   ├── routes/                 # All API route definitions
│   ├── controllers/            # Business logic
│   └── uploads/products/       # Admin-uploaded images (volume mounted)
│
└── db/
    └── schema.sql              # Tables + seed data (auto-runs on first start)
```

---

## Features

### User
- Register & login with JWT authentication
- Browse products with search + filter (category, price range, rating, sort)
- Product detail page with ingredients and customer reviews
- Add to cart (persistent in DB), update quantity, remove items
- Wishlist — save and move to cart
- Apply coupon codes at checkout
- Place orders with shipping address
- Order history with status tracker (Processing → Shipped → Delivered)
- Star ratings and text reviews (one per product per user)
- Profile management (name, address, password)

### Admin
- Secure admin login (role-based JWT)
- Dashboard with total orders, revenue, users, products, and recent orders
- Product management — add, edit, delete with image upload (Multer)
- Order management — update status via dropdown
- User management — view all users, delete customers
- Coupon management via API

---

## API Endpoints

| Method | Endpoint                   | Auth     | Description                    |
|--------|----------------------------|----------|--------------------------------|
| POST   | /api/auth/register         | Public   | Create user account            |
| POST   | /api/auth/login            | Public   | Login, returns JWT             |
| GET    | /api/auth/me               | User     | Get current user               |
| PUT    | /api/auth/profile          | User     | Update profile                 |
| GET    | /api/products              | Public   | List products (with filters)   |
| GET    | /api/products/:id          | Public   | Get single product             |
| POST   | /api/products              | Admin    | Create product                 |
| PUT    | /api/products/:id          | Admin    | Update product                 |
| DELETE | /api/products/:id          | Admin    | Delete product                 |
| GET    | /api/categories            | Public   | List categories                |
| GET    | /api/cart                  | User     | Get user's cart                |
| POST   | /api/cart                  | User     | Add item to cart               |
| PUT    | /api/cart/:productId       | User     | Update quantity                |
| DELETE | /api/cart/:productId       | User     | Remove item                    |
| GET    | /api/wishlist              | User     | Get wishlist                   |
| POST   | /api/wishlist              | User     | Add to wishlist                |
| DELETE | /api/wishlist/:productId   | User     | Remove from wishlist           |
| POST   | /api/orders                | User     | Create order from cart         |
| GET    | /api/orders/my             | User     | Get own orders                 |
| GET    | /api/orders                | Admin    | Get all orders                 |
| GET    | /api/orders/stats          | Admin    | Dashboard statistics           |
| PUT    | /api/orders/:id/status     | Admin    | Update order status            |
| GET    | /api/reviews/:productId    | Public   | Get product reviews            |
| POST   | /api/reviews/:productId    | User     | Create/update review           |
| POST   | /api/coupons/validate      | User     | Validate coupon code           |
| GET    | /api/coupons               | Admin    | List all coupons               |
| POST   | /api/coupons               | Admin    | Create coupon                  |
| DELETE | /api/coupons/:id           | Admin    | Delete coupon                  |
| POST   | /api/uploads               | Admin    | Upload product image           |
| GET    | /api/users                 | Admin    | List all users                 |
| DELETE | /api/users/:id             | Admin    | Delete a user                  |

---

## Product Images

Two locations for images:

**1. Static images (bundled with React)**
Path: `frontend/src/assets/images/products/{skincare,makeup,haircare}/`
Import in JSX: `import img from '../assets/images/products/skincare/serum.jpg'`

**2. Admin-uploaded images (runtime)**
Stored: `backend/uploads/products/` (volume mounted — persists across restarts)
Served at: `http://localhost:5000/uploads/products/<filename>`
Or via Nginx proxy: `http://localhost:3000/uploads/products/<filename>`

---

## Sample Coupon Codes

| Code       | Discount | Expiry     |
|------------|----------|------------|
| BLUSH10    | 10%      | 2026-12-31 |
| WELCOME20  | 20%      | 2026-06-30 |
| BEAUTY15   | 15%      | 2026-09-30 |

---

## Local Development (without Docker)

### Backend
```bash
cd backend
npm install
# Set environment variables
export DATABASE_URL=postgres://blush_user:blush_pass@localhost:5432/blush_beauty
export JWT_SECRET=your_super_secret_key
export PORT=5000
npm run dev   # Uses nodemon for hot reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev   # Vite dev server on port 3000 with API proxy
```

---

## Notes

- This is a **student project** — no real payments are processed.
- Payment methods (UPI, card) are simulated mock flows.
- The default admin password hash in `schema.sql` corresponds to `password`.
- All SQL uses PostgreSQL syntax (`SERIAL`, `REFERENCES`, `NOW()`).
- `pg` (node-postgres) is used directly — no ORM.

---

*Built with 💗 by Manvi & Vipan Yadav — BCA Final Year Project*
