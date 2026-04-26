# ⚡ IronStack — MERN Supplement Store

A full-stack e-commerce application for supplement products, built with **MongoDB, Express, React, Node.js**.

---

## 🗂️ Project Structure

```
supplement-store/
├── package.json              ← Root scripts (runs both server + client)
│
├── server/                   ← Express + Node.js API
│   ├── index.js              ← Entry point + MongoDB connection
│   ├── .env.example          ← Environment variable template
│   ├── models/
│   │   ├── User.js           ← User schema (auth, roles, address)
│   │   ├── Product.js        ← Product schema (reviews, nutrition)
│   │   └── Order.js          ← Order schema (items, shipping, status)
│   ├── routes/
│   │   ├── auth.js           ← Register, login, profile update
│   │   ├── products.js       ← CRUD, search, filters, reviews, seed
│   │   ├── cart.js           ← Add, update quantity, clear
│   │   └── orders.js         ← Place order, list, detail, admin status
│   └── middleware/
│       └── auth.js           ← JWT protect + admin guard
│
└── client/                   ← React frontend
    └── src/
        ├── App.js            ← Router, providers, protected routes
        ├── index.js          ← React DOM entry point
        ├── index.css         ← Global design system (CSS variables)
        ├── utils/
        │   └── api.js        ← Axios instance with JWT interceptor
        ├── context/
        │   ├── AuthContext.js   ← Login, register, logout state
        │   └── CartContext.js   ← Cart state synced with backend
        ├── components/
        │   ├── Navbar.js        ← Sticky nav, search, cart badge, user menu
        │   ├── Footer.js        ← Site footer
        │   ├── CartDrawer.js    ← Slide-in cart panel
        │   └── ProductCard.js   ← Product grid card
        └── pages/
            ├── Home.js          ← Hero, categories, featured, bestsellers
            ├── Shop.js          ← Product catalog with filters + pagination
            ├── ProductDetail.js ← Images, specs, flavors, reviews
            ├── Auth.js          ← Login + Register forms
            ├── Checkout.js      ← Shipping address + payment + order total
            ├── Orders.js        ← Order history + order detail w/ tracker
            ├── Profile.js       ← Edit name + default address
            └── Admin.js         ← Manage products (CRUD) + order statuses
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local or [MongoDB Atlas](https://cloud.mongodb.com))

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd supplement-store
npm run install-all
```

### 2. Configure environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/supplement-store
JWT_SECRET=your_super_secret_key_change_this_in_production
CLIENT_URL=http://localhost:3000
```

### 3. Start development servers

```bash
# From root directory — starts both backend and frontend
npm run dev
```

- **Backend** → http://localhost:5000
- **Frontend** → http://localhost:3000

### 4. Seed sample products

```bash
curl -X POST http://localhost:5000/api/products/seed/data
```

Or open in browser: `http://localhost:5000/api/products/seed/data` (POST via Postman/Thunder Client)

---

## 📡 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Sign in, returns JWT |
| GET | `/api/auth/me` | ✅ | Get current user |
| PUT | `/api/auth/profile` | ✅ | Update name/address |

### Products
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/products` | — | List with filters |
| GET | `/api/products/:id` | — | Single product |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| POST | `/api/products/:id/reviews` | ✅ | Add review |
| POST | `/api/products/seed/data` | — | Seed sample data |

**Product query params:**
```
?category=protein
?search=whey
?brand=optimum
?minPrice=500&maxPrice=3000
?sort=price_asc|price_desc|rating|newest
?featured=true
?page=1&limit=12
```

### Cart
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/cart` | ✅ | Get user cart |
| POST | `/api/cart/add` | ✅ | Add item |
| PUT | `/api/cart/update` | ✅ | Update quantity (0 = remove) |
| DELETE | `/api/cart/clear` | ✅ | Clear cart |

### Orders
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/orders` | ✅ | Place order |
| GET | `/api/orders/myorders` | ✅ | User's orders |
| GET | `/api/orders/:id` | ✅ | Order detail |
| GET | `/api/orders` | Admin | All orders |
| PUT | `/api/orders/:id/status` | Admin | Update status |

---

## 🎨 Design System

The app uses a dark theme defined in `client/src/index.css` via CSS variables:

```css
--black: #0a0a0a       /* Page background */
--dark: #111214        /* Navbar / footer */
--card: #1a1c1f        /* Cards */
--border: #2a2d32      /* Borders */
--accent: #ff4d1c      /* Orange CTA color */
--text: #e8eaed        /* Primary text */
--text-dim: #8a8f96    /* Secondary text */
--green: #22c55e       /* Success */
--yellow: #eab308      /* Stars / warnings */
```

Fonts: **Bebas Neue** (headings) + **DM Sans** (body)

---

## 🔐 Creating an Admin User

After registering normally, update the user role directly in MongoDB:

```js
// In MongoDB shell or Compass
db.users.updateOne(
  { email: "your@email.com" },
  { $set: { role: "admin" } }
)
```

Admin users get access to `/admin` which shows:
- Product management (create, edit, delete)
- Order management (view all, update status)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, CSS Modules |
| State | React Context API (Auth + Cart) |
| HTTP | Axios with JWT interceptors |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT + bcryptjs |
| UI Feedback | react-hot-toast |
| Icons | react-icons (Feather) |
| Dev Tools | nodemon, concurrently |

---

## 📦 Available Scripts

From the **root** directory:
```bash
npm run dev          # Start both server + client (requires concurrently)
npm run server       # Start backend only
npm run client       # Start frontend only
npm run install-all  # Install all dependencies
```

From **server/**:
```bash
npm start            # Production start
npm run dev          # Dev with nodemon auto-reload
```

From **client/**:
```bash
npm start            # Dev server at localhost:3000
npm run build        # Production build
```

---

## 🌐 Deployment

### Backend (Railway / Render / Heroku)
1. Set environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`
2. Entry point: `server/index.js`
3. Start command: `node index.js`

### Frontend (Vercel / Netlify)
1. Build command: `npm run build`
2. Output directory: `build`
3. Set `REACT_APP_API_URL` to your deployed backend URL

### Full-stack on one server
```js
// Add to server/index.js before routes
const path = require('path');
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
}
```

---

## ✨ Features Summary

- 🔐 JWT authentication with bcrypt hashing
- 🛒 Persistent cart stored in MongoDB
- 🔍 Product search, category filter, price range, sort
- ⭐ Product reviews and star ratings
- 📦 Full order lifecycle (pending → processing → shipped → delivered)
- 👤 User profile with default address
- 🛡️ Admin panel: product CRUD + order status management
- 📱 Fully responsive mobile design
- 🎨 Dark theme with orange accent design system
- 🔔 Toast notifications for all actions
