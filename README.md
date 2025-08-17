# Kanban Pro (Trello/Asana-like)

A full-stack project management app with:
- Auth (JWT)
- Projects & Kanban boards (To Do, In Progress, Done)
- Tasks with assignees, due dates, labels, attachments (stub), and progress
- Comments & in-task chat
- Notifications
- Real-time updates via WebSockets (Socket.IO)
- Stack: React (Vite) + Node.js/Express + MongoDB (Mongoose)
- Plain JavaScript + HTML + CSS (no UI libs) for a clean, professional look

## Quick Start

### 1) Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 2) Backend
```bash
cd backend
cp .env.example .env   # then edit values
npm install
npm run dev            # or: npm start
```
Backend runs on `http://localhost:4000` by default.

### 3) Frontend
```bash
cd ../frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` (Vite default). It expects the backend at `http://localhost:4000`.

### 4) Login / Register
- Register a new user
- Login -> JWT stored in `localStorage`
- Protected routes redirect to `/login` if not authenticated

### 5) Real-time
- Users join project-specific Socket.IO rooms
- New/updated tasks, and new comments broadcast instantly
- Notifications appear in the top-right bell

## Scripts
- Backend: `npm run dev` (nodemon), `npm start`
- Frontend: `npm run dev`, `npm run build`, `npm run preview`

## Notes
- This is a minimal but complete reference implementation you can extend: attachments, custom columns, role-based permissions, etc.
- Code favors clarity over micro-optimizations.
```

