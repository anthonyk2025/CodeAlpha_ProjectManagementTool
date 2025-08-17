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

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/notifications', notificationRoutes);

// Socket auth (JWT) & rooms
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
