import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Square, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Download, 
  Key, 
  Sparkles, 
  Zap, 
  FileText, 
  Image as ImageIcon, 
  Hash, 
  Smartphone, 
  Clapperboard, 
  Settings, 
  RefreshCw, 
  Clipboard, 
  CheckCircle, 
  Loader, 
  Archive, 
  PartyPopper,
  Move,
  BarChart2,
  Trash2,
  Lock
} from 'lucide-react';

export default function App() {
  // Config & API State
  const [apiKey, setApiKey] = useState(localStorage.getItem('creatorflow_api_key') || '');
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiInput, setApiInput] = useState('');
  
  // Generation Params
  const [prompt, setPrompt] = useState('5 Coding Habits That Will Make You a Millionaire');
  const [tone, setTone] = useState('energetic');
  const [duration, setDuration] = useState('shorts');
  const [bgMusicStyle, setBgMusicStyle] = useState('ambient');
  const [activeTab, setActiveTab] = useState('tab-script');
  
  // Pipeline/Execution state
  const [taskId, setTaskId] = useState(null);
  const [taskStatus, setTaskStatus] = useState('idle'); // idle, generating, done, failed
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [pipelineState, setPipelineState] = useState(null); // hold final scenes + video_url
  const [showRenderModal, setShowRenderModal] = useState(false);
  
  // Toast notifications
  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);
  
  // Video Player state
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const videoPlayerRef = useRef(null); // references real video HTML5 tag if rendered
  
  // Thumbnail canvas state
  const canvasRef = useRef(null);
  const [thumbHeader, setThumbHeader] = useState('CODING HABITS');
  const [thumbAccent, setThumbAccent] = useState('MAKE YOU RICH!');
  const [thumbFont, setThumbFont] = useState('Outfit');
  const [thumbBgStyle, setThumbBgStyle] = useState('neon-blue-purple');
  const [thumbTextColor, setThumbTextColor] = useState('#ffffff');
  const [thumbAccentColor, setThumbAccentColor] = useState('#ff0055');
  const [thumbFlatColor, setThumbFlatColor] = useState('#0f172a');
  const [thumbStroke, setThumbStroke] = useState(true);
  const [thumbShadow, setThumbShadow] = useState(true);
  const [thumbBgImage, setThumbBgImage] = useState(null);
  
  // Phone preview state
  const [phonePlaying, setPhonePlaying] = useState(false);
  const [phoneCaptionWord, setPhoneCaptionWord] = useState('TAP PLAY');
  
  // Suggestions
  const suggestions = [
    "Space Mysteries",
    "Python Automation",
    "Side Hustles 2026",
    "Cooking Hacks"
  ];

  // Load API Key on start
  useEffect(() => {
    setApiInput(apiKey);
  }, [apiKey]);

  // Toast trigger helper
  const triggerToast = (msg) => {
    setToastMsg(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleSaveApiKey = () => {
    localStorage.setItem('creatorflow_api_key', apiInput);
    setApiKey(apiInput);
    setShowApiModal(false);
    triggerToast("Gemini API Settings updated.");
  };

  // Launch pipeline generation
  const handleGenerate = async () => {
    if (!prompt.trim()) {
      alert("Please specify what your video is about!");
      return;
    }
    
    // Clear old state
    setTaskStatus('generating');
    setProgress(0);
    setLogs(["Submitting pipeline workflow job to FastAPI..."]);
    setShowRenderModal(true);
    setPipelineState(null);
    setTaskId(null);
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: prompt,
          tone: tone,
          duration_preset: duration,
          bg_music_style: bgMusicStyle,
          gemini_api_key: apiKey || null
        })
      });
      
      if (!response.ok) {
        throw new Error("HTTP error starting generation workflow");
      }
      
      const data = await response.json();
      setTaskId(data.task_id);
      setLogs(prev => [...prev, `Task successfully queued. Task ID: ${data.task_id}`]);
    } catch (err) {
      setTaskStatus('failed');
      setLogs(prev => [...prev, `Network connection failed. Make sure the FastAPI server is running.`, `Error details: ${err.message}`]);
    }
  };

  // Status Polling Loop
  useEffect(() => {
    if (!taskId || taskStatus !== 'generating') return;
    
    let intervalId = setInterval(async () => {
      try {
        const response = await fetch(`/api/status/${taskId}`);
        if (!response.ok) return;
        
        const data = await response.json();
        setProgress(data.progress);
        setLogs(data.logs);
        
        if (data.status === 'done') {
          setTaskStatus('done');
          setPipelineState(data);
          clearInterval(intervalId);
          triggerToast("Video suite compiled successfully!");
        } else if (data.status === 'failed') {
          setTaskStatus('failed');
          clearInterval(intervalId);
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    }, 1500);
    
    return () => clearInterval(intervalId);
  }, [taskId, taskStatus]);

  // Thumbnail Canvas Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Clean canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background
    if (thumbBgImage) {
      ctx.drawImage(thumbBgImage, 0, 0, canvas.width, canvas.height);
    } else {
      if (thumbBgStyle === 'neon-blue-purple') {
        const grad = ctx.createRadialGradient(640, 360, 50, 640, 360, 700);
        grad.addColorStop(0, '#1e1b4b');
        grad.addColorStop(0.5, '#0f172a');
        grad.addColorStop(1, '#020617');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Add neon shapes
        ctx.strokeStyle = 'rgba(0, 242, 254, 0.15)';
        ctx.lineWidth = 4;
        ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
      } else if (thumbBgStyle === 'dark-sunset') {
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, '#7c2d12');
        grad.addColorStop(0.5, '#4c1d95');
        grad.addColorStop(1, '#090514');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else if (thumbBgStyle === 'toxic-slime') {
        const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        grad.addColorStop(0, '#064e3b');
        grad.addColorStop(1, '#022c22');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        ctx.fillStyle = thumbFlatColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    
    // Draw visual grid effects
    ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
    for (let i = 0; i < canvas.width; i += 40) {
      ctx.fillRect(i, 0, 2, canvas.height);
    }
    for (let j = 0; j < canvas.height; j += 40) {
      ctx.fillRect(0, j, canvas.width, 2);
    }
    
    // Text drawing styles
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // 1. Draw Header text
    ctx.font = `800 ${76}px ${thumbFont}`;
    const x1 = 640;
    const y1 = 260;
    
    if (thumbShadow) {
      ctx.shadowColor = thumbBgStyle === 'toxic-slime' ? '#10b981' : thumbAccentColor;
      ctx.shadowBlur = 30;
    } else {
      ctx.shadowBlur = 0;
    }
    
    if (thumbStroke) {
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 14;
      ctx.strokeText(thumbHeader.toUpperCase(), x1, y1);
    }
    ctx.fillStyle = thumbTextColor;
    ctx.fillText(thumbHeader.toUpperCase(), x1, y1);
    
    // 2. Draw Accent text
    ctx.font = `800 ${68}px ${thumbFont}`;
    const x2 = 640;
    const y2 = 430;
    
    if (thumbStroke) {
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 14;
      ctx.strokeText(thumbAccent.toUpperCase(), x2, y2);
    }
    ctx.fillStyle = thumbAccentColor;
    ctx.fillText(thumbAccent.toUpperCase(), x2, y2);
    
    // Reset shadow
    ctx.shadowBlur = 0;
  }, [thumbHeader, thumbAccent, thumbFont, thumbBgStyle, thumbTextColor, thumbAccentColor, thumbFlatColor, thumbStroke, thumbShadow, thumbBgImage]);

  // Download Thumbnail helper
  const handleDownloadThumbnail = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'creatorflow_thumbnail.jpg';
    link.href = canvas.toDataURL('image/jpeg', 0.95);
    link.click();
    triggerToast("High-res YouTube thumbnail exported.");
  };

  const handleCustomBgUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const img = new Image();
    img.onload = () => {
      setThumbBgImage(img);
    };
    img.src = URL.createObjectURL(file);
  };

  // Copy helpers
  const copyToClipboard = (text, message) => {
    navigator.clipboard.writeText(text);
    triggerToast(message);
  };

  // Mock vertical phone subtitles animations
  useEffect(() => {
    if (!phonePlaying || !pipelineState) {
      setPhoneCaptionWord("TAP PLAY");
      return;
    }
    
    let words = [];
    pipelineState.scenes.forEach(sc => {
      words.push(...sc.spoken_text.split(" "));
    });
    
    if (words.length === 0) return;
    
    let currentWordIdx = 0;
    setPhoneCaptionWord(words[0]);
    
    let intervalId = setInterval(() => {
      currentWordIdx = (currentWordIdx + 1) % words.length;
      setPhoneCaptionWord(words[currentWordIdx]);
    }, 450);
    
    return () => clearInterval(intervalId);
  }, [phonePlaying, pipelineState]);

  // Video studio timeline controls
  const handlePlayVideo = () => {
    const video = videoPlayerRef.current;
    if (!video) return;
    
    if (videoPlaying) {
      video.pause();
      setVideoPlaying(false);
    } else {
      video.play();
      setVideoPlaying(true);
    }
  };

  const handleVideoTimeUpdate = () => {
    const video = videoPlayerRef.current;
    if (!video) return;
    setVideoTime(video.currentTime);
    
    // Find active scene index based on timing
    if (pipelineState && pipelineState.scenes) {
      let cumulativeTime = 0;
      for (let i = 0; i < pipelineState.scenes.length; i++) {
        const scDuration = pipelineState.scenes[i].duration || 5.0; // default 5s if not present
        if (video.currentTime >= cumulativeTime && video.currentTime < cumulativeTime + scDuration) {
          setCurrentSceneIdx(i);
          break;
        }
        cumulativeTime += scDuration;
      }
    }
  };

  const handleVideoLoadedMetadata = () => {
    const video = videoPlayerRef.current;
    if (!video) return;
    setVideoDuration(video.duration);
  };

  const handleTimelineChange = (e) => {
    const video = videoPlayerRef.current;
    if (!video) return;
    const newTime = parseFloat(e.target.value);
    video.currentTime = newTime;
    setVideoTime(newTime);
  };

  const handleVolumeChange = (e) => {
    const video = videoPlayerRef.current;
    if (!video) return;
    const newVol = parseFloat(e.target.value);
    video.volume = newVol;
    setVolume(newVol);
    setIsMuted(newVol === 0);
  };

  const toggleMute = () => {
    const video = videoPlayerRef.current;
    if (!video) return;
    const targetMute = !isMuted;
    video.muted = targetMute;
    setIsMuted(targetMute);
  };

  const formatTime = (secs) => {
    if (isNaN(secs)) return "0:00";
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // SEO score indicators based on text values
  const wordCount = pipelineState 
    ? pipelineState.scenes.reduce((acc, sc) => acc + sc.spoken_text.split(" ").length, 0)
    : 0;
  
  const estimatedLength = formatTime(wordCount / 2.5); // assuming 150 words per minute average

  const seoScore = pipelineState
    ? Math.min(65 + (prompt.length > 20 ? 10 : 0) + (wordCount > 50 ? 15 : 0) + (apiKey ? 10 : 0), 100)
    : 0;

  // Generate SEO Description content
  const generatedDescription = pipelineState
    ? `🔥 ${prompt} 🔥\n\nChapters:\n` + pipelineState.scenes.map((sc, i) => {
        // approximate timestamps
        const prevWords = pipelineState.scenes.slice(0, i).reduce((acc, s) => acc + s.spoken_text.split(" ").length, 0);
        const timestampSecs = Math.floor(prevWords / 2.5);
        return `${formatTime(timestampSecs)} - ${sc.title}: ${sc.spoken_text.slice(0, 30)}...`;
      }).join("\n") + `\n\nGenerated with CreatorFlow AI Orchestrator.\n#creatorflow #ai #contentcreator`
    : "";

  const generatedTags = pipelineState
    ? [prompt.toLowerCase(), "creatorflow ai", "automation", "video generation", "langgraph creator", "ai script"].join(", ")
    : "";

  return (
    <div className="app-container">
      {/* Toast Alert */}
      <div className={`toast ${showToast ? 'show' : ''}`}>
        <CheckCircle className="toast-icon" />
        <span className="toast-message">{toastMsg}</span>
      </div>

      {/* Header */}
      <header className="app-header">
        <div className="logo-area">
          <div className="logo-glow"></div>
          <Clapperboard className="logo-icon animate-pulse" />
          <h1>CreatorFlow <span>AI</span></h1>
        </div>
        
        <div className="header-actions">
          <button 
            id="toggle-api-key-btn" 
            className={`btn ${apiKey ? 'btn-secondary' : 'btn-primary'}`} 
            onClick={() => setShowApiModal(!showApiModal)}
          >
            {apiKey ? <Lock size={16} /> : <Key size={16} />} 
            {apiKey ? 'API Active' : 'Configure API'}
          </button>

          {showApiModal && (
            <div id="api-key-modal" className="api-key-modal">
              <div className="modal-content">
                <h3><Settings size={16} /> API Settings</h3>
                <p>Provide a Gemini API Key to enable real-time custom AI generations. Leave empty to use simulated high-quality assets.</p>
                <div className="input-wrapper">
                  <input 
                    type="password" 
                    id="gemini-api-key" 
                    placeholder="AIzaSy..."
                    value={apiInput}
                    onChange={(e) => setApiInput(e.target.value)}
                  />
                  <button id="save-api-key" className="btn btn-primary" onClick={handleSaveApiKey}>Save</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Workspace */}
      <div className="workspace-grid">
        {/* Left Strategy Setup */}
        <aside className="sidebar-panel">
          <div className="panel-card">
            <div className="card-header">
              <h2><Sparkles className="neon-color" size={18} /> Video Strategy</h2>
            </div>
            
            <div className="form-group">
              <label htmlFor="video-topic">What is your video about?</label>
              <textarea 
                id="video-topic" 
                placeholder="e.g. 5 Coding Habits That Will Make You a Millionaire..." 
                rows="3"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              ></textarea>
              
              <div className="topic-suggestions">
                {suggestions.map((s, idx) => (
                  <span 
                    key={idx} 
                    className="suggestion-chip"
                    onClick={() => setPrompt(s)}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group half-width">
                <label htmlFor="video-tone">Tone & Style</label>
                <select id="video-tone" value={tone} onChange={(e) => setTone(e.target.value)}>
                  <option value="energetic">Energetic & Hyped</option>
                  <option value="professional">Professional & Informative</option>
                  <option value="calm">Calm & Educational</option>
                  <option value="suspenseful">Suspenseful & Dramatic</option>
                  <option value="humorous">Humorous & Relaxed</option>
                </select>
              </div>
              
              <div className="form-group half-width">
                <label htmlFor="video-duration">Target Length</label>
                <select id="video-duration" value={duration} onChange={(e) => setDuration(e.target.value)}>
                  <option value="shorts">Shorts (&lt; 60s)</option>
                  <option value="short-video">Standard (3-5 min)</option>
                  <option value="mid-video">Medium (5-10 min)</option>
                  <option value="long-video">Long Form (10+ min)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="bg-music">Background Music</label>
              <select id="bg-music" value={bgMusicStyle} onChange={(e) => setBgMusicStyle(e.target.value)}>
                <option value="ambient">Chill Lofi Beats</option>
                <option value="energetic">Upbeat & Energetic</option>
                <option value="suspenseful">Dramatic Synth drone</option>
              </select>
            </div>

            <button 
              id="generate-btn" 
              className="btn btn-primary btn-block btn-glow"
              onClick={handleGenerate}
              disabled={taskStatus === 'generating'}
            >
              <Zap size={16} /> Generate Content Suite
            </button>
          </div>

          {/* Performance Dashboard */}
          <div className="panel-card stats-card">
            <div className="card-header">
              <h3><BarChart2 size={16} /> Production Audits</h3>
            </div>
            <div className="stats-grid">
              <div className="stat-item">
                <span className="stat-label">Est. Length</span>
                <span className="stat-val">{estimatedLength}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Words count</span>
                <span className="stat-val">{wordCount}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">SEO Score</span>
                <span className="stat-val">{seoScore}%</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Video Format</span>
                <span className="stat-val">{pipelineState ? "HD MP4" : "N/A"}</span>
              </div>
            </div>
            <div className="seo-tips-box">
              <h4>Direct Integration Tip</h4>
              <p>By default, if you don't enter a Gemini Key, the pipeline runs using simulated scripts and stitches real visuals to verify the local workflow executes flawlessly.</p>
            </div>
          </div>
        </aside>

        {/* Right Tabbed Main Screen */}
        <main className="content-panel">
          <nav className="nav-tabs">
            <button 
              className={`tab-link ${activeTab === 'tab-script' ? 'active' : ''}`}
              onClick={() => setActiveTab('tab-script')}
            >
              <FileText size={16} /> Script & Voice-Over
            </button>
            <button 
              className={`tab-link ${activeTab === 'tab-thumbnail' ? 'active' : ''}`}
              onClick={() => setActiveTab('tab-thumbnail')}
            >
              <ImageIcon size={16} /> Thumbnail Maker
            </button>
            <button 
              className={`tab-link ${activeTab === 'tab-metadata' ? 'active' : ''}`}
              onClick={() => setActiveTab('tab-metadata')}
            >
              <Hash size={16} /> SEO Meta & Tags
            </button>
            <button 
              className={`tab-link ${activeTab === 'tab-shorts' ? 'active' : ''}`}
              onClick={() => setActiveTab('tab-shorts')}
            >
              <Smartphone size={16} /> Shorts Captions
            </button>
            <button 
              className={`tab-link ${activeTab === 'tab-video-studio' ? 'active' : ''}`}
              onClick={() => setActiveTab('tab-video-studio')}
            >
              <Clapperboard size={16} /> Video Studio
            </button>
          </nav>

          {/* TAB: Script & Voice-over */}
          {activeTab === 'tab-script' && (
            <section className="tab-content active">
              {!pipelineState ? (
                <div className="empty-state">
                  <FileText className="empty-icon" />
                  <h3>No content suite generated yet</h3>
                  <p>Type in your video strategy idea in the left sidebar and click "Generate Content Suite" to trigger the LangGraph automation engine.</p>
                </div>
              ) : (
                <div className="script-segments-list">
                  {pipelineState.scenes.map((scene, i) => (
                    <div key={i} className="segment-card">
                      <div className="segment-index-box">
                        <span className="num">{scene.scene_index}</span>
                        <span className="label">Scene</span>
                      </div>
                      
                      <div className="segment-content-box">
                        <div className="segment-section">
                          <span className="segment-section-title">Visual Storyboard Action</span>
                          <div className="segment-visual-prompt">{scene.visual_description}</div>
                        </div>

                        <div className="segment-section">
                          <span className="segment-section-title">Spoken Narration (Speech Audio)</span>
                          <p className="segment-narration-text">{scene.spoken_text}</p>
                        </div>

                        <div className="segment-card-footer">
                          <div className="segment-asset-indicator">
                            <span className="indicator-item done"><CheckCircle size={12} /> Audio Track ready</span>
                            <span className="indicator-item done"><CheckCircle size={12} /> Storyboard Frame ready</span>
                          </div>
                          
                          <button 
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              // Play individual audio clip
                              const audio = new Audio(scene.audio_path);
                              audio.play();
                            }}
                          >
                            <Play size={12} /> Listen
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TAB: Thumbnail Maker */}
          {activeTab === 'tab-thumbnail' && (
            <section className="tab-content active">
              <div className="thumbnail-workspace">
                <div className="thumbnail-preview-board">
                  <canvas ref={canvasRef} id="thumbnail-canvas" width="1280" height="720"></canvas>
                  <div className="drag-hint"><Move size={12} /> Reposition titles dynamically by selecting styles in the controller panel.</div>
                </div>

                <div className="thumbnail-controls-panel">
                  <h3>Thumbnail Customizer</h3>
                  
                  <div className="form-group">
                    <label>Main Header Text</label>
                    <input 
                      type="text" 
                      value={thumbHeader}
                      onChange={(e) => setThumbHeader(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label>Accent / Subtitle Text</label>
                    <input 
                      type="text" 
                      value={thumbAccent}
                      onChange={(e) => setThumbAccent(e.target.value)}
                    />
                  </div>

                  <div className="control-grid">
                    <div className="form-group">
                      <label>Font Family</label>
                      <select value={thumbFont} onChange={(e) => setThumbFont(e.target.value)}>
                        <option value="Outfit">Outfit</option>
                        <option value="Impact">Impact</option>
                        <option value="Arial Black">Arial Black</option>
                        <option value="JetBrains Mono">JetBrains Mono</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Background Preset</label>
                      <select value={thumbBgStyle} onChange={(e) => setThumbBgStyle(e.target.value)}>
                        <option value="neon-blue-purple">Neon Cyan-Indigo</option>
                        <option value="dark-sunset">Dark Sunset Glow</option>
                        <option value="toxic-slime">Toxic Cyber green</option>
                        <option value="custom">Flat Solid Color</option>
                      </select>
                    </div>
                  </div>

                  <div className="control-grid">
                    <div className="form-group">
                      <label>Header Color</label>
                      <input 
                        type="color" 
                        value={thumbTextColor} 
                        onChange={(e) => setThumbTextColor(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Accent Color</label>
                      <input 
                        type="color" 
                        value={thumbAccentColor} 
                        onChange={(e) => setThumbAccentColor(e.target.value)}
                      />
                    </div>
                  </div>

                  {thumbBgStyle === 'custom' && (
                    <div className="form-group">
                      <label>Flat Background Color</label>
                      <input 
                        type="color" 
                        value={thumbFlatColor} 
                        onChange={(e) => setThumbFlatColor(e.target.value)}
                      />
                    </div>
                  )}

                  <div className="control-grid">
                    <div className="form-group flex-row">
                      <input 
                        type="checkbox" 
                        id="stroke" 
                        checked={thumbStroke}
                        onChange={(e) => setThumbStroke(e.target.checked)}
                      />
                      <label htmlFor="stroke">Black Border Outline</label>
                    </div>
                    <div className="form-group flex-row">
                      <input 
                        type="checkbox" 
                        id="shadow" 
                        checked={thumbShadow}
                        onChange={(e) => setThumbShadow(e.target.checked)}
                      />
                      <label htmlFor="shadow">Neon Glow Blur</label>
                    </div>
                  </div>

                  <div className="action-buttons-group">
                    <button className="btn btn-primary" onClick={handleDownloadThumbnail}>
                      <Download size={14} /> Export Thumbnail (1280x720)
                    </button>
                    <label className="btn btn-secondary cursor-pointer text-center">
                      Upload Custom BG
                      <input type="file" className="hidden" accept="image/*" onChange={handleCustomBgUpload} />
                    </label>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* TAB: SEO Meta */}
          {activeTab === 'tab-metadata' && (
            <section className="tab-content active">
              {!pipelineState ? (
                <div className="empty-state">
                  <Hash className="empty-icon" />
                  <h3>No SEO metadata generated yet</h3>
                  <p>Optimize your video by running the content generation suite first.</p>
                </div>
              ) : (
                <div className="metadata-workspace">
                  <div className="meta-section">
                    <div className="meta-section-header">
                      <h3>Optimized Description (with Chapters)</h3>
                      <button 
                        className="btn btn-secondary btn-sm"
                        onClick={() => copyToClipboard(generatedDescription, "Description copied to clipboard!")}
                      >
                        <Clipboard size={12} /> Copy Description
                      </button>
                    </div>
                    <textarea 
                      rows="10" 
                      readOnly 
                      value={generatedDescription}
                    />
                  </div>

                  <div className="meta-section">
                    <div className="meta-section-header">
                      <h3>Recommended Search Tags</h3>
                      <button 
                        className="btn btn-secondary btn-sm"
                        onClick={() => copyToClipboard(generatedTags, "Tags copied to clipboard!")}
                      >
                        <Clipboard size={12} /> Copy Comma-Separated
                      </button>
                    </div>
                    <textarea 
                      rows="3" 
                      readOnly 
                      value={generatedTags}
                    />
                  </div>
                </div>
              )}
            </section>
          )}

          {/* TAB: Shorts Captions */}
          {activeTab === 'tab-shorts' && (
            <section className="tab-content active">
              {!pipelineState ? (
                <div className="empty-state">
                  <Smartphone className="empty-icon" />
                  <h3>No TikTok captions planned yet</h3>
                  <p>Check caption sequences and kinetic rendering by running the suite creator.</p>
                </div>
              ) : (
                <div className="shorts-workspace">
                  <div className="captions-text-column">
                    <div className="captions-header">
                      <h3>TikTok / Shorts Word Segments</h3>
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => setPhonePlaying(!phonePlaying)}
                      >
                        {phonePlaying ? <Square size={12} /> : <Play size={12} />} 
                        {phonePlaying ? 'Stop Preview' : 'Animate Preview'}
                      </button>
                    </div>
                    <div className="captions-list">
                      {pipelineState.scenes.map((sc, scIdx) => (
                        <div key={scIdx} className="caption-line-item">
                          <span className="caption-num">#{scIdx+1}</span>
                          <p>{sc.spoken_text}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="phone-preview-column">
                    <div className="smartphone-frame">
                      <div className="phone-speaker"></div>
                      <div className="phone-screen">
                        <div className="phone-video-bg">
                          <div className="phone-glow-mesh"></div>
                        </div>
                        
                        <div className="shorts-right-actions">
                          <div className="short-action-item">👍 150K</div>
                          <div className="short-action-item">💬 8.2K</div>
                          <div className="short-action-item">🔗 Share</div>
                        </div>

                        <div className="shorts-bottom-info">
                          <span className="shorts-user">@creatorflow_ai</span>
                          <span className="shorts-caption-title">{prompt}</span>
                        </div>

                        <div className="kinetic-caption-display">
                          {phoneCaptionWord.toUpperCase()}
                        </div>
                      </div>
                      <div className="phone-home-indicator"></div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* TAB: Video Studio (Player Screen) */}
          {activeTab === 'tab-video-studio' && (
            <section className="tab-content active">
              {!pipelineState ? (
                <div className="empty-state">
                  <Clapperboard className="empty-icon" />
                  <h3>Video Studio is empty</h3>
                  <p>Compile and render the video segments using the LangGraph engine to unlock playbacks.</p>
                </div>
              ) : (
                <div className="video-studio-workspace">
                  <div className="video-player-container">
                    <div className="video-screen">
                      {/* Real video player to play the output MP4 compiled on the backend! */}
                      <video 
                        ref={videoPlayerRef}
                        src={pipelineState.video_url} 
                        style={{ width: '100%', height: '100%', objectFit: 'contain', zIndex: 3 }}
                        onTimeUpdate={handleVideoTimeUpdate}
                        onLoadedMetadata={handleVideoLoadedMetadata}
                        onClick={handlePlayVideo}
                      />
                      
                      {/* Show active scene visualizer details overlaid */}
                      <div className="director-broll-overlay">
                        🎞️ Scene {currentSceneIdx + 1}: {pipelineState.scenes[currentSceneIdx]?.visual_description}
                      </div>

                      <div className="video-subtitles-overlay">
                        {pipelineState.scenes[currentSceneIdx]?.spoken_text}
                      </div>
                    </div>

                    <div className="player-controls-bar">
                      <button 
                        className="player-control-btn"
                        onClick={() => {
                          const video = videoPlayerRef.current;
                          if (video) video.currentTime = 0;
                        }}
                      >
                        <SkipBack size={16} />
                      </button>
                      <button 
                        className="player-control-btn play-btn"
                        onClick={handlePlayVideo}
                      >
                        {videoPlaying ? <Square size={18} /> : <Play size={18} />}
                      </button>
                      <button 
                        className="player-control-btn"
                        onClick={() => {
                          const video = videoPlayerRef.current;
                          if (video) video.currentTime = video.duration;
                        }}
                      >
                        <SkipForward size={16} />
                      </button>

                      <div className="timeline-slider-wrapper">
                        <span className="time-display">{formatTime(videoTime)}</span>
                        <input 
                          type="range" 
                          min="0" 
                          max={videoDuration || 100} 
                          value={videoTime} 
                          onChange={handleTimelineChange}
                        />
                        <span className="time-display">{formatTime(videoDuration)}</span>
                      </div>

                      <div className="player-volume-control">
                        <button className="player-control-btn" onClick={toggleMute}>
                          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                        </button>
                        <input 
                          type="range" 
                          min="0" 
                          max="1" 
                          step="0.05"
                          value={isMuted ? 0 : volume} 
                          onChange={handleVolumeChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="production-controls-panel">
                    <h3>Video Status</h3>
                    <p className="panel-desc">Your video has been successfully synchronized with sound effects and subtitle overlays on the FastAPI server.</p>
                    
                    <div className="production-summary-box">
                      <div className="summary-row">
                        <span>Resolution:</span>
                        <strong>720p HD (1280x720)</strong>
                      </div>
                      <div className="summary-row">
                        <span>Quality check:</span>
                        <strong className="text-success">{pipelineState.quality_report?.integrity_check || "Passed"}</strong>
                      </div>
                      <div className="summary-row">
                        <span>Size:</span>
                        <strong>{((pipelineState.quality_report?.file_size_bytes || 0) / 1024 / 1024).toFixed(2)} MB</strong>
                      </div>
                    </div>

                    <a 
                      href={pipelineState.video_url} 
                      download="creatorflow_video.mp4" 
                      className="btn btn-primary btn-block btn-lg btn-glow text-center"
                    >
                      <Download size={16} /> Download Final MP4
                    </a>
                  </div>
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="app-footer">
        <p>CreatorFlow AI Studio - Multi-Agent LangGraph Video Orchestrator. Powered by Gemini & FastAPI.</p>
        {pipelineState && (
          <button 
            className="btn btn-secondary" 
            onClick={() => copyToClipboard(JSON.stringify(pipelineState, null, 2), "Configuration suite settings exported to clipboard.")}
          >
            <Archive size={14} /> Export Config Suite
          </button>
        )}
      </footer>

      {/* Render Modal */}
      {showRenderModal && (
        <div className="render-modal">
          <div className="render-modal-content">
            <div className="render-header">
              <h3>
                {taskStatus === 'generating' ? (
                  <Loader className="animate-spin text-secondary" size={18} />
                ) : taskStatus === 'done' ? (
                  <CheckCircle className="text-success" size={18} />
                ) : (
                  <Trash2 className="text-error" size={18} />
                )}
                LangGraph Video Production
              </h3>
              <span className="render-status">
                {taskStatus === 'generating' ? 'Orchestrating Agents...' : taskStatus === 'done' ? 'Compilation Complete' : 'Task Failed'}
              </span>
            </div>
            
            <div className="progress-bar-container">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            {/* Live pipeline steps */}
            <div className="render-stages-list">
              <div className={`render-stage-row ${progress >= 10 ? 'completed' : progress > 0 ? 'active' : ''}`}>
                <span>1. Prompt strategic analysis</span>
              </div>
              <div className={`render-stage-row ${progress >= 30 ? 'completed' : progress >= 10 ? 'active' : ''}`}>
                <span>2. Audience target research</span>
              </div>
              <div className={`render-stage-row ${progress >= 45 ? 'completed' : progress >= 30 ? 'active' : ''}`}>
                <span>3. Narration Script writing</span>
              </div>
              <div className={`render-stage-row ${progress >= 65 ? 'completed' : progress >= 45 ? 'active' : ''}`}>
                <span>4. Visual Storyboard mapping</span>
              </div>
              <div className={`render-stage-row ${progress >= 80 ? 'completed' : progress >= 65 ? 'active' : ''}`}>
                <span>5. Synthesizing voice & media assets</span>
              </div>
              <div className={`render-stage-row ${progress >= 90 ? 'completed' : progress >= 80 ? 'active' : ''}`}>
                <span>6. MoviePy FFmpeg video compilation</span>
              </div>
              <div className={`render-stage-row ${progress >= 100 ? 'completed' : progress >= 90 ? 'active' : ''}`}>
                <span>7. Automated quality control review</span>
              </div>
            </div>

            {/* Console Log screen */}
            <div className="render-log-container">
              {logs.map((log, idx) => (
                <div key={idx} className="render-log-line">{log}</div>
              ))}
            </div>

            {taskStatus !== 'generating' && (
              <div className="render-complete-actions">
                {taskStatus === 'done' && (
                  <div className="success-message">
                    <PartyPopper className="text-success success-party-icon" />
                    <h4>Orchestration completed!</h4>
                    <p>All assets have been stitched successfully. You can now play the video in the Video Studio tab.</p>
                  </div>
                )}
                {taskStatus === 'done' && (
                  <button 
                    className="btn btn-primary btn-block" 
                    onClick={() => {
                      setShowRenderModal(false);
                      setActiveTab('tab-video-studio');
                    }}
                  >
                    Open Video Studio
                  </button>
                )}
                <button 
                  className="btn btn-secondary btn-block" 
                  onClick={() => setShowRenderModal(false)}
                >
                  Close Window
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
