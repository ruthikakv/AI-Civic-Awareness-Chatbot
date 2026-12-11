import React from 'react';
import { BookOpen, Landmark, Menu, MessageSquarePlus, Sparkles, Trash2 } from 'lucide-react';

export default function Navbar({
  aiStatus,
  hasMessages,
  isLoading,
  onNewChat,
  onClearChat,
  onToggleSidebar,
}) {
  const isGemini = aiStatus?.aiMode === 'gemini';
  const isChecking = aiStatus?.checking;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand-group">
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={onToggleSidebar}
            aria-label="Open civic topics menu"
            title="Civic Topics Guide"
          >
            <Menu size={20} />
          </button>

          <div className="brand-mark" aria-hidden="true">
            <Landmark size={22} />
          </div>

          <div className="brand-text">
            <h1 className="brand-title">AI Civic Awareness Chatbot</h1>
            <p className="brand-subtitle">Indian Constitutional Rights, Duties &amp; Public Services</p>
          </div>
        </div>

        <div className="navbar-actions">
          <div
            className={`status-badge ${
              isChecking ? 'status-checking' : isGemini ? 'status-gemini' : 'status-fallback'
            }`}
            title={
              isChecking
                ? 'Checking AI backend connection'
                : isGemini
                ? `Connected to Google Gemini (${aiStatus.model})`
                : 'Gemini API key unavailable — using built-in Fallback Knowledge Base'
            }
          >
            {isGemini ? <Sparkles size={14} /> : <BookOpen size={14} />}
            <span>
              {isChecking
                ? 'Connecting...'
                : isGemini
                ? 'Gemini AI Active'
                : 'Fallback Mode'}
            </span>
          </div>

          <button
            type="button"
            className="nav-action-btn nav-action-secondary"
            onClick={onClearChat}
            disabled={!hasMessages || isLoading}
            title="Clear current conversation"
          >
            <Trash2 size={16} />
            <span className="btn-label">Clear</span>
          </button>

          <button
            type="button"
            className="nav-action-btn nav-action-primary"
            onClick={onNewChat}
            disabled={isLoading}
            title="Start a new chat conversation"
          >
            <MessageSquarePlus size={16} />
            <span className="btn-label">New Chat</span>
          </button>
        </div>
      </div>
    </header>
  );
}
