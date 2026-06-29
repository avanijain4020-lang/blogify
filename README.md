# Blogify - Premium Full-Stack Blogging Platform

<div align="center">

[![GitHub Repo](https://img.shields.io/badge/GitHub-avanijain4020--lang%2Fblogify-blue?style=for-the-badge&logo=github)](https://github.com/avanijain4020-lang/blogify)
[![Live Demo](https://img.shields.io/badge/🌐%20Live%20Demo-Visit%20Site-success?style=for-the-badge)](https://avanijain4020-lang.github.io/blogify)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)

### 🌐 [https://avanijain4020-lang.github.io/blogify](https://avanijain4020-lang.github.io/blogify)

</div>

---

Blogify is a production-ready, full-stack blogging platform that features user authentication, a markdown-supported blog post editor, real-time comment threads, article searches, category filtering, a post-liking system, automated reading time calculation, email notifications, and a dedicated admin dashboard for user and content moderation.

Built using **React (TypeScript + Tailwind CSS + Framer Motion)** for a sleek SaaS style glassmorphic visual aesthetic and **Node.js (Express + MongoDB + Mongoose)** for a secure, MVC-architected backend.


---

## Folder Structure

```
blog-platform/
├── backend/
│   ├── src/
│   │   ├── config/          # DB config, email config
│   │   ├── controllers/     # Auth, Blog, Comment, Admin controllers
│   │   ├── middleware/      # Auth, upload, validation, error handler
│   │   ├── models/          # User, Blog, Comment
│   │   ├── routes/          # API Route definitions
│   │   ├── services/        # Email, markdown parsing, stats services
│   │   ├── utils/           # JWT, helpers
│   │   └── index.js         # Entry point
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # UI components (Navbar, Footer, ProtectedRoute)
    │   ├── context/         # AuthContext
    │   ├── hooks/           # Custom React hooks (useAuth)
    │   ├── pages/           # Landing, Login, Register, Feed, Details, Create, Dashboard, Admin
    │   ├── services/        # API Axios client
    │   ├── App.tsx
    │   ├── index.css
    │   └── main.tsx
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    └── vite.config.ts
```

---

## Database Design

### User Model
- `username`: String (Unique, min length 3)
- `email`: String (Unique, validated format)
- `password`: String (Hashed using bcryptjs)
- `profileImage`: String (Relative path to uploaded file or avatar URL)
- `bio`: String (Optional user description)
- `role`: String (Enum: `['user', 'admin']`, defaults to `user`)
- `createdAt` & `updatedAt` (Timestamps)

### Blog Model
- `title`: String (Required)
- `content`: String (Markdown text content)
- `image`: String (Cover image filepath or URL)
- `category`: String (Category name)
- `author`: ObjectId ref User (Author linking)
- `likes`: Array of User ObjectIds (Liking tracking)
- `readingTime`: Number (Auto-calculated in minutes on write)
- `createdAt` & `updatedAt` (Timestamps)

### Comment Model
- `blogId`: ObjectId ref Blog (Blog reference)
- `userId`: ObjectId ref User (Comment author reference)
- `commentText`: String (Comment text content)
- `createdAt` (Timestamp)

---

## API Endpoints

### Auth Endpoints
- `POST /api/auth/register` - Register new user (Supports avatar image upload)
- `POST /api/auth/login` - Login user (Returns JWT and profile details)
- `GET /api/auth/profile` - Retrieve current user profile (JWT protected)
- `PUT /api/auth/profile` - Update user bio, avatar, or password (JWT protected)

### Blog Endpoints
- `GET /api/blogs` - Get posts with pagination, category filter, regex searches, and sorting
- `GET /api/blogs/:id` - Get blog by ID (Populated author details)
- `POST /api/blogs` - Create post (JWT protected, cover image upload, auto-read-time)
- `PUT /api/blogs/:id` - Update post details (JWT protected, Owner/Admin only)
- `DELETE /api/blogs/:id` - Delete post and all its comments (JWT protected, Owner/Admin only)
- `POST /api/blogs/:id/like` - Toggle like/unlike status (JWT protected)

### Comment Endpoints
- `POST /api/comments` - Create comment on a blog post (JWT protected, triggers email alert to author)
- `GET /api/comments/:blogId` - Get comment list for a blog post
- `DELETE /api/comments/:id` - Delete comment (JWT protected, Commenter/Blog Author/Admin only)

### Admin Endpoints
- `GET /api/admin/stats` - Platform stats (Admin only)
- `GET /api/admin/users` - Retrieve all users (Admin only)
- `DELETE /api/admin/users/:id` - Delete user, cascading delete of all their posts/comments (Admin only)

---

## Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org) (v18+ recommended)
- [MongoDB](https://www.mongodb.com) (Local community server or Atlas Cloud URL)

### 1. Database & Backend Configuration
1. Ensure your MongoDB service is running locally (`mongodb://127.0.0.1:27017/blog-platform`) or prepare your Atlas URI.
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```
3. Initialize the environment variables by creating `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/blog-platform
   JWT_SECRET=supersecretjwtkey123!@#
   NODE_ENV=development

   # For Email Notifications (Mocked or real)
   SMTP_HOST=smtp.mailtrap.io
   SMTP_PORT=2525
   SMTP_USER=mock_user
   SMTP_PASS=mock_pass
   FROM_EMAIL=noreply@blogify.com
   ```
4. Run npm install and start the server:
   ```bash
   npm install
   npm run dev
   ```
   The server will start on port `5000` (e.g. `http://localhost:5000`).

### 2. Frontend Configuration
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Run install and start the Vite dev server:
   ```bash
   npm install --legacy-peer-deps
   npm run dev
   ```
   The frontend will start on port `5173` (e.g. `http://localhost:5173`).

---

## Security Features
- **Bcrypt Password Hashing**: Hashed before persistence in MongoDB.
- **JWT Protection**: Secure signed tokens verified via authorization header middleware.
- **Role Guarding**: Admin controllers restricted with custom middleware checker.
- **Input Filtering & Validations**: Managed server-side via custom checks, and client-side via react-hook-form.
- **File Validation**: Upload middleware checks image file size (<5MB) and mimetypes (JPEG/PNG/WEBP).

---

## Deployment Guide

### Backend (Node.js/Express)
1. Deploy to hosting platforms like **Render**, **Heroku**, or **DigitalOcean**.
2. Configure your environment variables on the provider settings (e.g., set `NODE_ENV=production` and map `MONGODB_URI` to a cloud MongoDB instance like Atlas).
3. Ensure the `PORT` variable is set dynamically (i.e. `process.env.PORT`).

### Frontend (React/Vite)
1. Deploy to static hosting solutions like **Vercel**, **Netlify**, or **GitHub Pages**.
2. Ensure you build the production assets:
   ```bash
   npm run build
   ```
3. Set the environment variable `VITE_API_URL` to point to your live backend domain (e.g. `https://your-api-domain.com/api`).
