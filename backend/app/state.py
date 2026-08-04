from typing import TypedDict, List, Dict, Any, Optional

class Scene(TypedDict):
    scene_index: int
    title: str
    spoken_text: str
    visual_description: str
    image_prompt: str
    image_url: Optional[str]
    image_path: Optional[str]
    audio_path: Optional[str]
    duration: float  # scene duration in seconds

class WorkflowState(TypedDict):
    prompt: str
    tone: str
    duration_preset: str  # 'shorts', 'short-video', 'mid-video', 'long-video'
    gemini_api_key: Optional[str]
    
    # Generated intermediate assets
    research_context: str
    script_raw: str
    scenes: List[Scene]
    
    # Subtitles and background music
    bg_music_style: str  # e.g., 'ambient', 'energetic', 'suspenseful'
    bg_music_path: Optional[str]
    
    # Outputs
    video_path: Optional[str]
    video_url: Optional[str]
    quality_report: Dict[str, Any]
    
    # Progress logs
    logs: List[str]
    status: str  # e.g., 'idle', 'analyzing', 'scripting', 'generating_media', 'stitching', 'done', 'failed'
    progress: float  # 0 to 100
