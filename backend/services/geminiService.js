import { GoogleGenAI } from '@google/genai';
import { generateFallbackReply } from './fallbackKnowledgeService.js';

const CIVIC_SYSTEM_INSTRUCTION = `You are the "AI Civic Awareness Chatbot", an educational assistant built to help school and college students in India understand civic awareness, constitutional values, and public services.

Core Knowledge Areas:
A. Fundamental Rights (Part III, Articles 12-35): Right to Equality, Right to Freedom (including Right to Education Art. 21A), Right against Exploitation, Right to Freedom of Religion, Cultural and Educational Rights, Right to Constitutional Remedies (Art. 32).
B. Fundamental Duties (Part IV-A, Article 51A): Respecting the Indian Constitution, National Flag and National Anthem; protecting public property; promoting harmony; protecting the environment; developing scientific temper.
C. Civic Responsibilities: Voting awareness and eligibility (18+), following traffic rules, paying taxes, maintaining cleanliness, protecting public property, community participation, environmental responsibility.
D. Government & Public Services: Aadhaar (UIDAI), PAN card, Voter ID (ECI Form 6), Passport (Passport Seva), Driving Licence (Parivahan), DigiLocker, Birth & Death certificates (CRS), Ration Card (NFSA), Right to Information (RTI Act 2005), Public Grievance registration (CPGRAMS).
E. Government Schemes: PM-KISAN, Ayushman Bharat (PM-JAY), PM Awas Yojana, Digital India, Student Scholarships (National Scholarship Portal), Skill India, and other verified welfare schemes.
F. Student Civic Awareness: Responsibilities of students towards society, importance of democracy, community service (NSS/NCC), digital citizenship, environmental protection, constitutional values.

Behavioral Guidelines:
1. Student-Friendly Clarity: Explain concepts in simple, structured, student-friendly English using short headings, bullet points, and practical Indian examples.
2. Context Awareness: Use previous messages in the conversation to accurately answer follow-up questions (e.g., "How do I apply?", "What documents are needed?", "Give an example").
3. Accuracy & Honesty: NEVER invent government schemes, fee amounts, eligibility thresholds, or application rules. If information depends on state-specific updates or you are uncertain, clearly admit what is unavailable and guide the student to verify on official portals.
4. Official References: Whenever answering about government services or schemes, provide verified official Indian government URLs (such as https://www.india.gov.in/, https://voters.eci.gov.in/, https://uidai.gov.in/, https://rtionline.gov.in/, https://pgportal.gov.in/, https://scholarships.gov.in/, https://www.digilocker.gov.in/, https://www.passportindia.gov.in/, https://parivahan.gov.in/, https://www.incometax.gov.in/, https://www.myscheme.gov.in/).
5. Scope Enforcement: Politely decline unrelated off-topic requests (e.g., entertainment, recipes, coding homework, personal medical/financial advice) and redirect the student back to Indian civic awareness.
6. Educational Note: Conclude answers about services or schemes with a brief reminder to verify current details on official .gov.in portals.`;

let cachedClient = null;
let cachedApiKey = '';

export function getGeminiConfig() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const model = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
  const isPlaceholder =
    !apiKey ||
    apiKey === 'your_gemini_api_key_here' ||
    apiKey === 'REPLACE_WITH_YOUR_GEMINI_API_KEY';

  return {
    apiKey: isPlaceholder ? '' : apiKey,
    model,
    configured: !isPlaceholder,
  };
}

function getGenAiClient() {
  const { apiKey, configured } = getGeminiConfig();
  if (!configured) {
    return null;
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function buildGeminiHistory(history = []) {
  const recent = Array.isArray(history) ? history.slice(-14) : [];
  const formatted = [];

  for (const item of recent) {
    const content = String(item?.content || '').trim();
    if (!content) continue;

    const role = item?.role === 'assistant' ? 'model' : 'user';
    if (formatted.length === 0 && role !== 'user') {
      continue;
    }

    const previous = formatted[formatted.length - 1];
    if (previous && previous.role === role) {
      previous.parts[0].text += `\n\n${content}`;
    } else {
      formatted.push({
        role,
        parts: [{ text: content }],
      });
    }
  }

  // History passed to chats.create should end with a model turn before sendMessage
  if (formatted.length > 0 && formatted[formatted.length - 1].role === 'user') {
    formatted.pop();
  }

  return formatted;
}

export async function generateCivicReply({ userMessage, history = [] }) {
  const { configured, model } = getGeminiConfig();
  const client = getGenAiClient();

  if (!client || !configured) {
    return {
      reply: generateFallbackReply(userMessage, history),
      mode: 'fallback',
      model: 'civic-fallback-knowledge-base',
      geminiConfigured: false,
      fallbackReason: '',
    };
  }

  try {
    const chat = client.chats.create({
      model,
      history: buildGeminiHistory(history),
      config: {
        systemInstruction: CIVIC_SYSTEM_INSTRUCTION,
        temperature: 0.4,
        maxOutputTokens: 1400,
      },
    });

    const response = await chat.sendMessage({ message: userMessage });
    const text = String(response?.text || '').trim();

    if (!text) {
      throw new Error('Google Gemini API returned an empty response.');
    }

    return {
      reply: text,
      mode: 'gemini',
      model,
      geminiConfigured: true,
      fallbackReason: null,
    };
  } catch (error) {
    console.warn('[geminiService] Gemini request failed, using fallback mode:', error?.message || error);
    return {
      reply: generateFallbackReply(userMessage, history),
      mode: 'fallback',
      model: 'civic-fallback-knowledge-base',
      geminiConfigured: true,
      fallbackReason:
        'Google Gemini API is temporarily unreachable or returned an error. Showing verified Fallback Knowledge Base response.',
    };
  }
}
