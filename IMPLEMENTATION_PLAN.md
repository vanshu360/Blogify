# ✦ Blogify — Implementation Plan

This document outlines the end-to-end implementation details for the Blogify platform.

## 1. Architecture Overview
**Stack:** MERN (MongoDB, Express.js, React 18, Node.js)
**Design Pattern:** Client-Server Architecture
**Authentication:** JWT (JSON Web Tokens) with local storage

## 2. Backend Implementation (Express/Node.js)
### Data Models
- **User:** Username, email, password (hashed via bcrypt), avatar, role, savedPosts (Ref: Post).
- **Post:** Title, content, coverImage (Multer), author (Ref: User), category, likes array (Ref: User).
- **Comment:** Content, author (Ref: User), post (Ref: Post), createdAt.

### Core API Endpoints
- `POST /api/auth/register` & `/api/auth/login` - Handled via `authController`.
- `GET /api/posts` - Fetch feed (supports pagination/search).
- `POST /api/posts` - Create post (with `upload.single('image')` middleware).
- `PUT /api/posts/:id/like` - Toggle like.
- `PUT /api/posts/:id/save` - Toggle save/bookmark.

## 3. Frontend Implementation (React)
### State Management
- `AuthContext`: Manages current logged-in user state and token parsing.
- Axios Interceptors: Automatically attach `Authorization: Bearer <token>` to protected requests.

### Routing & Views
- `/` - Landing Page & Feed
- `/login` & `/register` - Authentication screens
- `/create` - Protected route to draft new blogs
- `/post/:id` - Dynamic post reading view
- `/dashboard` - User dashboard containing analytics, drafts, and saved posts

## 4. UI/UX Strategy
- **Design System:** Indigo/Violet primary gradients with Warm Ivory (`#FCFBF8`) backgrounds (light mode) and Dark Charcoal (`#111111`) backgrounds (dark mode).
- **Minimalism:** Clean interface with glassmorphism effects (`rgba(28,28,28,0.85)`).
- **Animations:** Custom CSS animations (`fadeInUp`, `shimmer`, `float`, `likePopAnimation`).

## 5. Deployment Strategy
- **Backend:** Deployed on Render (Web Service), mapped to `/server`.
- **Frontend:** Deployed on Vercel, mapped to `/client` with `REACT_APP_API_URL` pointing to Render.
- **Database:** MongoDB Atlas serverless cluster.
