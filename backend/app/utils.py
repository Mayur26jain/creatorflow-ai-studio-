import os
import random
import urllib.parse
import requests
import asyncio
import wave
import struct
import math
from PIL import Image, ImageDraw, ImageFont
import edge_tts
from moviepy.editor import ImageClip, AudioFileClip, concatenate_videoclips, CompositeAudioClip

# Map tone presets to Microsoft Edge TTS voices
TONE_VOICE_MAP = {
    "energetic": "en-US-AndrewNeural",
    "professional": "en-US-AvaNeural",
    "calm": "en-US-JennyNeural",
    "suspenseful": "en-US-GuyNeural",
    "humorous": "en-US-RyanNeural"
}

# Map background music styles to public royalty-free MP3 URLs
MUSIC_STYLE_URLS = {
    "ambient": "https://archive.org/download/classic-lofi-hiphop-beats/ChillLofiBeats.mp3",
    "energetic": "https://archive.org/download/classic-lofi-hiphop-beats/UpbeatBeats.mp3",
    "suspenseful": "https://archive.org/download/classic-lofi-hiphop-beats/DramaticSynthdrone.mp3"
}

def generate_offline_synth_music(output_path: str, duration_sec: float = 60.0, freq: float = 220.0):
    """Generates a simple ambient synthesised drone (sine wave chord) offline as fallback."""
    sample_rate = 22050
    num_samples = int(duration_sec * sample_rate)
    
    with wave.open(output_path, "wb") as wav_file:
        wav_file.setparams((1, 2, sample_rate, num_samples, "NONE", "not compressed"))
        for i in range(num_samples):
            t = float(i) / sample_rate
            val = (
                math.sin(2.0 * math.pi * freq * t) +
                math.sin(2.0 * math.pi * (freq * 1.25) * t) +
                math.sin(2.0 * math.pi * (freq * 1.5) * t)
            ) / 3.0
            
            fade_len = sample_rate * 2
            if i < fade_len:
                val *= (float(i) / fade_len)
            elif i > num_samples - fade_len:
                val *= (float(num_samples - i) / fade_len)
                
            packed = struct.pack("<h", int(val * 32767 * 0.4))
            wav_file.writeframes(packed)

def generate_offline_placeholder_image(text: str, save_path: str):
    """Generates a styled, dark cyber-neon placeholder image offline using Pillow."""
    width, height = 1280, 720
    img = Image.new('RGB', (width, height), color='#060913')
    draw = ImageDraw.Draw(img)
    
    # Draw cyber grid lines
    grid_gap = 60
    for i in range(0, width, grid_gap):
        draw.line([(i, 0), (i, height)], fill='#0c152b', width=1)
    for j in range(0, height, grid_gap):
        draw.line([(0, j), (width, j)], fill='#0c152b', width=1)
        
    # Draw glowing card boarder
    draw.rectangle([30, 30, width - 30, height - 30], outline='#8b5cf6', width=2)
    draw.rectangle([35, 35, width - 35, height - 35], outline='#00f2fe', width=1)
    
    # Load fonts
    font_title = None
    font_prompt = None
    font_paths = [
        "C:\\Windows\\Fonts\\arialbd.ttf",
        "C:\\Windows\\Fonts\\arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/System/Library/Fonts/Helvetica.ttc"
    ]
    for path in font_paths:
        if os.path.exists(path):
            try:
                font_title = ImageFont.truetype(path, 28)
                font_prompt = ImageFont.truetype(path, 34)
                break
            except Exception:
                continue
    if font_title is None:
        font_title = ImageFont.load_default()
        font_prompt = ImageFont.load_default()
        
    # Draw labels
    draw.text((60, 60), "VISUAL STORYBOARD FRAME", fill='#00f2fe', font=font_title)
    
    # Wrap visual description text
    words = text.split()
    lines = []
    current_line = []
    for word in words:
        current_line.append(word)
        test_line = " ".join(current_line)
        bbox = draw.textbbox((0, 0), test_line, font=font_prompt)
        w = bbox[2] - bbox[0]
        if w > width * 0.75:
            current_line.pop()
            lines.append(" ".join(current_line))
            current_line = [word]
    if current_line:
        lines.append(" ".join(current_line))
        
    # Draw wrapped text centered
    y_start = height / 2 - (len(lines) * 25)
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font_prompt)
        w = bbox[2] - bbox[0]
        draw.text(((width - w) / 2, y_start), line, fill='#ffffff', font=font_prompt)
        y_start += 50
        
    img.save(save_path, 'JPEG')

def generate_offline_synth_speech(output_path: str, text: str):
    """Generates a short placeholder hum/audio track offline for scene timing."""
    duration_sec = max(3.0, len(text.split()) / 2.5) # approx 2.5 words per second, min 3s
    sample_rate = 22050
    num_samples = int(duration_sec * sample_rate)
    
    with wave.open(output_path, "wb") as wav_file:
        wav_file.setparams((1, 2, sample_rate, num_samples, "NONE", "not compressed"))
        # Play 130 Hz base hum with 260 Hz overtone
        freq = 130.0
        for i in range(num_samples):
            t = float(i) / sample_rate
            val = (math.sin(2.0 * math.pi * freq * t) + math.sin(2.0 * math.pi * (freq * 2) * t) * 0.5) / 1.5
            
            # Simple rhythmic envelope to simulate speech syllables
            envelope = 0.4 + 0.3 * math.sin(2.0 * math.pi * 3.5 * t)
            val *= envelope
            
            # Fade in and out
            fade_len = sample_rate * 0.2
            if i < fade_len:
                val *= (float(i) / fade_len)
            elif i > num_samples - fade_len:
                val *= (float(num_samples - i) / fade_len)
                
            packed = struct.pack("<h", int(val * 32767 * 0.35))
            wav_file.writeframes(packed)

def download_music(style: str, save_path: str):
    """Downloads background music or generates an offline synth loop if download fails."""
    url = MUSIC_STYLE_URLS.get(style, MUSIC_STYLE_URLS["ambient"])
    try:
        response = requests.get(url, timeout=5, stream=True)
        if response.status_code == 200:
            with open(save_path, "wb") as f:
                for chunk in response.iter_content(chunk_size=8192):
                    f.write(chunk)
            return True
    except Exception as e:
        print(f"Failed to download background music ({e}). Generating synth beat fallback...")
    
    # Fallback: create synth wave loop
    generate_offline_synth_music(save_path, duration_sec=120.0)
    return True

def download_pollinations_image(prompt: str, save_path: str):
    """Downloads an image from Pollinations AI or generates a beautiful local fallback on SSL/network error."""
    encoded_prompt = urllib.parse.quote(prompt)
    seed = random.randint(1, 1000000)
    url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?width=1280&height=720&nologo=true&seed={seed}"
    try:
        response = requests.get(url, timeout=12)
        if response.status_code == 200:
            with open(save_path, "wb") as f:
                f.write(response.content)
            return True
    except Exception as e:
        print(f"Image generation download failed: {e}. Generating offline placeholder visual...")
        
    # Call offline image generator fallback
    generate_offline_placeholder_image(prompt, save_path)
    return True

async def generate_voice_over(text: str, tone: str, save_path: str):
    """Generates speech using edge-tts or generates local synthesised speech on SSL/network error."""
    voice = TONE_VOICE_MAP.get(tone.lower(), TONE_VOICE_MAP["professional"])
    try:
        communicate = edge_tts.Communicate(text, voice)
        await communicate.save(save_path)
        return True
    except Exception as e:
        print(f"Voiceover generation failed: {e}. Generating offline synthesised audio hum...")
        
    # Call offline speech audio generator fallback
    generate_offline_synth_speech(save_path, text)
    return True

def draw_subtitles_on_image(image_path: str, text: str, output_path: str):
    """Draws styled wrap-around subtitles over a base image using Pillow."""
    img = Image.open(image_path)
    draw = ImageDraw.Draw(img)
    width, height = img.size
    
    # Load fonts
    font = None
    font_paths = [
        "C:\\Windows\\Fonts\\arialbd.ttf",
        "C:\\Windows\\Fonts\\arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/System/Library/Fonts/Helvetica.ttc"
    ]
    for path in font_paths:
        if os.path.exists(path):
            try:
                font = ImageFont.truetype(path, 36)
                break
            except Exception:
                continue
    if font is None:
        font = ImageFont.load_default()
        
    # Wrap text
    words = text.split()
    lines = []
    current_line = []
    for word in words:
        current_line.append(word)
        test_line = " ".join(current_line)
        bbox = draw.textbbox((0, 0), test_line, font=font)
        w = bbox[2] - bbox[0]
        if w > width * 0.85:
            current_line.pop()
            lines.append(" ".join(current_line))
            current_line = [word]
    if current_line:
        lines.append(" ".join(current_line))
        
    # Compute coordinates for subtitle bounding box
    line_height = draw.textbbox((0, 0), "Test", font=font)[3] - draw.textbbox((0, 0), "Test", font=font)[1]
    padding = 12
    bar_height = (line_height + 8) * len(lines) + 2 * padding
    
    overlay = Image.new('RGBA', img.size, (0, 0, 0, 0))
    overlay_draw = ImageDraw.Draw(overlay)
    
    bar_top = height - bar_height - 45
    overlay_draw.rectangle([40, bar_top, width - 40, height - 35], fill=(0, 0, 0, 180))
    
    # Draw wrapped text centered
    y = bar_top + padding
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=font)
        w = bbox[2] - bbox[0]
        x = (width - w) / 2
        overlay_draw.text((x, y), line, fill=(255, 255, 255, 255), font=font)
        y += line_height + 8
        
    final_img = Image.alpha_composite(img.convert('RGBA'), overlay)
    final_img.convert('RGB').save(output_path, 'JPEG')

def compile_video(scenes: list, bg_music_path: str, output_path: str):
    """Compiles audio, images with subtitle overlays, and background music into a final MP4."""
    clips = []
    
    for scene in scenes:
        audio_path = scene["audio_path"]
        image_path = scene["image_path"]
        subtitle_text = scene["spoken_text"]
        
        # Paths for temporary file holding image with subtitle overlay
        sub_image_path = image_path.replace(".jpg", "_sub.jpg")
        draw_subtitles_on_image(image_path, subtitle_text, sub_image_path)
        
        # Load audio clip and calculate duration
        audio_clip = AudioFileClip(audio_path)
        duration = audio_clip.duration
        
        # Set video frame duration to match audio clip duration
        img_clip = ImageClip(sub_image_path).set_duration(duration)
        video_scene_clip = img_clip.set_audio(audio_clip)
        
        clips.append(video_scene_clip)
        scene["duration"] = duration
        
    # Stitch scenes sequentially
    final_video = concatenate_videoclips(clips, method="compose")
    
    # Load background music, scale volume to 12% and mix with video audio
    if os.path.exists(bg_music_path):
        bg_audio = AudioFileClip(bg_music_path).volumex(0.12).set_duration(final_video.duration)
        mixed_audio = CompositeAudioClip([final_video.audio, bg_audio])
        final_video = final_video.set_audio(mixed_audio)
        
    # Write to final MP4 file
    final_video.write_videofile(
        output_path,
        fps=24,
        codec="libx264",
        audio_codec="aac",
        temp_audiofile=output_path.replace(".mp4", "_temp_audio.m4a"),
        remove_temp=True
    )
    
    # Close resources
    final_video.close()
    for c in clips:
        c.close()
