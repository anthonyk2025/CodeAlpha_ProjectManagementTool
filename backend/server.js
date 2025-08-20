import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import taskRoutes from './routes/tasks.js';
import commentRoutes from './routes/comments.js';
import notificationRoutes from './routes/notifications.js';
import { authSocketMiddleware } from './middleware/auth.js';

// --- NEW IMPORTS FOR DEPLOYMENT ---
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
  }
});

// Attach IO to app
app.set('io', io);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/notifications', notificationRoutes);

// ================= DEPLOYMENT CODE START =================

// This is the ES Module equivalent of __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// This block will only run in production
if (process.env.NODE_ENV === 'production') {
  // 1. Serve the static frontend build files from the 'dist' folder
  app.use(express.static(path.join(__dirname, '..', 'frontend', 'dist')));

  // 2. For any request that is not an API route, send the 'index.html' file.
  // This allows React Router to handle the routing on the client side.
  app.get('*', (req, res) =>
    res.sendFile(path.resolve(__dirname, '..', 'frontend', 'dist', 'index.html'))
  );
}

// ================= DEPLOYMENT CODE END ===================

// Socket auth (JWT) & rooms (This comes AFTER the deployment code)
io.use(authSocketMiddleware);
io.on('connection', (socket) => {
  // client should emit 'joinProject' with projectId
  socket.on('joinProject', (projectId) => {
    if (projectId) {
      socket.join(`project:${projectId}`);
    }
  });
  socket.on('leaveProject', (projectId) => {
    socket.leave(`project:${projectId}`);
  });
});

const PORT = process.env.PORT || 4000;
connectDB().then(() => {
  server.listen(PORT, () => console.log(`API running on :${PORT}`));
}).catch((e) => {
  console.error(e);
  process.exit(1);
});