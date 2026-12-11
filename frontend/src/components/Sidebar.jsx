import React, { useState } from 'react';
import {
  Award,
  BookCheck,
  Building2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Scale,
  Users,
  X,
} from 'lucide-react';

const AREA_ICONS = {
  'fundamental-rights': Scale,
  'fundamental-duties': BookCheck,
  'civic-responsibilities': Users,
  'government-services': Building2,
  'government-schemes': Award,
  'student-awareness': GraduationCap,
};

const OFFICIAL_PORTALS = [
  { label: 'India.gov.in', url: 'https://www.india.gov.in/' },
  { label: 'Voters Service Portal', url: 'https://voters.eci.gov.in/' },
  { label: 'RTI Online', url: 'https://rtionline.gov.in/' },
  { label: 'Scholarships (NSP)', url: 'https://scholarships.gov.in/' },
  { label: 'DigiLocker', url: 'https://www.digilocker.gov.in/' },
  { label: 'CPGRAMS Grievance', url: 'https://pgportal.gov.in/' },
];

export default function Sidebar({
  knowledgeAreas,
  isOpen,
  isLoading,
  onClose,
  onSelectTopic,
}) {
  const [expandedId, setExpandedId] = useState('fundamental-rights');

  const handleAreaClick = (area) => {
    setExpandedId((prev) => (prev === area.id ? null : area.id));
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Civic Knowledge Topics">
        <div className="sidebar-header">
          <div>
            <h2 className="sidebar-title">Civic Knowledge Guide</h2>
            <p className="sidebar-caption">Click any topic to ask the chatbot</p>
          </div>
          <button
            type="button"
            className="icon-btn sidebar-close-btn"
            onClick={onClose}
            aria-label="Close topics menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-scroll">
          <div className="knowledge-list">
            {knowledgeAreas.map((area) => {
              const Icon = AREA_ICONS[area.id] || Scale;
              const isExpanded = expandedId === area.id;

              return (
                <div key={area.id} className={`knowledge-card ${isExpanded ? 'expanded' : ''}`}>
                  <button
                    type="button"
                    className="knowledge-card-header"
                    onClick={() => handleAreaClick(area)}
                    aria-expanded={isExpanded}
                  >
                    <span className="knowledge-icon">
                      <Icon size={17} />
                    </span>
                    <span className="knowledge-meta">
                      <span className="knowledge-name">{area.title}</span>
                      <span className="knowledge-sub">{area.subtitle}</span>
                    </span>
                    <span className="knowledge-chevron">
                      {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="knowledge-topics">
                      {area.topics.map((topic) => (
                        <button
                          key={topic}
                          type="button"
                          className="topic-chip"
                          disabled={isLoading}
                          onClick={() => {
                            onSelectTopic(`Explain ${topic} in simple terms for Indian students.`);
                            onClose();
                          }}
                        >
                          {topic}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="topic-overview-btn"
                        disabled={isLoading}
                        onClick={() => {
                          onSelectTopic(area.starterPrompt);
                          onClose();
                        }}
                      >
                        Ask overview of {area.title}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="portals-box">
            <h3 className="portals-title">Official .gov.in Portals</h3>
            <div className="portals-links">
              {OFFICIAL_PORTALS.map((portal) => (
                <a
                  key={portal.url}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portal-link"
                >
                  <span>{portal.label}</span>
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
