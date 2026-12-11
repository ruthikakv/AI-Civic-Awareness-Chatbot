import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import WelcomeBanner from './components/WelcomeBanner.jsx';
import SuggestedQuestions from './components/SuggestedQuestions.jsx';
import ChatMessage from './components/ChatMessage.jsx';
import TypingIndicator from './components/TypingIndicator.jsx';
import ChatInput from './components/ChatInput.jsx';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

const DEFAULT_SUGGESTED_QUESTIONS = [
  'What are the fundamental rights of Indian citizens?',
  'What are the fundamental duties?',
  'Why should we protect public property?',
  'How can I apply for a voter ID?',
  'What is the Right to Information Act?',
  'How can students contribute to society?',
  'What are the important government services in India?',
  'Why is civic awareness important?',
];

const DEFAULT_KNOWLEDGE_AREAS = [
  {
    id: 'fundamental-rights',
    title: 'Fundamental Rights',
    subtitle: 'Part III (Articles 12–35)',
    starterPrompt: 'What are the fundamental rights of Indian citizens?',
    topics: [
      'Right to Equality',
      'Right to Freedom',
      'Right against Exploitation',
      'Right to Freedom of Religion',
      'Cultural and Educational Rights',
      'Right to Constitutional Remedies',
    ],
  },
  {
    id: 'fundamental-duties',
    title: 'Fundamental Duties',
    subtitle: 'Article 51A of Constitution',
    starterPrompt: 'What are the fundamental duties?',
    topics: [
      'Respecting the Constitution',
      'Respecting National Flag & Anthem',
      'Protecting Public Property',
      'Promoting Harmony',
      'Protecting Environment',
      'Developing Scientific Temper',
    ],
  },
  {
    id: 'civic-responsibilities',
    title: 'Civic Responsibilities',
    subtitle: 'Active Citizenship in Daily Life',
    starterPrompt: 'Why is civic awareness important?',
    topics: [
      'Voting Awareness & Eligibility',
      'Following Traffic Rules',
      'Paying Taxes',
      'Maintaining Cleanliness',
      'Community Participation',
      'Environmental Responsibility',
    ],
  },
  {
    id: 'government-services',
    title: 'Government & Public Services',
    subtitle: 'Essential Citizen Portals',
    starterPrompt: 'What are the important government services in India?',
    topics: [
      'Aadhaar & PAN Card',
      'Voter ID & Passport',
      'Driving Licence & DigiLocker',
      'Birth/Death Certificates & Ration Card',
      'Right to Information (RTI)',
      'Public Grievance (CPGRAMS)',
    ],
  },
  {
    id: 'government-schemes',
    title: 'Government Schemes',
    subtitle: 'Welfare & Education Initiatives',
    starterPrompt: 'What government welfare schemes and student scholarships are available in India?',
    topics: [
      'Student Scholarships (NSP)',
      'Digital India & Skill India',
      'Ayushman Bharat (PM-JAY)',
      'PM-KISAN',
      'PM Awas Yojana',
    ],
  },
  {
    id: 'student-awareness',
    title: 'Student Civic Awareness',
    subtitle: 'Youth Leadership & Values',
    starterPrompt: 'How can students contribute to society?',
    topics: [
      'Importance of Democracy',
      'Community Service (NSS/NCC)',
      'Digital Citizenship',
      'Environmental Protection',
      'Constitutional Values',
    ],
  },
];

export default function App() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [suggestedQuestions, setSuggestedQuestions] = useState(DEFAULT_SUGGESTED_QUESTIONS);
  const [knowledgeAreas, setKnowledgeAreas] = useState(DEFAULT_KNOWLEDGE_AREAS);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState({
    checking: true,
    aiMode: 'fallback',
    geminiConfigured: false,
    model: '',
  });

  const chatEndRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function loadInitialMetadata() {
      try {
        const [healthRes, questionsRes] = await Promise.all([
          fetch(`${API_BASE}/api/health`),
          fetch(`${API_BASE}/api/suggested-questions`),
        ]);

        if (!cancelled && healthRes.ok) {
          const health = await healthRes.json();
          setAiStatus({
            checking: false,
            aiMode: health.aiMode || 'fallback',
            geminiConfigured: Boolean(health.geminiConfigured),
            model: health.model || '',
          });
        } else if (!cancelled) {
          setAiStatus((prev) => ({ ...prev, checking: false }));
        }

        if (!cancelled && questionsRes.ok) {
          const data = await questionsRes.json();
          if (Array.isArray(data.suggestedQuestions) && data.suggestedQuestions.length > 0) {
            setSuggestedQuestions(data.suggestedQuestions);
          }
          if (Array.isArray(data.knowledgeAreas) && data.knowledgeAreas.length > 0) {
            setKnowledgeAreas(data.knowledgeAreas);
          }
        }
      } catch {
        if (!cancelled) {
          setAiStatus((prev) => ({ ...prev, checking: false }));
        }
      }
    }

    loadInitialMetadata();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading, errorState]);

  const sendMessage = async (textOverride, retryHistoryOverride = null) => {
    const text = (typeof textOverride === 'string' ? textOverride : inputValue).trim();
    if (!text || isLoading) return;

    const priorHistory =
      retryHistoryOverride ??
      messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

    if (!retryHistoryOverride) {
      const userMsg = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: 'user',
        content: text,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInputValue('');
    }

    setErrorState(null);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          history: priorHistory,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || `Server error (${response.status}). Please try again.`);
      }

      const assistantMsg = {
        id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: 'assistant',
        content: data.reply,
        mode: data.mode || 'fallback',
        model: data.model || '',
        fallbackReason: data.fallbackReason || null,
        timestamp: data.timestamp || new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setAiStatus((prev) => ({
        ...prev,
        checking: false,
        aiMode: data.mode || prev.aiMode,
        geminiConfigured: Boolean(data.geminiConfigured),
        model: data.model || prev.model,
      }));
    } catch (err) {
      setErrorState({
        message: err?.message || 'Unable to reach the chatbot server. Please ensure the backend is running.',
        failedText: text,
        historyAtFailure: priorHistory,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    if (isLoading) return;
    setMessages([]);
    setInputValue('');
    setErrorState(null);
  };

  const handleClearChat = () => {
    if (isLoading) return;
    setMessages([]);
    setErrorState(null);
  };

  const handleRetry = () => {
    if (!errorState || isLoading) return;
    sendMessage(errorState.failedText, errorState.historyAtFailure);
  };

  const latestAssistantIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'assistant') return i;
    }
    return -1;
  })();

  return (
    <div className="app-shell">
      <Navbar
        aiStatus={aiStatus}
        hasMessages={messages.length > 0}
        isLoading={isLoading}
        onNewChat={handleNewChat}
        onClearChat={handleClearChat}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="workspace-layout">
        <Sidebar
          knowledgeAreas={knowledgeAreas}
          isOpen={sidebarOpen}
          isLoading={isLoading}
          onClose={() => setSidebarOpen(false)}
          onSelectTopic={(prompt) => sendMessage(prompt)}
        />

        <main className="chat-main">
          <div className="chat-scroll-area">
            <div className="chat-container">
              <WelcomeBanner aiStatus={aiStatus} />

              {messages.length === 0 && (
                <SuggestedQuestions
                  questions={suggestedQuestions}
                  isLoading={isLoading}
                  onSelectQuestion={(q) => sendMessage(q)}
                />
              )}

              {messages.length > 0 && (
                <section className="messages-thread" aria-label="Chat conversation">
                  {messages.map((msg, index) => (
                    <ChatMessage
                      key={msg.id}
                      message={msg}
                      isLatestAssistant={index === latestAssistantIndex}
                      isLoading={isLoading}
                      onFollowUpClick={(prompt) => sendMessage(prompt)}
                    />
                  ))}

                  {isLoading && <TypingIndicator />}

                  {errorState && (
                    <div className="error-banner" role="alert">
                      <AlertTriangle size={18} />
                      <div className="error-banner-text">
                        <strong>Response failed:</strong> {errorState.message}
                      </div>
                      <button
                        type="button"
                        className="retry-btn"
                        onClick={handleRetry}
                      >
                        <RotateCcw size={14} />
                        <span>Retry</span>
                      </button>
                    </div>
                  )}
                </section>
              )}

              {messages.length === 0 && errorState && (
                <div className="error-banner" role="alert">
                  <AlertTriangle size={18} />
                  <div className="error-banner-text">
                    <strong>Response failed:</strong> {errorState.message}
                  </div>
                  <button type="button" className="retry-btn" onClick={handleRetry}>
                    <RotateCcw size={14} />
                    <span>Retry</span>
                  </button>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          </div>

          <ChatInput
            value={inputValue}
            onChange={setInputValue}
            onSend={() => sendMessage()}
            onClear={handleClearChat}
            hasMessages={messages.length > 0}
            isLoading={isLoading}
          />
        </main>
      </div>
    </div>
  );
}
