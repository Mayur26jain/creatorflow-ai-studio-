import os
import asyncio
from app.state import WorkflowState
from app.graph import app_workflow

async def main():
    print("Testing CreatorFlow AI LangGraph Pipeline locally...")
    
    # Initialize basic state
    # We leave api key empty to trigger simulated text assets, but download real TTS/Images
    test_state: WorkflowState = {
        "prompt": "Test Cooking Hacks",
        "tone": "humorous",
        "duration_preset": "shorts",
        "gemini_api_key": None,
        "research_context": "",
        "script_raw": "",
        "scenes": [],
        "bg_music_style": "ambient",
        "bg_music_path": None,
        "video_path": None,
        "video_url": None,
        "quality_report": {},
        "logs": ["Running local pipeline check..."],
        "status": "queued",
        "progress": 0.0
    }
    
    try:
        # Run graph
        final_state = app_workflow.invoke(test_state)
        
        print("\n--- Pipeline Run Success ---")
        print(f"Status: {final_state['status']}")
        print(f"Progress: {final_state['progress']}%")
        print(f"Scenes Generated: {len(final_state['scenes'])}")
        print(f"Video Output Path: {final_state['video_path']}")
        print(f"Quality Check Report: {final_state['quality_report']}")
        print("\n--- Log Feed ---")
        for log in final_state["logs"]:
            print(f"- {log}")
            
    except Exception as e:
        print("\n--- Pipeline Run Crashed ---")
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(main())
