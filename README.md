# AI Personal Health Diary — Starter Repo (RAG + No IoT)

This zip contains a starter scaffold for the AI Personal Health Diary project **without the IoT layer**.
It includes three parts:
- `backend/` — Node.js + Express API (auth + proxy to AI service + data endpoints)
- `ai-service/` — FastAPI service implementing a RAG pipeline (embeddings + FAISS/Chroma + LLM calls)
- `frontend/` — React app (Dashboard + Chat UI)
- `sample_data/` — sample JSON data + simple seed script

## Quick start (local dev)

Prerequisites:
- Node.js (16+), npm
- Python 3.10+ (venv recommended)
- MongoDB running locally (or change MONGO_URI)
- Optional: GPU + vLLM/Falcon for local LLM; otherwise configure OpenAI API key in env

1. **Clone the Repository**

```bash
git clone https://github.com/amol251/health_diary.git
cd health_diary_starter
```

2. **Environment Variables**

- Copy `.env.example` to `.env` in the `backend` folder.
- Update values as needed (MongoDB URI, JWT secret, etc.).


2. Backend
```bash
cd backend
npm install
# create .env with values from .env.example then:
npm run dev
```

3. AI service
```bash
cd ai-service
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
# create .env with values from .env.example then:
uvicorn app.main:app --reload --port 8001
```

4. Frontend
```bash
cd frontend
npm install
npm start
```

---
Files are small scaffolds to get you started. Read each service README for details and environment variables.
