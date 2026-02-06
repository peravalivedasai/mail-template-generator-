import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ChatUI from './components/Chat/ChatUI';

// Helper function to check if user is authenticated
const isAuthenticated = () => {
  return !!localStorage.getItem('token'); // Returns true if token exists
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" />;
  }
  return children;
};

// Public Route (Redirects to chat if already logged in)
const PublicRoute = ({ children }) => {
  if (isAuthenticated()) {
    return <Navigate to="/chat" />;
  }
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* If logged in, go to Chat. If not, show Login. */}
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } 
        />
        
        <Route 
          path="/register" 
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          } 
        />

        {/* Protected: Only accessible if logged in */}
        <Route 
          path="/chat" 
          element={
            <ProtectedRoute>
              <ChatUI />
            </ProtectedRoute>
          } 
        />

        {/* Root URL logic */}
        <Route 
          path="/" 
          element={
            isAuthenticated() ? <Navigate to="/chat" /> : <Navigate to="/login" />
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}