import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { generate, getHistory } from '../../services/api';
import TemplateCard from './TemplateCard';
import './ChatUI.css';

export default function ChatUI() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [currentTemplate, setCurrentTemplate] = useState(null);
  
  // State for Input & Search
  const [prompt, setPrompt] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // State for Tone
  const [tone, setTone] = useState('Professional');
  
  const [loading, setLoading] = useState(false);
  const textareaRef = useRef(null);

  // 1. Load history on startup
  useEffect(() => { loadHistory(); }, []);

  // 2. AUTO-RESIZE LOGIC: Adjusts height whenever 'prompt' changes
  useEffect(() => {
    if (textareaRef.current) {
      // Reset height to 'auto' to correctly calculate shrink
      textareaRef.current.style.height = 'auto';
      // Set to scrollHeight to fit content
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [prompt]);

  const loadHistory = async () => {
    try {
      const { data } = await getHistory();
      setHistory(data);
    } catch (err) { console.error(err); }
  };

  // --- FEATURE: Load Template & Fill Input for Editing ---
  const handleLoadTemplate = (template) => {
    setCurrentTemplate(template);
    setPrompt(template.prompt); // <--- Auto-fills the input box!
    
    // Focus the box so user can type immediately
    if(textareaRef.current) {
        textareaRef.current.focus();
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const { data } = await generate(prompt, tone); 
      setCurrentTemplate(data);
      setHistory([data, ...history]); // Add new item to top
      setPrompt(''); // Clear input after sending (standard chat behavior)
    } catch (err) { 
      console.error(err);
      alert(err.response?.data?.error || 'Generation failed. Check backend terminal.');
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  // Filter history based on search term
  const filteredHistory = history.filter(item => 
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="chat-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        
        {/* Top Section: Search & New Chat */}
        <div className="sidebar-top">
           <div className="search-box">
             <input 
               type="text" 
               placeholder="Search history..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
           </div>
           <button 
             className="new-chat-btn" 
             onClick={() => { setCurrentTemplate(null); setPrompt(''); }}
           >
             + New Template
           </button>
        </div>

        {/* Middle: History List */}
        <div className="history-list">
          {filteredHistory.length > 0 ? (
            filteredHistory.map(t => (
              <div key={t._id} className="history-item" onClick={() => handleLoadTemplate(t)}>
                {t.title}
              </div>
            ))
          ) : (
            <p className="no-results">No results found</p>
          )}
        </div>

        {/* Bottom: Logout Button */}
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div className="content-area">
          {currentTemplate ? (
            <TemplateCard template={currentTemplate} />
          ) : (
            <div className="welcome-screen">
              <h1>Mail Generator</h1>
              <p>Select a tone and describe your email needs.</p>
            </div>
          )}
        </div>

        {/* Prompt Input Area */}
        <div className="prompt-container">
          <div className="input-wrapper">
            <select 
              className="tone-select"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
            >
              <option value="Professional">Professional</option>
              <option value="Casual">Casual</option>
              <option value="Urgent">Urgent</option>
              <option value="Friendly">Friendly</option>
              <option value="Persuasive">Persuasive</option>
            </select>

            <textarea
              ref={textareaRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe your email..."
              rows={1}
              style={{ overflow: 'hidden' }} // Keep scrollbar hidden until max-height
            />
            
            <button className="send-btn" onClick={handleGenerate} disabled={loading}>
              {loading ? '...' : '➤'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}