# EcoFleet Deployment Guide

This guide covers deploying EcoFleet to **Netlify** (frontend) and **Railway** or **Render** (backend).

## Prerequisites

- [Git](https://git-scm.com/) installed
- [Node.js](https://nodejs.org/) (v18+) installed
- [Netlify](https://netlify.com/) account
- [Railway](https://railway.app/) or [Render](https://render.com/) account
- [Firebase](https://firebase.google.com/) project with Firestore enabled

---

## Part 1: Backend Deployment (Railway/Render)

### Option A: Deploy to Railway

1. **Push your code to GitHub**

   ```bash
   cd ecofleet
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/ecofleet.git
   git push -u origin main
   ```

2. **Create a Railway project**
   - Go to [Railway](https://railway.app/) and sign in
   - Click "New Project" → "Deploy from GitHub repo"
   - Select your `ecofleet` repository
   - Choose the `backend` directory as the root

3. **Configure environment variables**
   - In Railway dashboard, go to your service's "Variables" tab
   - Add the following variables:
     ```
     FIREBASE_PROJECT_ID=your-project-id
     FIREBASE_PRIVATE_KEY=your-private-key
     FIREBASE_CLIENT_EMAIL=your-client-email
     ```
   - Get these from Firebase Console → Project Settings → Service Accounts

4. **Deploy**
   - Railway will automatically detect the `start` script in `backend/package.json`
   - Click "Deploy" to start the deployment
   - Once deployed, note your backend URL (e.g., `https://ecofleet-backend.railway.app`)

### Option B: Deploy to Render

1. **Push your code to GitHub** (same as above)

2. **Create a Web Service on Render**
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - Click "New" → "Web Service"
   - Connect your GitHub repository
   - Set the root directory to `backend`
   - Build command: `npm install`
   - Start command: `node src/server.js`

3. **Configure environment variables**
   - In the "Environment Variables" section, add:
     ```
     FIREBASE_PROJECT_ID=your-project-id
     FIREBASE_PRIVATE_KEY=your-private-key
     FIREBASE_CLIENT_EMAIL=your-client-email
     ```

4. **Deploy**
   - Click "Create Web Service"
   - Wait for the build to complete
   - Note your backend URL (e.g., `https://ecofleet-backend.onrender.com`)

---

## Part 2: Frontend Deployment (Netlify)

### Option A: Deploy via Netlify Dashboard

1. **Push your code to GitHub** (if not already done)

2. **Connect to Netlify**
   - Go to [Netlify](https://netlify.com/) and sign in
   - Click "Add new site" → "Import an existing project"
   - Select your GitHub repository
   - Set the base directory to `frontend`

3. **Configure build settings**
   - Build command: `npm run build`
   - Publish directory: `build`
   - Node version: `18`

4. **Set environment variables**
   - Go to "Site settings" → "Environment variables"
   - Add:
     ```
     REACT_APP_API_URL=https://your-backend-url.railway.app/api
     ```
   - Replace with your actual backend URL from Part 1

5. **Deploy**
   - Click "Deploy site"
   - Wait for the build to complete
   - Your site will be live at `https://your-site-name.netlify.app`

### Option B: Deploy via Netlify CLI

1. **Install Netlify CLI**

   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**

   ```bash
   netlify login
   ```

3. **Deploy frontend**

   ```bash
   cd frontend
   netlify deploy --prod --dir=build
   ```

4. **Set environment variables**
   ```bash
   netlify env:set REACT_APP_API_URL https://your-backend-url.railway.app/api
   ```

---

## Part 3: Firebase Setup

1. **Create a Firebase project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project" and follow the setup steps

2. **Enable Firestore Database**
   - In Firebase Console, go to "Firestore Database"
   - Click "Create database"
   - Choose "Start in test mode" for development (or production mode for production)

3. **Get service account credentials**
   - Go to "Project Settings" → "Service accounts"
   - Click "Generate new private key"
   - Copy the values to your backend `.env` file

---

## Part 4: Verify Deployment

1. **Check backend health**

   ```
   curl https://your-backend-url.railway.app/api/health
   ```

   Expected response:

   ```json
   { "status": "healthy", "service": "ecofleet-backend", "timestamp": "..." }
   ```

2. **Check frontend**
   - Visit your Netlify URL
   - The app should load without errors
   - Check browser console for any API errors

---

## Troubleshooting

### CORS Errors

If you see CORS errors in the browser console:

- Make sure your backend allows requests from your Netlify domain
- Update the `cors` configuration in `backend/src/server.js`:
  ```javascript
  app.use(
    cors({
      origin: ["https://your-site.netlify.app", "http://localhost:3000"],
    }),
  );
  ```

### API Not Reaching Backend

- Verify `REACT_APP_API_URL` is set correctly in Netlify
- Make sure your backend URL ends with `/api`
- Check that your backend is running and accessible

### Firebase Connection Issues

- Verify all Firebase environment variables are set
- Check that Firestore is enabled in Firebase Console
- Ensure your Firebase private key is correctly formatted (with `\n` for newlines)

---

## Environment Variables Summary

### Backend (Railway/Render)

| Variable                | Description                                   |
| ----------------------- | --------------------------------------------- |
| `PORT`                  | Server port (auto-set by platform)            |
| `FIREBASE_PROJECT_ID`   | Your Firebase project ID                      |
| `FIREBASE_PRIVATE_KEY`  | Firebase private key (with `\n` for newlines) |
| `FIREBASE_CLIENT_EMAIL` | Firebase service account email                |

### Frontend (Netlify)

| Variable            | Description                                               |
| ------------------- | --------------------------------------------------------- |
| `REACT_APP_API_URL` | Backend API URL (e.g., `https://backend.railway.app/api`) |
| `NODE_VERSION`      | Node.js version (18)                                      |

---

## Quick Deploy Commands

```bash
# Clone and setup
git clone https://github.com/yourusername/ecofleet.git
cd ecofleet

# Backend setup
cd backend
cp .env.example .env
# Edit .env with your Firebase credentials
npm install

# Frontend setup
cd ../frontend
cp .env.example .env
# Edit .env with your backend URL
npm install

# Local development
cd backend && npm run dev  # Terminal 1
cd frontend && npm start   # Terminal 2
```


