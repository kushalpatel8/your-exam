# YourExam (PrepAI) — UPSC, GATE, JEE & NEET PYQ & Expected Question Explorer

**YourExam** is a full-stack AI-powered exam preparation platform built for **UPSC Civil Services (CSE)**, **GATE**, **JEE (Main & Advanced)**, and **NEET UG** aspirants. Students can search any syllabus topic, paste a past-year question, or upload a photo/screenshot of a question to immediately get **related Previous Year Questions (PYQs)**, **high-probability Expected Questions** (with 4 options, answer, and explanation), structured topic explanations, and timed practice tests.

- **Live:** https://your-exam.vercel.app

---

## Key Features

- **Topic & PYQ Search**: Search any **UPSC** (GS I–IV, CSAT), **GATE** (13 branches: CSE, ECE, EE, ME, CE, etc.), **JEE** (Physics, Chemistry, Mathematics), or **NEET UG** (Physics, Chemistry, Botany, Zoology) topic to surface validated PYQs alongside AI-generated expected questions.
- **Search by Photo / Screenshot**: Upload an image (PNG, JPEG, WEBP, GIF up to 5 MB) of a question or textbook page. **OCR.space** extracts the text via `httpx`, **Groq** classifies the subject/topic and solves the uploaded question (returning its answer & explanation), and the backend fetches related PYQs and expected questions.
- **Structured AI Tutor & Explanations**: Returns structured JSON breakdowns (Overview, Core Concepts, Common Exam Traps, Quick Revision Table, and Exam Tips) rendered as interactive UI cards.
- **Practice Test Engine**: Generate custom MCQ/MSQ/NAT practice sessions, submit answers, and track score, accuracy, and duration.
- **Bookmarks & Quick Revision**: Save PYQs and expected questions by exam/topic for rapid revision.
- **Authentication & Themes**: Powered by **Clerk** (`@clerk/react` + backend RS256 JWKS verification) with **Mindful Dusk** (dark) and **Sunset** (light) themes.

---

## System Architecture

```mermaid
flowchart LR
    U["Aspirant (Browser)"] --> FE["React 19 + Vite 8 Client"]

    subgraph Client["Frontend (client/src)"]
        FE --> R["AppRoutes (Public / Protected)"]
        R --> P["Pages (Landing, Search, UPSC, GATE, JEE, NEET, AI, Practice, Bookmarks)"]
        P --> C["Controllers"]
        C --> S["Services (fetch + Clerk JWT)"]
    end

    FE -->|"Sign In / Sign Up"| Clerk["Clerk Auth"]
    S -->|"REST + Bearer JWT"| API["FastAPI Backend (server/app)"]

    subgraph Server["Backend (server/app)"]
        API --> Auth["JWKS JWT Verification (security.py)"]
        API --> Routes["Routes (users, search, questions, ai, bookmarks, practice)"]
        Routes --> OCR["OCR.space REST API (httpx)"]
        Routes --> PYQ["PYQService + Validator"]
        Routes --> Prac["PracticeService + Evaluator"]
        Routes --> Cache["CacheService (TTL)"]
    end

    PYQ --> Tavily["Tavily Web Search API"]
    Routes --> Groq["Groq API (OpenAI-Compatible SDK)"]
    OCR --> Groq
    Cache --> Mongo["MongoDB Atlas"]
    Routes --> Mongo
```

### Photo Search Flow

```mermaid
sequenceDiagram
    participant User as Student
    participant UI as Search Page
    participant API as FastAPI (/api/search/by-image)
    participant OCR as OCR.space API
    participant LLM as Groq (openai/gpt-oss-120b)
    participant Tavily as Tavily Search
    participant DB as MongoDB Atlas

    User->>UI: Upload question screenshot
    UI->>API: POST multipart/form-data + Clerk JWT
    API->>OCR: Extract raw text from image bytes
    OCR-->>API: OCR text
    API->>LLM: Classify subject/topic + solve uploaded question
    LLM-->>API: JSON (extracted_text, subject, topic, answer, explanation)
    API->>DB: Log search in search_history
    API->>Tavily: Search related PYQ sources
    Tavily-->>API: Web results
    API->>LLM: Extract & validate PYQs + generate 4-option expected questions
    API-->>UI: Uploaded Q&A + Related PYQs + Expected Questions
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7, `@clerk/react` v6 |
| **Backend** | FastAPI, Uvicorn, Pydantic v2 (`pydantic-settings`), `PyJWT[crypto]`, `httpx` |
| **Database** | MongoDB Atlas (`pymongo` `AsyncMongoClient`) with TTL cache & indexes |
| **AI & Search** | Groq (`openai` async SDK), Tavily (`tavily-python`), OCR.space API (`httpx`) |

---

## Project Structure

```text
your-exam/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/       # Navbar, Sidebar, Footer, ThemeToggle, common/*
│   │   ├── constants/        # routes, exams, subjects, gateBranches
│   │   ├── context/          # ExamContext, ThemeContext
│   │   ├── controllers/      # auth, user, dashboard, upsc, gate, ai, pyq, practice, bookmark, search
│   │   ├── hooks/            # useAuth, useUser, useDebounce, usePagination
│   │   ├── layouts/          # MainLayout, DashboardLayout, AuthLayout
│   │   ├── Pages/            # Landing, Login, Register, Dashboard, UPSC, GATE, AI, Practice, Bookmarks, Search, Profile
│   │   ├── routes/           # AppRoutes, ProtectedRoute, PublicRoute
│   │   ├── services/         # api, authService, userService, searchService, questionService, aiService, pyqService, practiceService, bookmarkService
│   │   └── utils/            # formatDate, formatText, storage, helpers
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
│
└── server/
    ├── app/
    │   ├── core/             # config.py, security.py, exceptions.py
    │   ├── database/         # mongodb.py, indexes.py
    │   ├── models/           # user, search, question, bookmark, practice
    │   ├── routes/           # users, search, questions, ai, bookmarks, practice
    │   ├── schemas/          # Pydantic request/response schemas
    │   ├── services/         # ai/, cache/, practice/, pyq/, search/
    │   ├── utils/            # validators, serializers, json_parser, text_utils
    │   └── main.py
    ├── .python-version
    └── requirements.txt
```

---

## API Endpoints

All `/api/*` endpoints require a Clerk Bearer token (`Authorization: Bearer <token>`).

| Group | Method & Path | Description |
| :--- | :--- | :--- |
| **Health** | `GET /`, `GET /health` | API status & health check |
| **Users** | `POST /api/users/sync`, `GET /api/users/me`, `PATCH /api/users/me` | Sync & manage Clerk user profile and exam preferences |
| **Search** | `POST /api/search/`, `POST /api/search/by-image` | Web/topic search & photo OCR question search |
| **Search History** | `GET /api/search/history`, `DELETE /api/search/history` | View or clear user search history |
| **Questions** | `GET /api/questions/` | Query cached PYQs & expected questions |
| **AI** | `POST /api/ai/generate`, `POST /api/ai/explain` | Generate PYQs + expected questions; structured topic explanation |
| **Bookmarks** | `POST /api/bookmarks/`, `GET /api/bookmarks/`, `DELETE /api/bookmarks/{bookmark_id}` | Save, list, and delete bookmarked questions |
| **Practice** | `POST /api/practice/generate`, `GET /api/practice/history`, `GET /api/practice/{session_id}`, `POST /api/practice/{session_id}/submit` | Generate, take, submit, and review practice tests |

---

## Local Setup & Running

### 1. Backend (`server/`)

Create `server/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/
DATABASE_NAME=prepai
FRONTEND_URL=http://localhost:5173

# Clerk JWT verification (derived from your Clerk publishable key domain)
CLERK_ISSUER=https://<your-clerk-domain>
CLERK_JWKS_URL=https://<your-clerk-domain>/.well-known/jwks.json

# AI & Search
DEFAULT_LLM=groq
GROQ_API_KEY=gsk_...
GROQ_BASE_URL=https://api.groq.com/openai/v1
GROQ_MODEL=openai/gpt-oss-120b
TAVILY_API_KEY=tvly-...
CACHE_TTL=3600
```

Install dependencies and start the FastAPI server:

```bash
cd server
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (`client/`)

Create `client/.env` (see `client/.env.example`):

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=http://localhost:8000
```

Install dependencies and start Vite:

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.
