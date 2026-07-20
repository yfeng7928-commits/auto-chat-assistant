import React, { useState, useCallback } from 'react';
import './App.css';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  domain?: string;
  timestamp: Date;
}

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [input, setInput] = useState('');
  const [domains, setDomains] = useState<any[]>([]);

  React.useEffect(() => {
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

  const handleSendMessage = useCallback(async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const domainResponse = await fetch('http://localhost:3001/api/ai/detect-domain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input })
      });
      const { domain } = await domainResponse.json();

      const replyResponse = await fetch('http://localhost:3001/api/ai/generate-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, domain })
      });
      const { reply } = await replyResponse.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        content: reply,
        domain,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setSelectedDomain(domain);
      setInput('');
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [input]);

  return (
    <div className="app">
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Domains</h2>
        </div>
        <div className="domain-list">
          {domains.map(domain => (
            <div key={domain.id} className={`domain-item ${selectedDomain === domain.id ? 'active' : ''}`}>
              <div className="domain-name">{domain.name}</div>
              <div className="domain-desc">{domain.description}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="main-content">
        <div className="chat-window">
          {messages.map(msg => (
            <div key={msg.id} className={`message message-${msg.sender}`}>
              <div className="message-content">
                <p>{msg.content}</p>
                {msg.domain && <span className="domain-badge">{msg.domain}</span>}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message message-assistant">
              <div className="message-content">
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
          />
          <button type="submit" disabled={isLoading}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default App;