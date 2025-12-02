# Deployment Guide

## Prerequisites
- Node.js (v16+)
- MongoDB (Atlas or local)
- Docker (for TURN server)

## 1. Backend Deployment (Render/Railway)

1.  **Push code to GitHub.**
2.  **Create a new Web Service** on Render or Railway.
3.  **Connect your repository** and select the `server` directory as the root.
4.  **Set Build Command:** `npm install && npm run build` (if you have a build script) or just `npm install`.
    *   *Note:* We are using `ts-node-dev` for dev. For production, you should compile TS.
    *   Add `"build": "tsc"` to `server/package.json`.
    *   Update `"start": "node dist/index.js"`.
5.  **Set Start Command:** `npm start`.
6.  **Environment Variables:**
    *   `PORT`: `5000` (or whatever the provider assigns)
    *   `MONGO_URI`: Your MongoDB connection string.
    *   `JWT_SECRET`: A strong secret key.
    *   `CLIENT_URL`: The URL of your deployed frontend.
    *   `NODE_ENV`: `production`

## 2. Frontend Deployment (Vercel/Netlify)

1.  **Push code to GitHub.**
2.  **Create a new Project** on Vercel/Netlify.
3.  **Select the `client` directory** as the root.
4.  **Build Command:** `npm run build` (Vite builds to `dist`).
5.  **Output Directory:** `dist`.
6.  **Environment Variables:**
    *   Vite requires env vars to start with `VITE_`.
    *   You might need to update the socket connection URL in `client/src/context/SocketContext.tsx` and `client/src/pages/Dashboard.tsx` to use an env var like `import.meta.env.VITE_SERVER_URL`.
    *   Set `VITE_SERVER_URL` to your backend URL (e.g., `https://my-api.onrender.com`).

## 3. TURN Server Deployment (DigitalOcean/AWS)

1.  **Provision a VM** (Droplet/EC2).
2.  **Install Docker.**
3.  **Copy the `turn` directory** to the server.
4.  **Build and Run:**
    ```bash
    cd turn
    docker build -t my-turn-server .
    docker run -d --network=host --name turn-server my-turn-server
    ```
5.  **Open Ports:** UDP/TCP 3478, 5349.
6.  **Update Config:**
    *   Edit `turnserver.conf` to set `realm` to your domain or IP.
    *   Update `user` credentials.
7.  **Update Frontend:**
    *   Update `iceServers` config in `client/src/pages/Dashboard.tsx` with your TURN server details:
        ```javascript
        {
          urls: "turn:your-turn-ip:3478",
          username: "test",
          credential: "test123"
        }
        ```

## Local Development

1.  **Backend:**
    ```bash
    cd server
    npm install
    npm run dev
    ```
2.  **Frontend:**
    ```bash
    cd client
    npm install
    npm run dev
    ```
3.  **MongoDB:** Ensure local MongoDB is running.

## Environment Variables Reference

### Backend (`server/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Port for the backend server | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://<user>:<pass>@cluster.mongodb.net/videochat` |
| `JWT_SECRET` | Secret key for JWT signing | `super_secret_key_123` |
| `CLIENT_URL` | URL of the frontend application | `https://my-video-chat.vercel.app` |
| `NODE_ENV` | Environment mode | `production` |

### Frontend (`client/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_SERVER_URL` | URL of the backend API | `https://my-api.onrender.com` |
