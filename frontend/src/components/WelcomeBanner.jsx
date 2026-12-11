import React from 'react';
import { AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function WelcomeBanner({ aiStatus }) {
  const isFallback = !aiStatus?.checking && aiStatus?.aiMode === 'fallback';

  return (
    <section className="welcome-card" aria-label="Welcome to AI Civic Awareness Chatbot">
      <div className="welcome-top">
        <div className="welcome-badge">
          <ShieldCheck size={16} />
          <span>Student Civic Education Assistant</span>
        </div>
      </div>

      <h2 className="welcome-heading">
        Learn Your Rights, Duties &amp; Public Services in India
      </h2>

      <p className="welcome-description">
        Welcome to the <strong>AI Civic Awareness Chatbot</strong>. Ask natural-language questions
        about the Indian Constitution, Fundamental Rights and Duties, everyday civic
        responsibilities, official government portals (Voter ID, Aadhaar, RTI, DigiLocker), and
        student welfare schemes. You can also ask follow-up questions to explore any topic deeper.
      </p>

      <div className="welcome-highlights">
        <span className="highlight-pill">
          <CheckCircle2 size={14} />
          Student-Friendly Explanations
        </span>
        <span className="highlight-pill">
          <CheckCircle2 size={14} />
          Context-Aware Follow-Ups
        </span>
        <span className="highlight-pill">
          <CheckCircle2 size={14} />
          Verified .gov.in References
        </span>
      </div>

      {isFallback && (
        <div className="mode-alert" role="status">
          <AlertCircle size={17} className="mode-alert-icon" />
          <div>
            <strong>Fallback Knowledge Mode Active:</strong> No Google Gemini API key is configured
            on the server right now. Responses are served transparently from the built-in
            intent-based Civic Knowledge Base. Add <code>GEMINI_API_KEY</code> in{' '}
            <code>backend/.env</code> to enable live Gemini AI responses.
          </div>
        </div>
      )}
    </section>
  );
}
