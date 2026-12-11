# AI Civic Awareness Chatbot

An AI-powered educational web application built to help school and college students in India learn about their **Fundamental Rights**, **Fundamental Duties**, **Civic Responsibilities**, **Government & Public Services**, **Government Welfare Schemes**, and **Student Civic Awareness** through natural-language conversations.

---

## Key Features

- **Conversational AI Assistant:** Powered by the **Google Gemini API** (`@google/genai`) through a secure Node.js + Express backend.
- **Transparent Fallback Knowledge Base:** Automatically detects if `GEMINI_API_KEY` is unavailable (or if Gemini API fails) and serves verified answers from an intent-based Indian Civic Knowledge Base while clearly displaying **Fallback Mode** in the UI.
- **Context-Aware Follow-Ups:** Maintains conversation history so students can ask natural follow-up questions (*"How do I apply?"*, *"What documents are needed?"*, *"Give me a practical example"*).
- **8 Clickable Suggested Questions:** Instant starter prompts displayed on launch; clicking any question sends it automatically.
- **Civic Knowledge Guide Sidebar:** Organized overview of all 6 core civic areas with clickable topics and verified `.gov.in` portal links.
- **Clean Educational UI:** Navy blue, white, and light blue palette built with React.js, Vite, CSS3, and Lucide icons, responsive across desktop, tablet, and mobile.
- **Security Best Practices:** API key stored exclusively in backend environment variables, Helmet security headers, CORS protection, input validation, and rate limiting on `/api/chat`.

---

## Technology Stack

- **Frontend:** React.js (Vite), JavaScript, CSS3, Lucide React
- **Backend:** Node.js, Express.js, Helmet, CORS, Express Rate Limit
- **AI Integration:** Google Gemini API (`@google/genai`) + Intent-Based Fallback Knowledge Service

---

## Project Structure

```text
ai-civic-awareness-chatbot/
├── package.json
├── .gitignore
├── .env.example
├── README.md
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── server.js
│   ├── routes/
│   │   └── chatRoutes.js
│   └── services/
│       ├── geminiService.js
│       └── fallbackKnowledgeService.js
└── frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── components/
        │   ├── ChatInput.jsx
        │   ├── ChatMessage.jsx
        │   ├── MarkdownRenderer.jsx
        │   ├── Navbar.jsx
        │   ├── Sidebar.jsx
        │   ├── SuggestedQuestions.jsx
        │   ├── TypingIndicator.jsx
        │   └── WelcomeBanner.jsx
        └── styles/
            └── main.css
```

---

## Setup & Running Locally

### 1. Install Dependencies

From `ai-civic-awareness-chatbot/`:

```bash
npm run install:all
```

*(Or install separately in `backend/` and `frontend/` using `npm install`.)*

### 2. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

- If `GEMINI_API_KEY` is provided, the chatbot uses **Google Gemini AI**.
- If `GEMINI_API_KEY` is left empty, the backend automatically activates **Fallback Knowledge Base Mode** and labels every response transparently.

### 3. Run Backend and Frontend

Start the backend (`http://localhost:5000`):
```bash
npm run dev:backend
```

Start the frontend (`http://localhost:5173`):
```bash
npm run dev:frontend
```

*(Or run both concurrently with `npm run dev` from the root directory.)*

---

## API Endpoints

- `GET /api/health` — Returns backend status, active AI mode (`gemini` or `fallback`), and configured model.
- `GET /api/suggested-questions` — Returns the 8 suggested questions and 6 civic knowledge areas.
- `POST /api/chat` — Validates `{ message, history }` and returns `{ reply, mode, model, geminiConfigured, fallbackReason, timestamp }`.

---

## Educational Disclaimer

This application is created for civic education and academic demonstration. Always verify official rules, eligibility criteria, fees, and deadlines on official `.gov.in` portals such as [india.gov.in](https://www.india.gov.in/).
