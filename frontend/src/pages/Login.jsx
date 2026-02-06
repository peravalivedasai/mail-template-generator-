import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await login(formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/chat');
    } catch (err) { alert('Invalid credentials'); }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2 className="auth-title">Login</h2>
        <form onSubmit={handleLogin}>
          <input className="input-field" type="email" placeholder="Email" onChange={e => setFormData({...formData, email: e.target.value})} required />
          <input className="input-field" type="password" placeholder="Password" onChange={e => setFormData({...formData, password: e.target.value})} required />
          <button type="submit" className="btn-primary">Login</button>
        </form>
        <p style={{textAlign: 'center', marginTop:'10px'}}>New? <Link to="/register">Create Account</Link></p>
      </div>
    </div>
  );
}