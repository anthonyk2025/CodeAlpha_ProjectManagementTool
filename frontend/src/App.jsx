import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthProvider, { useAuth } from './context/AuthContext.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProjectPage from './pages/ProjectPage.jsx';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx'; // ✅ 1. Import the new Footer component

// Private Route component remains the same
function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      {/* ✅ 2. Wrap everything in a div for the sticky footer */}
      <div className="app-wrapper">
        <Navbar />
        
        <main>
          <Routes>
            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/project/:id" element={<PrivateRoute><ProjectPage /></PrivateRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </main>

        {/* ✅ 3. Add the Footer at the end */}
        <Footer />
      </div>
    </AuthProvider>
  );
}