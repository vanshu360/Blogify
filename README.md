# ✦ Blogify — Global Blogging Platform

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-blueviolet?style=for-the-badge)](https://www.mongodb.com/mern-stack)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org)

> A free, universal blogging platform where anyone can register, write, and share articles globally. No paywalls. No barriers.

![Blogify Hero](https://img.shields.io/badge/Status-Live-brightgreen?style=for-the-badge)

---

## 🚀 Features

- **User Authentication** — Register & login with JWT-based security
- **Full CRUD** — Create, read, update, and delete blog posts
- **Image Uploads** — Cover images via Multer (5MB limit, auto-served)
- **Like System** — Toggle likes with animated heart interactions
- **Bookmarks** — Save/Bookmark posts to a dedicated reading list
- **Comments** — Threaded comment section on every post
- **Search** — Real-time search across titles, content, and categories
- **Categories** — 14 built-in categories (Tech, Design, Lifestyle, etc.)
- **Responsive Design** — Mobile-first with breakpoints at 480/768/1024/1280px
- **Premium UI** — Dark glassmorphism theme with smooth animations
- **SEO Ready** — Semantic HTML, meta tags, proper heading hierarchy

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router 6, Axios, Vanilla CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Auth** | JWT (jsonwebtoken) + bcryptjs |
| **Uploads** | Multer (disk storage) |
| **Fonts** | Google Fonts (Inter + Outfit) |

---

## 📁 Project Structure

```
Blogify-main/
├── client/                    # React frontend (CRA)
│   ├── public/index.html      # HTML template + Google Fonts
│   └── src/
│       ├── components/        # Navbar, PostCard, ProtectedRoute, CommentSection
│       ├── contexts/          # AuthContext (React Context + localStorage)
│       ├── pages/             # Home, Login, Register, PostDetail, Create, Edit
│       ├── services/          # api.js (Axios instance + interceptors)
│       ├── App.js             # Routes + layout
│       ├── App.css            # Layout + footer styles
│       ├── index.css          # Global design system (600+ lines)
│       └── index.js           # Entry point
├── server/                    # Express backend
│   ├── config/db.js           # MongoDB connection
│   ├── controllers/           # authController, postController, commentController
│   ├── middleware/             # auth (JWT), upload (Multer)
│   ├── models/                # User, Post, Comment schemas
│   ├── routes/                # auth, posts, comments
│   ├── server.js              # App entry point
│   └── .env                   # Environment variables
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites

- **Node.js** v18+
- **npm** v9+
- **MongoDB Atlas** account (or local MongoDB)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/Blogify-main.git
cd Blogify-main
```

### 2. Set Up the Server

```bash
cd server
npm install
```

Create a `.env` file (or edit the existing one):

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/blogify?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this
PORT=5000
```

Start the server:

```bash
npm run dev     # Development (auto-restart)
npm start       # Production
```npm

### 3. Set Up the Client

```bash
cd client
npm install
npm start
```

The app opens at `http://localhost:3000` and proxies API calls to `http://localhost:5000`.

---

## 🔌 API Reference

### Authentication

| Method |     Endpoint       | Auth | Description |
|--------|--------------------|------|-------------|
| POST | `/api/auth/register` | ✗   |  Register (username, email, password) → JWT + user |
| POST | `/api/auth/login`    | ✗   | Login (email, password) → JWT + user |
| GET | `/api/auth/me`        | ✓   | Get current user profile |
| GET | `/api/auth/saved-posts` | ✓ | Get user's bookmarked posts |

### Posts

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/posts` | ✗ | List all posts (`?search=keyword` supported) |
| GET | `/api/posts/:id` | ✗ | Get single post (with comments) |
| POST | `/api/posts` | ✓ | Create post (multipart: title, content, category, image) |
| PUT | `/api/posts/:id` | ✓ | Update post (owner only) |
| DELETE | `/api/posts/:id` | ✓ | Delete post (owner only) |
| PUT | `/api/posts/:id/like` | ✓ | Toggle like |
| PUT | `/api/posts/:id/save` | ✓ | Toggle save/bookmark post |

### Comments

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/posts/:postId/comments` | ✗ | Get comments for a post |
| POST | `/api/posts/:postId/comments` | ✓ | Add comment to a post |

> **Auth header:** `Authorization: Bearer <JWT_TOKEN>`

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Background | `#111111` (dark charcoal) / `#FCFBF8` (warm ivory) |
| Surface | `#1C1C1C` / `#FFFFFF` with glassmorphism `rgba(28,28,28,0.85)` |
| Primary | `#6366F1` (Indigo) → `#8B5CF6` (Violet) gradient |
| Accent | `#FB7185` (rose), `#FBBF24` (orange), `#34D399` (emerald) |
| Fonts | Inter (body), Outfit (headings) |
| Spacing | 8px grid (4/8/16/24/32/48/64/96) |
| Radius | 8/12/18/26/9999px |
| Animations | fadeInUp, shimmer, float, likePopAnimation |

---

## 🌐 Deployment

### Backend → Render

1. Create a new **Web Service** on [Render](https://render.com)
2. Connect your GitHub repo
3. Set **Root Directory** to `server`
4. **Build Command:** `npm install`
5. **Start Command:** `npm start`
6. Add environment variables (`MONGO_URI`, `JWT_SECRET`, `PORT`)

### Frontend → Vercel

1. Create a new project on [Vercel](https://vercel.com)
2. Connect your GitHub repo
3. Set **Root Directory** to `client`
4. **Build Command:** `npm run build`
5. **Output Directory:** `build`
6. Add environment variable: `REACT_APP_API_URL=https://your-render-url.onrender.com`

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ using the MERN Stack<br>
  <strong>✦ Blogify</strong> — Write. Share. Inspire.
</p>
