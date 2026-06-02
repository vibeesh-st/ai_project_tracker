# Meeting Intelligence Backend

FastAPI-based backend for audio transcription and AI-powered meeting summarization.

## Quick Start

### Requirements
- Python 3.9+
- Groq API Key ([get one free here](https://console.groq.com))

### Setup

```bash
# Create virtual environment
python -m venv venv

# Activate
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
echo GROQ_API_KEY=your_key_here > .env

# Run server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Server runs at: `http://localhost:8000`

---

## Environment Variables

**`.env` file in backend root:**

```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxx
```

No other variables needed for local development.

---

## API Endpoints

### Health Check
```
GET /
Response: {"message": "Meeting Summarizer API"}
```

### Projects

#### List all projects
```
GET /projects
Response: [
  {
    "project_id": "uuid",
    "project_name": "Project Name",
    "project_description": "Description",
    "client_name": "Client Name",
    "status": "Not started",
    "stats": {"total_meetings": 0, "last_meeting_at": null}
  }
]
```

#### Get project details
```
GET /projects/{project_id}
Response: (full project object with all fields)
```

#### Create project
```
POST /projects/create
Form Parameters:
  - project_name (required): string
  - description (optional): string
  - client_name (optional): string (defaults to "N/A")
  - start_date (optional): string
  - expected_end_date (optional): string
  - project_owner (optional): string (defaults to "Unassigned")
  - team_members (optional): JSON array string
  - status (optional): "Not started" | "In progress" | "Completed"

Response: {"project_id": "uuid"}
```

### Meetings

#### List meetings for project
```
GET /projects/{project_id}/meetings
Response: [
  {
    "id": "uuid",
    "meeting_name": "Meeting Name",
    "filename": "audio.mp3",
    "created_at": "2026-06-02 10:30:00",
    "summary": {
      "meeting_overview": "Brief overview...",
      "key_discussion_points": ["Point 1", "Point 2"],
      "action_items": [{"task": "Do X", "deadline": "Friday", "owner": null}],
      "blockers_risks": ["Blocker 1"],
      "decisions_made": ["Decision 1"]
    }
  }
]
```

#### Get single meeting
```
GET /projects/{project_id}/meetings/{meeting_id}
Response: (full meeting object with transcription)
```

#### Upload and analyze meeting
```
POST /upload
Form Parameters:
  - project_id (required): string
  - meeting_name (optional): string (defaults to filename)
  - file (required): audio file (MP3, WAV, M4A, etc.)

Response: {
  "id": "uuid",
  "meeting_name": "My Meeting",
  "filename": "audio.mp3",
  "transcription": "Full transcribed text...",
  "summary": {
    "meeting_overview": "...",
    "key_discussion_points": [...],
    "action_items": [...],
    "blockers_risks": [...],
    "decisions_made": [...]
  },
  "created_at": "2026-06-02 10:30:00"
}
```

Upload time depends on:
- File size (1-5 mins typical)
- Groq API availability
- Whisper transcription speed

#### Update project with meeting insights
```
POST /projects/update
Form Parameters:
  - project_id (required): string
  - meeting_id (required): string

Response: (updated project object with new insights)
```

---

## Project Structure

```
backend/
├── app/
│   ├── main.py                 # FastAPI app, all routes
│   ├── groq_service.py         # AI summarization logic
│   ├── whisper_service.py      # Audio transcription
│   ├── core/
│   │   └── config.py           # Configuration, paths
│   ├── api/                    # API endpoint modules (empty, routes in main.py)
│   ├── services/               # Business logic
│   │   ├── project_service.py  # Project creation & management
│   │   ├── meeting_service.py  # Meeting data building
│   │   └── storage_service.py  # File I/O utilities
│   └── middleware/             # CORS, auth (future)
├── data/
│   └── projects/               # JSON storage (created at runtime)
├── uploads/                    # Temporary audio files (created at runtime)
├── requirements.txt            # Python dependencies
├── .env                        # Environment variables (create this)
└── README.md                   # This file
```

---

## Project Data Structure

### Project JSON Format
```json
{
  "project_id": "uuid",
  "project_name": "My Project",
  "project_description": "A description",
  "client_name": "Client Name",
  "start_date": "2026-06-01",
  "expected_end_date": "2026-12-31",
  "project_owner": "John Doe",
  "team_members": ["Alice", "Bob", "Carol"],
  "status": "In progress",
  "current_status": "In progress",
  "progress": [],
  "requirements": [],
  "tasks": [],
  "risks": [],
  "decisions": [],
  "deadlines": [],
  "team_updates": [],
  "dependencies": [],
  "blockers": [],
  "deliverables": [],
  "created_at": "2026-06-02T09:14:41.332326+00:00",
  "updated_at": "2026-06-02T09:14:41.332347+00:00",
  "stats": {
    "total_meetings": 3,
    "last_meeting_at": "2026-06-02T10:30:00"
  }
}
```

**Storage location**: `data/projects/{project_id}/project.json`

### Meeting JSON Format
```json
{
  "id": "uuid",
  "meeting_name": "Sprint Planning",
  "filename": "recording.mp3",
  "transcription": "Full transcribed text from audio...",
  "summary": {
    "meeting_overview": "Team discussed Q2 roadmap...",
    "key_discussion_points": [
      "New feature A",
      "Bug fixes in module B",
      "Performance improvements"
    ],
    "action_items": [
      {"task": "Implement feature A", "owner": "Alice", "deadline": "June 15"},
      {"task": "Deploy bug fixes", "owner": "Bob", "deadline": "June 10"}
    ],
    "blockers_risks": [
      "API rate limiting may impact performance",
      "Need design approval for UI"
    ],
    "decisions_made": [
      "Decided to prioritize performance over new features",
      "Will use new framework for frontend"
    ]
  },
  "created_at": "2026-06-02 10:30:00"
}
```

**Storage location**: `data/projects/{project_id}/meetings/{meeting_id}.json`

---

## AI Model Configuration

### Whisper (Audio Transcription)
- **Model**: OpenAI Whisper (via Groq)
- **Accuracy**: 95%+ for clear audio
- **Languages**: 99+ languages supported
- **Speed**: ~1 min audio = ~10 seconds processing

### Groq LLM (Summarization)
- **Model**: LLaMA 2 70B (via Groq)
- **Speed**: ~5-10 seconds per summary
- **Cost**: Free tier available at [console.groq.com](https://console.groq.com)
- **Capabilities**:
  - Extract key discussion points
  - Generate action items with deadlines
  - Identify blockers and risks
  - Record decisions and commitments

---

## Deployment

### Local Development
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Production on Railway

1. Push to GitHub
2. Go to [railway.app](https://railway.app)
3. New Project → Deploy from GitHub
4. Select your repo
5. Add environment variable: `GROQ_API_KEY=xxx`
6. Railway auto-detects Python and deploys

### Production on Render

1. Push to GitHub
2. Go to [render.com](https://render.com)
3. New Web Service → Connect GitHub
4. Settings:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port 8000`
5. Add environment: `GROQ_API_KEY=xxx`
6. Deploy

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t meeting-intelligence-api .
docker run -p 8000:8000 -e GROQ_API_KEY=your_key meeting-intelligence-api
```

---

## Testing Endpoints

### Using cURL

```bash
# Health check
curl http://localhost:8000/

# List projects
curl http://localhost:8000/projects

# Create project
curl -X POST http://localhost:8000/projects/create \
  -d "project_name=My Project" \
  -d "description=Test project" \
  -d "client_name=Test Client"

# Upload meeting
curl -X POST http://localhost:8000/upload \
  -F "project_id=PROJECT_UUID" \
  -F "meeting_name=Daily Standup" \
  -F "file=@meeting.mp3"
```

### Using Python

```python
import requests

# List projects
response = requests.get("http://localhost:8000/projects")
projects = response.json()

# Create project
response = requests.post("http://localhost:8000/projects/create", data={
    "project_name": "Q2 Planning",
    "description": "Strategic planning for Q2",
    "client_name": "Acme Inc"
})
project_id = response.json()["project_id"]

# Upload meeting
with open("meeting.mp3", "rb") as f:
    response = requests.post("http://localhost:8000/upload", files={
        "file": f
    }, data={
        "project_id": project_id,
        "meeting_name": "Sprint Planning"
    })
meeting_data = response.json()
print(meeting_data["summary"]["meeting_overview"])
```

---

## Troubleshooting

### Groq API Errors
```
Error: Invalid API key
```
- Check `.env` file has correct `GROQ_API_KEY`
- Verify key is active at [console.groq.com](https://console.groq.com)
- Restart server: `Ctrl+C` then run `uvicorn ...` again

### Upload Fails
```
Error: File not found / Permission denied
```
- Ensure `uploads/` and `data/` directories exist (auto-created)
- Check disk space available
- Verify file permissions

### Audio Not Transcribing
```
Whisper error: Audio too short / too long
```
- Audio should be at least 1 second
- Max file size: ~100MB
- Supported formats: MP3, WAV, M4A, OGG, FLAC, WEBM

### Memory/Performance Issues
- File size: Keep under 50MB for fast processing
- Parallel uploads: Handled automatically by FastAPI
- DB/Storage: Currently file-based (consider PostgreSQL for scale)

---

## Performance Tips

1. **Audio Quality**: Better audio = better transcription
   - Use external microphone over laptop mic
   - Minimize background noise
   - Record at 16kHz or 44.1kHz

2. **Groq Optimization**:
   - Keep summaries under 500 tokens
   - Batch multiple meetings if possible
   - Monitor API usage at [console.groq.com](https://console.groq.com)

3. **Storage**:
   - Current: JSON files (good for <10k meetings)
   - Future: Move to PostgreSQL for enterprise scale

---

## Future Enhancements

- [ ] Database integration (PostgreSQL)
- [ ] Speaker identification in transcripts
- [ ] Real-time transcription during meetings
- [ ] Meeting sentiment analysis
- [ ] Integration with Slack/Teams for notifications
- [ ] Custom summarization templates
- [ ] Meeting recordings storage (S3/GCS)
- [ ] WebSocket support for live updates
- [ ] Authentication & authorization
- [ ] Analytics dashboard

---

## Dependencies

All dependencies in `requirements.txt`:

```
fastapi               # Web framework
uvicorn              # ASGI server
python-dotenv        # .env configuration
groq                 # Groq API client
openai               # Whisper API (via Groq)
```

---

## License

MIT - Use freely for personal and commercial projects.

---

**Questions?** Check the main [README.md](../README.md) for full project docs.
