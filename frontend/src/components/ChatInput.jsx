import React, { useEffect, useRef } from 'react';
import { SendHorizontal, Trash2 } from 'lucide-react';

const MAX_CHARS = 2000;

export default function ChatInput({
  value,
  onChange,
  onSend,
  onClear,
  hasMessages,
  isLoading,
}) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && value.trim()) {
        onSend();
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isLoading && value.trim()) {
      onSend();
    }
  };

  return (
    <div className="chat-input-dock">
      <form className="chat-input-form" onSubmit={handleSubmit}>
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          maxLength={MAX_CHARS}
          disabled={isLoading}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about Rights, Duties, Voter ID, RTI, or Schemes..."
          aria-label="Type your civic awareness question"
          className="chat-textarea"
        />

        <div className="chat-input-controls">
          {hasMessages && (
            <button
              type="button"
              className="clear-inline-btn"
              onClick={onClear}
              disabled={isLoading}
              title="Clear conversation"
              aria-label="Clear conversation"
            >
              <Trash2 size={16} />
            </button>
          )}

          <button
            type="submit"
            className="send-btn"
            disabled={isLoading || !value.trim()}
            aria-label="Send message"
            title="Send message (Enter)"
          >
            <SendHorizontal size={18} />
            <span>Send</span>
          </button>
        </div>
      </form>

      <div className="chat-input-hint">
        <span>
          Press <kbd>Enter</kbd> to send, <kbd>Shift + Enter</kbd> for a new line
        </span>
        <span>
          {value.length}/{MAX_CHARS}
        </span>
      </div>
    </div>
  );
}
