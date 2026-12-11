import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import chatRoutes from './routes/chatRoutes.js';
import { getGeminiConfig } from './services/geminiService.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = FRONTEND_URL.split(',')
        .map((item) => item.trim())
        .filter(Boolean);

      if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy.'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '64kb' }));

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again shortly.' },
});

app.use('/api', generalLimiter);

app.get('/', (_req, res) => {
  res.json({
    name: 'AI Civic Awareness Chatbot Backend',
    status: 'running',
    endpoints: {
      health: '/api/health',
      suggestedQuestions: '/api/suggested-questions',
      chat: '/api/chat',
    },
  });
});

app.use('/api', chatRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  console.error('[server] Unhandled error:', err?.message || err);
  const status = err?.status || 500;
  res.status(status).json({
    error: status === 500 ? 'An unexpected server error occurred. Please try again.' : err.message,
  });
});

app.listen(PORT, () => {
  const { configured, model } = getGeminiConfig();
  console.log(`AI Civic Awareness Chatbot backend listening on http://localhost:${PORT}`);
  console.log(
    configured
      ? `AI Engine: Google Gemini API (${model})`
      : 'AI Engine: Fallback Knowledge Base Mode (GEMINI_API_KEY not set)'
  );
});
