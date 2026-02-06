import React, { useState } from 'react';
import DOMPurify from 'dompurify';
import AppPasswordModal from '../Modals/AppPasswordModal';
import './TemplateCard.css';

export default function TemplateCard({ template }) {
  const [showModal, setShowModal] = useState(false);

  // Check if it's a system message (Error/Greeting)
  const isSystemMessage = 
    template.title === "Invalid Request" || 
    template.title === "Request Declined" || 
    template.title === "Greeting" ||
    template.html.includes("Request Declined");

  return (
    <div className="chat-container">
      
      {/* 1. USER MESSAGE (The Prompt) - Looks like a chat bubble on the right */}
      <div className="message-row user-row">
        <div className="avatar user-avatar">You</div>
        <div className="bubble user-bubble">
          {template.prompt}
        </div>
      </div>

      {/* 2. AI RESPONSE (The Email) - Looks like a response on the left */}
      <div className="message-row ai-row">
        <div className="avatar ai-avatar">AI</div>
        <div className="bubble ai-bubble">
          
          {/* Show Tone Badge if it's a real email */}
          {!isSystemMessage && (
             <div className="tone-badge">{template.metadata?.tone || 'Professional'}</div>
          )}

          {/* The Content */}
          <div 
            className="email-content"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(template.html) }} 
          />

          {/* Action Button (Only for valid emails) */}
          {!isSystemMessage && (
            <div className="ai-actions">
              <button className="action-btn" onClick={() => setShowModal(true)}>
                ✉️ Send Email
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal for sending email */}
      {showModal && (
        <AppPasswordModal 
          templateId={template._id} 
          onClose={() => setShowModal(false)} 
        />
      )}
    </div>
  );
}