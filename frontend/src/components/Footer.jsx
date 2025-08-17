import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-content">
        <div>
          &copy; {new Date().getFullYear()} KanbanPro. All rights reserved.
        </div>
        <nav className="footer-links">
          <Link to="#">Privacy Policy</Link>
          <Link to="#">Terms of Service</Link>
          <Link to="#">Contact</Link>
        </nav>
      </div>
    </footer>
  );
}