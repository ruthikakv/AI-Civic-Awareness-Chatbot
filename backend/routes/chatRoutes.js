import express from 'express';
import rateLimit from 'express-rate-limit';
import { generateCivicReply, getGeminiConfig } from '../services/geminiService.js';
import { KNOWLEDGE_AREAS, SUGGESTED_QUESTIONS } from '../services/fallbackKnowledgeService.js';

const router = express.Router();

const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_ITEMS = 20;

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many chat requests from this IP. Please wait a minute before sending another question.',
  },
});

router.get('/health', (_req, res) => {
  const { configured, model } = getGeminiConfig();
  res.json({
    status: 'ok',
    service: 'AI Civic Awareness Chatbot API',
    aiMode: configured ? 'gemini' : 'fallback',
    geminiConfigured: configured,
    model: configured ? model : 'civic-fallback-knowledge-base',
    timestamp: new Date().toISOString(),
  });
});

router.get('/suggested-questions', (_req, res) => {
  res.json({
    suggestedQuestions: SUGGESTED_QUESTIONS,
    knowledgeAreas: KNOWLEDGE_AREAS,
  });
});

function sanitizeHistory(rawHistory) {
  if (rawHistory === undefined || rawHistory === null) {
    return { ok: true, history: [] };
  }
  if (!Array.isArray(rawHistory)) {
    return { ok: false, error: 'Conversation history must be an array.' };
  }

  const trimmedHistory = rawHistory.slice(-MAX_HISTORY_ITEMS);
  const sanitized = [];

  for (const item of trimmedHistory) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'assistant' ? 'assistant' : item.role === 'user' ? 'user' : null;
    const content = typeof item.content === 'string' ? item.content.trim() : '';

    if (!role || !content) continue;
    sanitized.push({
      role,
      content: content.slice(0, 4000),
    });
  }

  return { ok: true, history: sanitized };
}

router.post('/chat', chatLimiter, async (req, res, next) => {
  try {
    const rawMessage = req.body?.message;
    if (typeof rawMessage !== 'string') {
      return res.status(400).json({ error: 'Message must be a text string.' });
    }

    const message = rawMessage.trim();
    if (!message) {
      return res.status(400).json({ error: 'Please enter a question before sending.' });
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        error: `Message is too long (${message.length} characters). Please keep questions under ${MAX_MESSAGE_LENGTH} characters.`,
      });
    }

    const historyValidation = sanitizeHistory(req.body?.history);
    if (!historyValidation.ok) {
      return res.status(400).json({ error: historyValidation.error });
    }

    const result = await generateCivicReply({
      userMessage: message,
      history: historyValidation.history,
    });

    return res.json({
      reply: result.reply,
      mode: result.mode,
      model: result.model,
      geminiConfigured: result.geminiConfigured,
      fallbackReason: result.fallbackReason,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
