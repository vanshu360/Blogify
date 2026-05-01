# ✦ Blogify — Essential Commands

This document contains all necessary commands for local development, testing, and deployment.

## 1. Local Development

### Starting the Backend
```bash
cd server
npm install
npm run dev
```
*(Runs on `http://localhost:5000`)*

### Starting the Frontend
```bash
cd client
npm install
npm start
```
*(Runs on `http://localhost:3000`)*

## 2. Testing & Quality Assurance
Run standard tests:
```bash
npm run test
```

## 3. Database Management
To seed initial data (if configured):
```bash
cd server
npm run seed
```

## 4. Build & Deployment

### Building Frontend for Production
```bash
cd client
npm run build
```
*(Outputs optimized static assets to `client/build`)*

### Deploying to Render (Backend)
```bash
# Push latest changes to GitHub main branch
git add .
git commit -m "Deploying latest backend updates"
git push origin main
# Render automatically rebuilds from the branch
```
