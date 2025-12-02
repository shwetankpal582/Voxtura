# 🚀 Deployment Guide: VideoChat App

This guide will walk you through deploying your full-stack application.
- **Frontend**: Vercel (Free, fast, great for React/Vite)
- **Backend**: Render (Free tier available, supports Node.js + WebSockets)
- **Database**: MongoDB Atlas (Cloud)

---

## 📋 Prerequisites

1.  **GitHub Account**: Your code must be pushed to a GitHub repository.
2.  **Vercel Account**: Sign up at [vercel.com](https://vercel.com).
3.  **Render Account**: Sign up at [render.com](https://render.com).
4.  **MongoDB Atlas**: You should have your connection string ready (starts with `mongodb+srv://...`).

---

## 🛠️ Step 1: Prepare Your Code (Already Done)

I have already updated your `server/package.json` to include the necessary `build` and `start` scripts.
- **Build Command**: `npm run build` (Compiles TypeScript to JavaScript)
- **Start Command**: `npm start` (Runs the compiled code)

**Action Required:**
1.  Open your terminal.
2.  Commit and push these changes to GitHub:
    ```bash
    git add .
    git commit -m "Prepare for deployment"
    git push origin main
    ```

---

## ☁️ Step 2: Deploy Backend (Render)

Since your app uses **Socket.io (WebSockets)**, it needs a server that stays running. Vercel Serverless functions time out and kill WebSocket connections, so we use **Render**.

1.  **Go to Dashboard**: Log in to [dashboard.render.com](https://dashboard.render.com).
2.  **New Web Service**: Click **"New +"** -> **"Web Service"**.
3.  **Connect GitHub**: Select "Build and deploy from a Git repository" and click **"Next"**.
4.  **Select Repo**: Find your `VideoChat_Antigravity` repository and click **"Connect"**.
5.  **Configure Service**:
    -   **Name**: `videochat-server` (or similar)
    -   **Region**: Choose the one closest to you (e.g., Singapore, Frankfurt).
    -   **Branch**: `main`
    -   **Root Directory**: `server` (IMPORTANT: Type `server` here)
    -   **Runtime**: `Node`
    -   **Build Command**: `npm install && npm run build`
    -   **Start Command**: `npm start`
    -   **Instance Type**: `Free`
6.  **Environment Variables**:
    Scroll down to "Environment Variables" and add these:
    -   `NODE_ENV`: `production`
    -   `MONGO_URI`: `your_mongodb_connection_string_here`
    -   `JWT_SECRET`: `your_secret_key_here`
    -   `CLIENT_URL`: `https://your-frontend-name.vercel.app` (You will update this later after deploying frontend, for now put `*` or leave it blank if you want to test without CORS first, but `*` is unsafe for prod). **Recommendation:** Put `*` temporarily.
7.  **Deploy**: Click **"Create Web Service"**.

**Wait for it to finish.** Once deployed, Render will give you a URL like `https://videochat-server.onrender.com`. **Copy this URL.**

---

## 🌐 Step 3: Deploy Frontend (Vercel)

1.  **Go to Dashboard**: Log in to [vercel.com/dashboard](https://vercel.com/dashboard).
2.  **Add New**: Click **"Add New..."** -> **"Project"**.
3.  **Import Git Repo**: Find your repo and click **"Import"**.
4.  **Configure Project**:
    -   **Framework Preset**: Vite (should be auto-detected).
    -   **Root Directory**: Click "Edit" and select `client`.
5.  **Environment Variables**:
    Expand the "Environment Variables" section.
    -   **Key**: `VITE_SERVER_URL`
    -   **Value**: `https://videochat-server.onrender.com` (Paste the Render URL from Step 2).
6.  **Deploy**: Click **"Deploy"**.

Vercel will build your site. Once done, you will get a domain like `https://videochat-client.vercel.app`.

---

## 🔗 Step 4: Final Connection

Now that you have the Frontend URL:

1.  Go back to **Render Dashboard** -> Your Web Service -> **Environment**.
2.  Edit `CLIENT_URL` and set it to your new Vercel URL (e.g., `https://videochat-client.vercel.app`).
3.  **Save Changes**. Render will automatically restart the server.

---

## ✅ Done!

Your app is now live.
- **Frontend**: Hosted on Vercel (Global CDN, fast loading).
- **Backend**: Hosted on Render (Handles API & WebSockets).
- **Database**: Hosted on MongoDB Atlas.
