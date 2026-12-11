import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';

export default function SuggestedQuestions({ questions, isLoading, onSelectQuestion }) {
  if (!questions || questions.length === 0) return null;

  return (
    <section className="suggested-section" aria-label="Suggested Questions">
      <div className="suggested-header">
        <Sparkles size={16} />
        <h3>Suggested Questions</h3>
        <span className="suggested-hint">Click any question to ask right away</span>
      </div>

      <div className="suggested-grid">
        {questions.map((question, index) => (
          <button
            key={question}
            type="button"
            className="suggested-card"
            disabled={isLoading}
            onClick={() => onSelectQuestion(question)}
          >
            <span className="suggested-number">{index + 1}</span>
            <span className="suggested-text">{question}</span>
            <ArrowUpRight size={16} className="suggested-arrow" aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}
