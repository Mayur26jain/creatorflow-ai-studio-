FROM python:3.12-slim

# Install basic system build dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Force moviepy / imageio to pre-download the static FFmpeg binary at build time
RUN python -c "import imageio_ffmpeg; print('FFmpeg binary path:', imageio_ffmpeg.get_ffmpeg_exe())"

# Copy backend codebase
COPY . .

# Expose FastAPI default port
EXPOSE 8000

# Command to execute
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
