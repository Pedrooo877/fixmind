import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import UserHome from './pages/UserHome';
import TechRegister from './pages/TechRegister';
import TechDashboard from './pages/TechDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <Router>
      <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: '"Inter", system-ui, sans-serif' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/usuario" element={<UserHome />} />
          <Route path="/tech/registro" element={<TechRegister />} />
          <Route path="/tech/dashboard" element={<TechDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}