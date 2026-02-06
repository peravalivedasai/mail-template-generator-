import React, { useState, useEffect } from 'react';
import { sendEmail } from '../../services/api';
import './AppPasswordModal.css';

export default function AppPasswordModal({ templateId, onClose }) {
  const [formData, setFormData] = useState({ 
    fromEmail: '', 
    recipient: '', 
    appPassword: '', 
    subject: '',
    mode: 'single' 
  });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.email) setFormData(prev => ({ ...prev, fromEmail: user.email }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus('Sending...');

    try {
      const response = await sendEmail({ ...formData, templateId });
      setStatus(response.data.message || 'Success!');
      setTimeout(onClose, 2500);
    } catch (err) {
      console.error(err);
      setStatus(err.response?.data?.error || 'Error: Check credentials');
    }
    setLoading(false);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        
        {/* --- PERMANENT NOTE BOX --- */}
        <div className="note-box">
          <strong>Important:</strong> If a recipient email address does not exist, you will receive a <em>"Delivery Status Notification (Failure)"</em> email in your own inbox.
        </div>
        {/* -------------------------- */}

        <h3>Send Email</h3>
        
        <form onSubmit={handleSubmit} className="modal-form">
          
          <label className="input-label">Your Email</label>
          <input 
            className="input-field" 
            placeholder="yourname@gmail.com" 
            value={formData.fromEmail} 
            onChange={e => setFormData({...formData, fromEmail: e.target.value})} 
            required 
          />

          <label className="input-label">Recipients</label>
          <input 
            className="input-field" 
            placeholder="person1@test.com, person2@test.com" 
            value={formData.recipient} 
            onChange={e => setFormData({...formData, recipient: e.target.value})} 
            required 
          />

          <div className="mode-selection">
            <label className="radio-label">
              <input 
                type="radio" 
                name="mode" 
                value="single" 
                checked={formData.mode === 'single'}
                onChange={e => setFormData({...formData, mode: 'single'})}
              />
              <strong>Single Group Email</strong>
              <span className="mode-desc">Visible to all</span>
            </label>

            <label className="radio-label">
              <input 
                type="radio" 
                name="mode" 
                value="multiple" 
                checked={formData.mode === 'multiple'}
                onChange={e => setFormData({...formData, mode: 'multiple'})}
              />
              <strong>Individual Emails</strong>
              <span className="mode-desc">Private (1-by-1)</span>
            </label>
          </div>

          <label className="input-label">Subject</label>
          <input 
            className="input-field" 
            placeholder="Subject Line" 
            value={formData.subject} 
            onChange={e => setFormData({...formData, subject: e.target.value})} 
          />

          <label className="input-label">App Password</label>
          <input 
            className="input-field" 
            type="password" 
            placeholder="16-character App Password" 
            value={formData.appPassword} 
            onChange={e => setFormData({...formData, appPassword: e.target.value})} 
            required 
          />

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="cancel-btn">Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send Email'}
            </button>
          </div>
        </form>
        
        {status && <p className={`status-msg ${status.includes('Error') ? 'error' : 'success'}`}>{status}</p>}
      </div>
    </div>
  );
}