import os
import uuid
from typing import Optional
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from .state import WorkflowState
from .graph import app_workflow

app = FastAPI(title="CreatorFlow AI Backend")

# Allow all origins for local development and simple deployment connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory dictionary to track tasks and graph state
TASKS = {}

# Ensure static directories exist
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMP_DIR = os.path.join(BASE_DIR, "temp")
OUTPUT_DIR = os.path.join(BASE_DIR, "output")
os.makedirs(TEMP_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Mount static asset folders
app.mount("/temp", StaticFiles(directory=TEMP_DIR), name="temp")
app.mount("/output", StaticFiles(directory=OUTPUT_DIR), name="output")

class GenerateRequest(BaseModel):
    prompt: str
    tone: str = "professional"
    duration_preset: str = "shorts"
    bg_music_style: str = "ambient"
    gemini_api_key: Optional[str] = None

def execute_pipeline(task_id: str, initial_state: WorkflowState):
    """Invokes the LangGraph orchestrator graph flow in a background thread."""
    try:
        final_state = app_workflow.invoke(initial_state)
        # Update our tasks cache with the completed state
        TASKS[task_id] = final_state
    except Exception as e:
        print(f"Error in background task {task_id}: {e}")
        if task_id in TASKS:
            TASKS[task_id]["status"] = "failed"
            TASKS[task_id]["logs"].append(f"Pipeline crashed: {str(e)}")
            TASKS[task_id]["progress"] = 100.0

@app.post("/api/generate")
async def start_generation(req: GenerateRequest, background_tasks: BackgroundTasks):
    if not req.prompt:
        raise HTTPException(status_code=400, detail="Prompt is required")
        
    task_id = uuid.uuid4().hex
    
    # Initialize state
    initial_state: WorkflowState = {
        "prompt": req.prompt,
        "tone": req.tone,
        "duration_preset": req.duration_preset,
        "gemini_api_key": req.gemini_api_key,
        "research_context": "",
        "script_raw": "",
        "scenes": [],
        "bg_music_style": req.bg_music_style,
        "bg_music_path": None,
        "video_path": None,
        "video_url": None,
        "quality_report": {},
        "logs": ["Task queued. Starting LangGraph Director..."],
        "status": "queued",
        "progress": 0.0
    }
    
    TASKS[task_id] = initial_state
    
    # Run in background
    background_tasks.add_task(execute_pipeline, task_id, initial_state)
    
    return {"task_id": task_id}

@app.get("/api/status/{task_id}")
async def get_status(task_id: str):
    if task_id not in TASKS:
        raise HTTPException(status_code=404, detail="Task not found")
    
    state = TASKS[task_id]
    
    # Return formatted representation of the current state
    return {
        "status": state.get("status"),
        "progress": state.get("progress"),
        "logs": state.get("logs", []),
        "scenes": state.get("scenes", []),
        "video_url": state.get("video_url"),
        "quality_report": state.get("quality_report")
    }

@app.get("/api/health")
async def health():
    return {"status": "ok"}
