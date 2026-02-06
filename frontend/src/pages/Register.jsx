import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register, verifyOtp } from '../services/api';

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // Step 1: Signup, Step 2: OTP
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(formData);
      setStep(2); // Move to OTP step
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Try a different email.');
    }
    setLoading(false);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await verifyOtp({ email: formData.email, otp });
      alert('Account verified! Please login.');
      navigate('/login');
    } catch (err) {
      setError('Invalid OTP. Please check your email.');
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2 className="auth-title">
          {step === 1 ? 'Create Account' : 'Verify Email'}
        </h2>
        
        {error && <p style={{ color: 'red', textAlign: 'center', fontSize: '0.9rem' }}>{error}</p>}

        {step === 1 ? (
          // Step 1: Sign Up Form
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input 
              className="input-field" 
              placeholder="Full Name" 
              required 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})} 
            />
            <input 
              className="input-field" 
              type="email" 
              placeholder="Email" 
              required 
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})} 
            />
            <input 
              className="input-field" 
              type="password" 
              placeholder="Password" 
              required 
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})} 
            />
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Sending OTP...' : 'Get OTP'}
            </button>
            <p style={{ textAlign: 'center', marginTop: '10px' }}>
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </form>
        ) : (
          // Step 2: OTP Form
          <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <p style={{ textAlign: 'center', color: '#666', fontSize: '0.9rem' }}>
              Enter the code sent to <br/><strong>{formData.email}</strong>
            </p>
            
            <input 
              className="input-field" 
              type="text" 
              placeholder="Enter 6-digit OTP" 
              required 
              maxLength={6}
              autoComplete="off" /* Prevents browser from filling email here */
              value={otp}        /* Forces the box to show only what you type */
              onChange={e => setOtp(e.target.value)}
              style={{ textAlign: 'center', letterSpacing: '5px', fontSize: '1.2rem' }}
            />
            
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & Register'}
            </button>
            
            <button 
              type="button" 
              onClick={() => { setStep(1); setError(''); }} 
              style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '0.8rem', textDecoration: 'underline' }}
            >
              Wrong email? Go back
            </button>
          </form>
        )}
      </div>
    </div>
  );
}