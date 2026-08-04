# CreatorFlow AI - LangGraph Video Creator Studio

An advanced multi-agent video content creation application designed with React, FastAPI, LangGraph, and MoviePy. It orchestrates a series of autonomous agents to script, storyboard, voice-over, subtitle, and compile high-quality YouTube/TikTok MP4 videos from a single prompt.

---

## 🏛️ System Architecture

The pipeline implements the following architecture:

```mermaid
graph TD
    User([USER]) -->|1. Prompt Input| ReactUI[React Frontend]
    ReactUI -->|2. POST /api/generate| FastAPI[FastAPI Backend]
    FastAPI -->|3. Invoke Graph| Orchestrator[LangGraph Orchestrator]
    
    subgraph Agents [LangGraph Agent Nodes]
        Orchestrator --> PromptAgent[Prompt Analyzer]
        PromptAgent --> ResearchAgent[Research Agent]
        ResearchAgent --> ScriptGen[Script Generator]
        ScriptGen --> StoryboardGen[Storyboard Planner]
        
        StoryboardGen --> MediaGen[Voice & Media Synthesizer]
        note1[edge-tts & pollinations.ai] -.-> MediaGen
        
        MediaGen --> SubtitleGen[Subtitles Overlay PIL]
        SubtitleGen --> Renderer[MoviePy Video Composer]
        Renderer --> QC[Quality Checking AI]
    end
    
    QC -->|4. Final Sync MP4| Output[final_video.mp4]
    Output -->|5. Play & Download| User
```

---

## 🚀 Getting Started (Local Run)

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # Linux/macOS:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy `.env.example` to `.env` and fill in your Gemini API key:
   ```bash
   copy .env.example .env
   ```
5. Start the FastAPI server using Uvicorn:
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

### 2. Frontend Setup
1. Open another terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Run the development server (runs on `http://localhost:3000` with direct API proxying to `http://localhost:8000`):
   ```bash
   npm run dev
   ```

---

## ☁️ Production Deployment

### 1. Deployed Backend (Render / Railway)
Due to long-running video stitching operations and file write access buffers, the FastAPI backend is designed to run in a Docker container:
1. **Render Deployment**:
   - Create a new web service on [Render](https://render.com).
   - Point to your repository and set the environment directory to `backend`.
   - Render will automatically detect the `Dockerfile` in `backend` and build the container.
   - Add environment variables: `GEMINI_API_KEY` (your API key).
2. **Railway Deployment**:
   - Create a project on [Railway](https://railway.app).
   - Add a Python service pointing to the `backend` folder, and Railway will run the Docker build automatically.

### 2. Deployed Frontend (Vite + Vercel)
The React frontend can be deployed statically on Vercel:
1. Ensure your root `vercel.json` matches your Render backend URL (replace `creatorflow-backend.onrender.com` with your real Render/Railway web service address).
2. Install Vercel CLI and run:
   ```bash
   npx vercel
   ```
   Or link your repository directly to Vercel for automatic deployment on git push.
