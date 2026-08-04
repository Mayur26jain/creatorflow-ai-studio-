from langgraph.graph import StateGraph, END
from .state import WorkflowState
from .nodes import (
    prompt_analyzer_node,
    research_node,
    script_generator_node,
    storyboard_node,
    media_generator_node,
    ffmpeg_rendering_node,
    quality_checking_node
)

def build_workflow():
    workflow = StateGraph(WorkflowState)
    
    # Define nodes
    workflow.add_node("prompt_analyzer", prompt_analyzer_node)
    workflow.add_node("researcher", research_node)
    workflow.add_node("script_generator", script_generator_node)
    workflow.add_node("storyboard_planner", storyboard_node)
    workflow.add_node("media_generator", media_generator_node)
    workflow.add_node("ffmpeg_renderer", ffmpeg_rendering_node)
    workflow.add_node("quality_checker", quality_checking_node)
    
    # Setup execution edges
    workflow.set_entry_point("prompt_analyzer")
    
    workflow.add_edge("prompt_analyzer", "researcher")
    workflow.add_edge("researcher", "script_generator")
    workflow.add_edge("script_generator", "storyboard_planner")
    workflow.add_edge("storyboard_planner", "media_generator")
    workflow.add_edge("media_generator", "ffmpeg_renderer")
    workflow.add_edge("ffmpeg_renderer", "quality_checker")
    workflow.add_edge("quality_checker", END)
    
    return workflow.compile()

# Compile default single graph instance
app_workflow = build_workflow()
