# Meeting Intelligence - AI-Powered Meeting Summarizer

A full-stack application that records meetings, transcribes audio using Whisper, and generates intelligent summaries and project insights using Groq AI.

## Project Overview

Meeting Intelligence helps teams:
- **Record and transcribe** meeting audio automatically
- **Generate AI summaries** with key discussion points, action items, and decisions
- **Track project intelligence** as meetings are analyzed
- **Manage projects** with real-time meeting history and progress tracking

## Features

### Dashboard
- Create new projects with name and description
- Search projects by name or description
- View all projects with meeting counts and last update dates
- Navigate between dashboard and project detail views

### Project Management
- View project name, description, and last updated date
- See real-time summary cards:
  - Overall project status
  - Open action items count
  - Current blockers
  - Key decisions recorded
- View progress overview based on all meetings

### Meeting Upload & Analysis
- Upload audio files (MP3, WAV, M4A, etc.)
- Give meetings custom names
- Backend automatically:
  - Transcribes audio using Whisper AI
  - Generates summaries using Groq LLM
  - Extracts key metrics (discussion points, action items, blockers, decisions)
- View analysis before saving
- Save meeting to project history

### Meeting History
- View all meetings for a project
- See meeting date and summary snippet
- Open full analysis (discussion points, action items, blockers, transcript)

## Tech Stack

### Frontend
- **HTML5 / CSS3 / JavaScript**
- Pure vanilla JS (no frameworks)
- Responsive design (desktop & mobile)
- SaaS-style UI inspired by Jira, Notion, Linear

### Backend
- **Python** with **FastAPI**
- **Whisper AI** for audio transcription
- **Groq LLM** for intelligent summarization
- CORS-enabled for frontend integration
- File storage for projects and meetings

### Infrastructure
- Frontend deployment: **Vercel** (or any static hosting)
- Backend deployment: **Railway**, **Render**, **Heroku**, or your own server
- Audio files stored in project directories
- JSON-based project and meeting data storage

---

## Local Development Setup

### Prerequisites
- Python 3.9+
- Node.js 16+ (optional, only if using build tools)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/meeting-intelligence.git
cd meeting-intelligence
```

### 2. Backend Setup

```bash
cd backend

# Create a virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
echo GROQ_API_KEY=your_groq_api_key_here > .env

# Start the backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at: `http://localhost:8000`

### 3. Frontend Setup

```bash
cd frontend

# Start a local web server (Python)
python -m http.server 8080

# Or use Node's http-server:
npx http-server -p 8080
```

The frontend will be available at: `http://localhost:8080`

### Get API Keys

#### Groq API Key
1. Go to [console.groq.com](https://console.groq.com)
2. Sign up or log in
3. Create an API key
4. Add to backend `.env` file: `GROQ_API_KEY=your_key_here`

---

## Deployment

### Frontend Deployment on Vercel

#### Using Vercel CLI (Recommended)

```bash
# Install Vercel CLI globally
npm install -g vercel

# Navigate to frontend folder
cd frontend

# Deploy
vercel

# Follow prompts and enter your Vercel project name
# Vercel will automatically detect it's a static site and deploy
```

#### Using GitHub + Vercel Web UI

1. Push your code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/meeting-intelligence.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Select "frontend" as the root directory
6. Click "Deploy"
7. Set environment variables (if needed):
   - **VITE_API_URL** = your backend API URL (e.g., `https://your-backend.com`)

#### Configure Frontend for Production

Update `frontend/app.js` to use your backend URL:

```javascript
// Change this line:
const baseUrl = "http://localhost:8000";

// To your production backend URL:
const baseUrl = "https://your-backend-domain.com";
```

### Backend Deployment on Railway

Railway is the easiest option for Python/FastAPI deployment.

#### Step 1: Push Code to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/meeting-intelligence.git
git push -u origin main
```

#### Step 2: Deploy on Railway

1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub"
4. Authorize Railway and select your repository
5. Railway will auto-detect it's a Python project
6. In the "Variables" section, add:
   - `GROQ_API_KEY` = your API key
7. Railway will automatically create a domain (e.g., `https://your-project.railway.app`)
8. Click "Deploy"

#### Step 3: Update Frontend with Backend URL

After getting your Railway backend URL, update `frontend/app.js`:

```javascript
const baseUrl = "https://your-project.railway.app";
```

Redeploy on Vercel for changes to take effect.

### Backend Deployment on Render (Alternative)

1. Go to [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Fill in:
   - **Name**: meeting-intelligence-api
   - **Environment**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port 8000`
5. Add environment variables:
   - `GROQ_API_KEY` = your key
6. Click "Create Web Service"

---

## Project Structure

```
meeting-intelligence/
├── frontend/                  # Vercel deployment
│   ├── index.html            # Main HTML
│   ├── app.js                # Application logic
│   ├── styles.css            # Styling
│   └── vercel.json           # Vercel config
│
├── backend/                   # Railway/Render deployment
│   ├── app/
│   │   ├── main.py           # FastAPI app & routes
│   │   ├── core/
│   │   │   └── config.py     # Configuration
│   │   ├── api/               # API endpoints
│   │   ├── services/          # Business logic
│   │   ├── whisper_service.py # Audio transcription
│   │   └── groq_service.py    # AI summaries
│   ├── data/                  # Project & meeting data (JSON)
│   ├── uploads/               # Temporary audio files
│   ├── requirements.txt       # Python dependencies
│   ├── .env                   # Environment variables
│   └── README.md              # Backend-specific docs
│
└── README.md                  # This file
```

---

## Environment Variables

### Backend (.env file)
```
GROQ_API_KEY=your_groq_api_key_here
```

### Frontend (in app.js)
```javascript
const baseUrl = "https://your-backend-domain.com";
```

---

## API Endpoints

### Projects
- `GET /projects` - List all projects
- `GET /projects/{project_id}` - Get project details
- `POST /projects/create` - Create new project

### Meetings
- `GET /projects/{project_id}/meetings` - List meetings for a project
- `GET /projects/{project_id}/meetings/{meeting_id}` - Get meeting details
- `POST /upload` - Upload and analyze meeting audio
- `POST /projects/update` - Update project with meeting data

---

## Git Workflow

### First Time Setup

```bash
# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Meeting Intelligence app"

# Create main branch
git branch -M main

# Add remote repository
git remote add origin https://github.com/yourusername/meeting-intelligence.git

# Push to GitHub
git push -u origin main
```

### Making Changes

```bash
# Check status
git status

# Stage changes
git add .

# Commit with message
git commit -m "Describe what you changed"

# Push to GitHub
git push origin main
```

### Deploying After Changes

**Frontend**: Changes pushed to GitHub will auto-deploy on Vercel
**Backend**: Changes pushed to GitHub will auto-deploy on Railway/Render

---

## Troubleshooting

### Backend won't start
```bash
# Make sure virtual environment is activated
source venv/bin/activate  # Mac/Linux
venv\Scripts\activate     # Windows

# Check dependencies
pip install -r requirements.txt

# Check port 8000 is free
# Kill process on port 8000 if needed
```

### Frontend can't connect to backend
1. Check backend URL in `app.js`
2. Ensure backend is running: `http://backend-url/` should return `{"message": "Meeting Summarizer API"}`
3. Check CORS is enabled (it is by default)

### Upload fails
1. Verify Groq API key is valid
2. Check file size (keep under 100MB)
3. Verify audio format is supported (MP3, WAV, M4A, etc.)

### Vercel deployment fails
1. Ensure `frontend` folder has `index.html` at root
2. Set `Root Directory` to `frontend` in Vercel settings
3. No build steps needed (it's static HTML/CSS/JS)

### Railway/Render deployment fails
1. Verify `requirements.txt` exists and has all dependencies
2. Check `Start Command`: should be `uvicorn app.main:app --host 0.0.0.0 --port 8000`
3. Verify environment variables are set in the platform

---

## Future Enhancements

- [ ] Real-time collaboration during meetings
- [ ] Export meeting summaries as PDF
- [ ] Meeting transcripts with speaker identification
- [ ] Integration with calendar tools (Google Calendar, Outlook)
- [ ] Slack notifications for action items
- [ ] Advanced search across all meetings
- [ ] Custom meeting templates
- [ ] Meeting analytics and KPIs

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make your changes
4. Commit: `git commit -m "Add your feature"`
5. Push: `git push origin feature/your-feature`
6. Open a Pull Request

---

## License

MIT License - feel free to use this project for personal or commercial purposes.

---

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Open an issue on GitHub
3. Review API documentation in `backend/README.md`

---

## Deployment Checklist

- [ ] Backend environment variables set (GROQ_API_KEY)
- [ ] Frontend API URL updated to production backend
- [ ] Backend deployed and tested (visit `/` endpoint)
- [ ] Frontend deployed and tested
- [ ] CORS working (check browser console)
- [ ] Audio uploads working
- [ ] Summaries generating correctly

---

**Happy analyzing! 🚀**
