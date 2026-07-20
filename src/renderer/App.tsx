import React, { useState, useCallback, useEffect } from 'react';
import './App.css';

interface Message {
  id: number;
  sender: 'user' | 'assistant';
  content: string;
  domain?: string;
  timestamp: Date;
}

const App: React.FC = () => {
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [input, setInput] = useState('');
  const [domains, setDomains] = useState<any[]>([]);
  const [username, setUsername] = useState('user_' + Math.random().toString(36).substr(2, 9));
  const [isStarted, setIsStarted] = useState(false);

  useEffect(() => {
    fetchDomains();
  }, []);

  const fetchDomains = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/domain/list');
      const { domains } = await response.json();
      setDomains(domains);
    } catch (error) {
      console.error('Error fetching domains:', error);
    }
  };

  const startConversation = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/chat/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
      });
      const { conversationId } = await response.json();
      setConversationId(conversationId);
      setIsStarted(true);
      setMessages([]);
    } catch (error) {
      console.error('Error starting conversation:', error);
      alert('Failed to start conversation');
    }
  };

  const handleSendMessage = useCallback(async () => {
    if (!input.trim() || !conversationId) return;

    const userMessage: Message = {
      id: Date.now(),
      sender: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    const userInput = input;
    setInput('');

    try {
      const response = await fetch('http://localhost:3001/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId, message: userInput })
      });
      const { reply, domain } = await response.json();

      const assistantMessage: Message = {
        id: Date.now() + 1,
        sender: 'assistant',
        content: reply,
        domain,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      if (domain) setSelectedDomain(domain);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: Date.now() + 1,
        sender: 'assistant',
        content: 'Sorry, I encountered an error. Please check if the backend server is running.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [input, conversationId]);

  if (!isStarted) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1>🤖 Auto Chat Assistant</h1>
          <p>Multi-domain AI Chat with Professional Responses</p>
          <div className="login-form">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="login-input"
            />
            <button onClick={startConversation} className="login-button">
              Start Chatting
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>🎯 Domains</h2>
          <p className="user-info">User: {username}</p>
        </div>
        <div className="domain-list">
          {domains.map(domain => (
            <div key={domain.id} className={`domain-item ${selectedDomain === domain.id ? 'active' : ''}`}>
              <div className="domain-icon">{domain.icon}</div>
              <div className="domain-info">
                <div className="domain-name">{domain.name}</div>
                <div className="domain-desc">{domain.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="main-content">
        <div className="chat-header">
          <h2>Chat Assistant</h2>
          {selectedDomain && (
            <span className="domain-badge-header">
              {domains.find(d => d.id === selectedDomain)?.icon} {domains.find(d => d.id === selectedDomain)?.name}
            </span>
          )}
        </div>
        <div className="chat-window">
          {messages.length === 0 && (
            <div className="chat-welcome">
              <h3>Welcome to Auto Chat Assistant!</h3>
              <p>Ask me anything about:</p>
              <ul>
                {domains.map(d => <li key={d.id}>{d.icon} {d.name}</li>)}
              </ul>
              <p style={{marginTop: '20px', fontSize: '12px', color: '#999'}}>
                Conversation ID: {conversationId}
              </p>
            </div>
          )}
          {messages.map(msg => (
            <div key={msg.id} className={`message message-${msg.sender}`}>
              <div className="message-bubble">
                <p>{msg.content}</p>
                {msg.domain && <span className="domain-badge">{msg.domain}</span>}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message message-assistant">
              <div className="message-bubble">
                <div className="typing-indicator">
                  <span></span><span></span><span></span>
                </div>
              </div>
            </div>
          )}
        </div>
        <form className="input-bar" onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={isLoading}
            autoFocus
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? '...' : '↗'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default App;
