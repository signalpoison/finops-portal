import React, { useState, useRef, useEffect } from 'react';
import { api } from '../api';

const DEFAULT_CHIPS = [
  "What's our spend this month?",
  "What anomalies are active?",
  "Top savings opportunities",
  "Which team is over budget?",
  "Explain cloud efficiency score",
  "What is FinOps?",
];

function now() {
  return new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' });
}

export default function Chatbot({ onNavigate }) {
  const [open, setOpen]       = useState(false);
  const [messages, setMsgs]   = useState([]);
  const [chips, setChips]     = useState(DEFAULT_CHIPS);
  const [input, setInput]     = useState('');
  const [typing, setTyping]   = useState(false);
  const [showBadge, setBadge] = useState(true);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ behavior:'smooth' });
  }, [messages, typing]);

  function toggleChat() {
    setOpen(o => !o);
    setBadge(false);
    if (!open && messages.length === 0) {
      setTimeout(() => sendBot("hi"), 400);
    }
    if (!open) setTimeout(() => inputRef.current?.focus(), 300);
  }

  function clearChat() { setMsgs([]); setChips(DEFAULT_CHIPS); setTimeout(() => sendBot("hi"), 300); }

  function addMsg(role, html) {
    setMsgs(m => [...m, { role, html, time: now() }]);
  }

  async function sendBot(text) {
    setTyping(true);
    try {
      const res = await api.chat(text, []);
      setTyping(false);
      addMsg('bot', res.html);
      setChips(res.chips || DEFAULT_CHIPS);
      if (res.navigateTo) onNavigate(res.navigateTo);
    } catch {
      setTyping(false);
      addMsg('bot', 'Sorry, I had trouble connecting to the backend. Make sure the server is running.');
      setChips(DEFAULT_CHIPS);
    }
  }

  async function send(text) {
    const t = (text || input).trim();
    if (!t) return;
    setInput('');
    addMsg('user', t);
    await sendBot(t);
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }

  // Handle nav-link clicks inside chat bubbles
  function handleBubbleClick(e) {
    const link = e.target.closest('.nav-link');
    if (link) {
      const page = link.dataset.page;
      if (page) onNavigate(page);
    }
  }

  return (
    <>
      <button className="chat-fab" onClick={toggleChat} title="Open FinOps AI">
        🤖
        {showBadge && <span className="fab-badge">1</span>}
      </button>

      <div className={`chat-panel${open ? ' open' : ''}`}>
        <div className="chat-header">
          <div className="bot-avatar">🤖<div className="bot-online"/></div>
          <div>
            <div className="bot-name">FinOps AI</div>
            <div className="bot-desc">Powered by CloudFinOps Intelligence</div>
          </div>
          <div className="chat-header-btns">
            <button className="chat-icon-btn" title="Clear" onClick={clearChat}>🗑</button>
            <button className="chat-icon-btn" title="Close"  onClick={toggleChat}>✕</button>
          </div>
        </div>

        <div className="chat-messages" onClick={handleBubbleClick}>
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              {m.role === 'bot' && <div className="msg-av">🤖</div>}
              <div>
                <div className="msg-bubble" dangerouslySetInnerHTML={{ __html: m.html }} />
                <div className="msg-time">{m.time}</div>
              </div>
              {m.role === 'user' && <div className="msg-av">KN</div>}
            </div>
          ))}
          {typing && (
            <div className="msg bot">
              <div className="msg-av">🤖</div>
              <div className="msg-bubble">
                <div className="typing-indicator">
                  <div className="typing-dot"/><div className="typing-dot"/><div className="typing-dot"/>
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef}/>
        </div>

        <div className="chat-suggestions">
          {chips.map((c, i) => (
            <button key={i} className="suggestion-chip" onClick={() => send(c)}>{c}</button>
          ))}
        </div>

        <div className="chat-input-row">
          <textarea
            ref={inputRef}
            className="chat-input"
            rows={1}
            placeholder="Ask about costs, budgets, savings…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
          />
          <button className="chat-send" onClick={() => send()} disabled={!input.trim() || typing}>➤</button>
        </div>
      </div>
    </>
  );
}
