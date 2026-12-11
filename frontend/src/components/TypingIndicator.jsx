import React from 'react';
import { Bot } from 'lucide-react';

export default function TypingIndicator() {
  return (
    <div className="message-row message-row-assistant" role="status" aria-live="polite">
      <div className="message-avatar avatar-assistant" aria-hidden="true">
        <Bot size={18} />
      </div>

      <div className="message-bubble bubble-assistant typing-bubble">
        <div className="typing-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="typing-text">Thinking about your civic question...</span>
      </div>
    </div>
  );
}
