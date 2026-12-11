import React, { useState } from 'react';
import { BookOpen, Bot, Check, Copy, Sparkles, User } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer.jsx';

const FOLLOW_UP_PROMPTS = [
  'Give me a practical example',
  'How do I apply?',
  'What is the official website?',
];

export default function ChatMessage({
  message,
  isLatestAssistant,
  isLoading,
  onFollowUpClick,
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isFallback = message.mode === 'fallback';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const timeString = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <article className={`message-row ${isUser ? 'message-row-user' : 'message-row-assistant'}`}>
      <div className={`message-avatar ${isUser ? 'avatar-user' : 'avatar-assistant'}`} aria-hidden="true">
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>

      <div className="message-content-wrap">
        <div className={`message-bubble ${isUser ? 'bubble-user' : 'bubble-assistant'}`}>
          {!isUser && (
            <div className="message-meta-top">
              <span className={`source-tag ${isFallback ? 'source-fallback' : 'source-gemini'}`}>
                {isFallback ? <BookOpen size={12} /> : <Sparkles size={12} />}
                {isFallback ? 'Fallback Knowledge Base' : 'Google Gemini AI'}
              </span>

              <button
                type="button"
                className="copy-btn"
                onClick={handleCopy}
                title="Copy answer"
                aria-label="Copy answer to clipboard"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          )}

          {isUser ? (
            <p className="user-message-text">{message.content}</p>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}
        </div>

        <div className={`message-footer ${isUser ? 'footer-user' : 'footer-assistant'}`}>
          {timeString && <span className="message-time">{timeString}</span>}
          {!isUser && message.fallbackReason && (
            <span className="fallback-reason-note">{message.fallbackReason}</span>
          )}
        </div>

        {!isUser && isLatestAssistant && !isLoading && (
          <div className="followup-row" aria-label="Quick follow-up questions">
            <span className="followup-label">Follow-up:</span>
            {FOLLOW_UP_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="followup-chip"
                onClick={() => onFollowUpClick(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
