# LuxeBite - Premium Food Ordering Experience

A sophisticated food ordering application built with Node.js/Express + MySQL backend and React + Vite frontend, featuring a Midnight Gourmet theme with premium design aesthetics.

## 🌟 Features

- **Premium Design**: Midnight Gourmet theme with gold accents
- **Elegant UX**: Clean, modern interface with smooth transitions
- **Restaurant Discovery**: Curated search and browsing experience
- **Seamless Ordering**: Intuitive cart and checkout process
- **Restaurant Management**: Complete dashboard for restaurant owners
- **Real-time Tracking**: Live order status updates

## 🏗️ Architecture Changes

### Backend (Node.js + Express + MySQL + Sequelize)
- **Database**: MySQL with Sequelize ORM for robust data management
- **Language**: Plain JavaScript (.js) for maximum compatibility
- **Models**: User, Restaurant, MenuItem, Order with proper relationships
- **Authentication**: Auth0 integration with JWT validation
- **Payment**: Stripe integration for premium checkout processing
- **File Storage**: Cloudinary for high-quality restaurant images

### Frontend (React + Vite + Custom CSS)
- **Language**: Plain JavaScript (.jsx) for clean, maintainable code
- **Styling**: Custom Midnight Gourmet theme with CSS variables
- **State Management**: React Query for efficient server state handling
- **Routing**: React Router with protected routes
- **Authentication**: Auth0 React SDK for seamless login
- **UI Components**: Custom components with Radix UI primitives

## 📁 Project Structure

```
luxebite-app/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Express controllers
│   │   ├── models/          # Sequelize models
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Custom middleware
│   │   ├── db.js           # Database configuration
│   │   └── index.js        # Server entry point
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/            # API service layer
    │   ├── auth/           # Authentication components
    │   ├── components/     # Reusable UI components
    │   ├── layouts/        # Layout components
    │   ├── pages/          # Page components
    │   ├── lib/            # Utility functions
    │   └── App.jsx         # Main app component
    ├── package.json
    └── .env.example
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MySQL Server
- Auth0 account
- Stripe account
- Cloudinary account

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create database**
   ```sql
   CREATE DATABASE order_eat_app;
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your actual values:
   - Database credentials
   - Auth0 configuration
   - Stripe keys
   - Cloudinary credentials

5. **Start the server**
   ```bash
   npm run dev
   ```
   Server will run on `http://localhost:7000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your Auth0 domain and client ID.

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

## 📋 API Endpoints

### User Management
- `GET /api/my/user` - Get current user profile
- `POST /api/my/user` - Create user profile
- `PUT /api/my/user` - Update user profile

### Restaurant Management
- `GET /api/my/restaurant` - Get user's restaurant
- `POST /api/my/restaurant` - Create restaurant
- `PUT /api/my/restaurant` - Update restaurant
- `GET /api/restaurant/search/:city` - Search restaurants by city
- `GET /api/restaurant/:id` - Get restaurant details

### Order Management
- `POST /api/order/checkout` - Create checkout session
- `GET /api/order` - Get user orders
- `POST /api/order/checkout/webhook` - Stripe webhook

## 🎯 Features

### Customer Features
- Browse restaurants by city
- View restaurant details and menus
- Add items to cart and place orders
- Track order status
- Manage user profile

### Restaurant Owner Features
- Create and manage restaurant profile
- Add/edit menu items
- Set delivery options and pricing
- Manage restaurant images

### Admin Features
- User authentication via Auth0
- Secure API endpoints
- Payment processing via Stripe
- Image upload via Cloudinary

## 🔧 Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **ORM**: Sequelize
- **Authentication**: Auth0
- **Payment**: Stripe
- **File Storage**: Cloudinary
- **Validation**: Express Validator

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Custom Midnight Gourmet CSS
- **Routing**: React Router
- **State Management**: React Query
- **Authentication**: Auth0 React SDK
- **UI Components**: Radix UI + Custom Components

## 🛠️ Development Scripts

### Backend
```bash
npm run dev          # Start development server with nodemon
npm run stripe       # Start Stripe webhook listener
npm run build        # Build for production
npm start           # Start production server
```

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## 📝 Notes

- LuxeBite uses Auth0 for authentication - you'll need to configure your Auth0 application
- Stripe webhook URL should be set to `http://localhost:7000/api/order/checkout/webhook`
- Database tables are automatically created/updated on server start using Sequelize sync
- The application uses plain JavaScript for maximum compatibility and maintainability
- The frontend features a custom Midnight Gourmet theme with premium aesthetics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

---

**LuxeBite** - Premium Food Ordering Experience 🍽️✨
