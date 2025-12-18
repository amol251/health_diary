from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, RootModel
import os, dotenv, json
import google.generativeai as genai
from typing import List, Optional, Dict, Any
from sentence_transformers import SentenceTransformer
import chromadb
from app.core.gemini_client import call_gemini
from app.services.pdf_report import generate_health_pdf

# from chromadb.config import Settings

dotenv.load_dotenv()
app = FastAPI(title='AI Service (RAG)')

# Simple in-memory client using sentence-transformers + Chroma for demo
EMBED_MODEL = os.getenv('EMBEDDING_MODEL','all-MiniLM-L6-v2')
# Configure the Gemini client. It will automatically use the GOOGLE_API_KEY from the environment.
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
embedder = SentenceTransformer(EMBED_MODEL)

# chroma_client = chromadb.Client(Settings(chroma_db_impl="duckdb+parquet", persist_directory=os.getenv('CHROMA_DIR','./chroma_db')))
# collection = None
# try:
#     collection = chroma_client.get_collection(name="user_docs")
# except Exception:
#     collection = chroma_client.create_collection(name="user_docs")

chroma_client = chromadb.PersistentClient(
    path=os.getenv("CHROMA_DIR", "./chroma_db")
)

try:
    collection = chroma_client.get_collection(name="user_docs")
except Exception:
    collection = chroma_client.create_collection(name="user_docs")


class ChatRequest(BaseModel):
    userId: str
    message: str
    sessionId: Optional[str] = None

@app.post('/embed-sync')
async def embed_sync(payload: dict):
    # payload expected: { 'userId':..., 'documents': [ {'id':..., 'text':...}, ... ] }
    userId = payload.get('userId')
    docs = payload.get('documents', [])
    if not userId: raise HTTPException(status_code=400, detail='userId required')
    to_add = []
    metadatas = []
    ids = []
    embeddings = []
    for d in docs:
        ids.append(f"{userId}::"+d.get('id','doc_'+str(len(ids))))
        metadatas.append({'userId':userId, 'source': d.get('source','diary')})
        txt = d.get('text','')
        embeddings.append(embedder.encode(txt).tolist())
    # upsert into chroma
    collection.add(ids=ids, documents=[d.get('text','') for d in docs], metadatas=metadatas, embeddings=embeddings)
    chroma_client.persist()
    return {'ok':True, 'added': len(docs)}

@app.post('/chat')
async def chat(req: ChatRequest):
    # 1) embed the query
    q_emb = embedder.encode(req.message).tolist()
    # 2) retrieve top k
    results = collection.query(query_embeddings=[q_emb], n_results=4, where={'userId': req.userId})
    docs = []
    if results and 'documents' in results and len(results['documents'])>0:
        docs = results['documents'][0]
    # build simple answer synthesizer (for demo we just echo + context)
    context = "\n\n".join([f"- {d}" for d in docs[:4]]) if docs else "(no context found)"
    reply = f"Answer (demo): I used the following context:\n{context}\n\nUser question:\n{req.message}\n\n(Replace with a real LLM call in production.)"
    return {'reply': reply, 'used_docs': len(docs)}

class DiaryEntry(RootModel[Dict[str, Any]]):
    # Using RootModel for a flexible dictionary structure, replacing the deprecated __root__ field.
    pass

class SummarizeRequest(BaseModel):
    entries: List[DiaryEntry]

class HealthEntry(BaseModel):
    steps: int
    sleepHours: float
    waterIntake: float
    heartRate: int
    caloriesBurnt: int
    text: str | None = None

class ChartInsightRequest(BaseModel):
    metricName: str
    labels: List[str]
    values: List[float]

@app.post('/summarize')
async def summarize(req: SummarizeRequest):
    num_entries = len(req.entries)
    if num_entries == 0:
        return {'summary': "There are no diary entries to summarize yet. Start by adding some data!"}

    # 1. Format the diary entries into a string for the prompt
    # We convert the Pydantic models back to simple dicts for processing
    entries_as_dicts = [entry.root for entry in req.entries]
    
    # Filter out internal fields before sending to the LLM
    filtered_entries = [
        {k: v for k, v in entry.items() if k not in ['_id', 'userId', '__v'] and v is not None}
        for entry in entries_as_dicts
    ]
    
    context_string = json.dumps(filtered_entries, indent=2)

    # 2. Define the prompts for the LLM
    system_prompt = """
    You are a helpful AI assistant for a personal health diary application. Your role is to analyze a user's recent diary entries, provided as a JSON array.
    Your task is to provide a concise, encouraging summary of their activities and well-being.
    Based on the data, you must also offer one or two simple, actionable preventive health insights.
    The tone should be supportive and positive. Do not just list the data; interpret it.
    Structure your response in Markdown format. Start with a "### Health Summary" section, followed by a "### Preventive Insights" section.
    """
    
    user_prompt = f"Here are my recent diary entries:\n{context_string}"

    # 3. Call the Gemini API
    try:
        # For Gemini, we combine the system and user prompts into a single prompt.
        full_prompt = f"{system_prompt}\n\n{user_prompt}"
        
        # Using the latest stable model. This requires the google-generativeai library to be up-to-date.
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = await model.generate_content_async(
            full_prompt,
            generation_config=genai.types.GenerationConfig(temperature=0.7)
        )
        summary = response.text
        return {'summary': summary}
    except Exception as e:
        print(f"Gemini API call failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate summary from AI service.")


@app.post("/health-score")
def health_score(entry: HealthEntry):
    prompt = f"""
    You are a wellness assistant.

    Assign a health score from 0–100 based on the data below.
    Explain briefly in 2 sentences.

    Steps: {entry.steps}
    Sleep: {entry.sleepHours} hours
    Water: {entry.waterIntake} liters
    Heart Rate: {entry.heartRate} bpm
    Calories Burnt: {entry.caloriesBurnt}

    Rules:
    - No medical diagnosis
    - Wellness guidance only

    Format:
    Score: <number>
    Explanation: <text>
    """
    result = call_gemini(prompt)
    return {"result": result}

@app.post("/daily-change")
def daily_change(today: dict, yesterday: dict):
    prompt = f"""
    Compare today's and yesterday's health data.

    Today:
    {today}

    Yesterday:
    {yesterday}

    Explain key changes and give 1 actionable suggestion.
    Tone: friendly and concise.
    No diagnosis.
    """
    insight = call_gemini(prompt)
    return {"insight": insight}

@app.post("/chart-insight")
def chart_insight(data: ChartInsightRequest):
    prompt = f"""
    Explain the trend for "{data.metricName}".

    Dates: {data.labels}
    Values: {data.values}

    Explain:
    - What changed
    - Possible reasons
    - One improvement tip

    No medical advice.
    """
    explanation = call_gemini(prompt)
    return {"explanation": explanation}

@app.post("/patterns")
def detect_patterns(entries: list[dict]):
    prompt = f"""
    Analyze the following health entries and detect patterns or correlations.

    Data:
    {entries}

    Output bullet points.
    No diagnosis.
    """
    patterns = call_gemini(prompt)
    return {"patterns": patterns}

@app.post("/weekly-summary")
def weekly_summary(week_entries: list[dict]):
    prompt = f"""
    Write a weekly health summary based on these entries.

    Entries:
    {week_entries}

    Tone:
    - Encouraging
    - Supportive
    - Clear

    No diagnosis.
    """
    summary = call_gemini(prompt)
    return {"summary": summary}

@app.post("/coach")
def health_coach(question: str, user_data: dict):
    prompt = f"""
    You are a personal health coach.

    User question:
    "{question}"

    User health data:
    {user_data}

    Respond with:
    - Practical advice
    - Positive tone
    - Wellness guidance only
    """
    reply = call_gemini(prompt)
    return {"reply": reply}


@app.get("/health-pdf")
def export_pdf():
    file_path = "health_report.pdf"

    sample_data = {
        "score": 82,
        "summary": "You maintained good hydration and sleep consistency.",
        "insights": [
            "Steps dropped slightly mid-week",
            "Heart rate remained stable"
        ],
        "confidence": 87,
        "coverage": 92
    }

    generate_health_pdf(sample_data, file_path)
    return FileResponse(file_path, media_type="application/pdf", filename="Health_Report.pdf")