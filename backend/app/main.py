from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import uuid
import os
import json
from app.core.config import UPLOAD_DIR, BASE_DIR
from app.services.meeting_service import build_meeting_data
from app.services.project_service import create_project_folder
from app.services.storage_service import save_json, load_json, file_exists
from app.whisper_service import transcribe
from app.groq_service import summarize, update_project_report
from datetime import datetime, timezone

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Meeting Summarizer API"}

@app.get("/projects")
def api_list_projects():
    projects = []
    if os.path.exists(BASE_DIR):
        for project_id in sorted(os.listdir(BASE_DIR)):
            project_path = os.path.join(BASE_DIR, project_id, "project.json")
            if os.path.exists(project_path):
                try:
                    projects.append(load_json(project_path))
                except Exception:
                    continue
    return projects

@app.get("/projects/{project_id}")
def api_get_project(project_id: str):
    project_path = os.path.join(BASE_DIR, project_id, "project.json")
    if not os.path.exists(project_path):
        raise HTTPException(status_code=404, detail="Project not found")
    return load_json(project_path)

@app.get("/projects/{project_id}/meetings")
def api_list_meetings(project_id: str):
    project_dir = os.path.join(BASE_DIR, project_id)
    meetings_dir = os.path.join(project_dir, "meetings")

    if not os.path.exists(project_dir):
        raise HTTPException(status_code=404, detail="Project not found")

    meetings = []
    if os.path.exists(meetings_dir):
        for filename in sorted(os.listdir(meetings_dir)):
            if filename.endswith(".json"):
                meeting_path = os.path.join(meetings_dir, filename)
                try:
                    meeting_data = load_json(meeting_path)
                    meetings.append({
                        "id": meeting_data.get("id"),
                        "meeting_name": meeting_data.get("meeting_name"),
                        "filename": meeting_data.get("filename"),
                        "created_at": meeting_data.get("created_at"),
                        "summary": meeting_data.get("summary"),
                    })
                except Exception:
                    continue
    return meetings

@app.get("/projects/{project_id}/meetings/{meeting_id}")
def api_get_meeting(project_id: str, meeting_id: str):
    meeting_path = os.path.join(BASE_DIR, project_id, "meetings", f"{meeting_id}.json")
    if not os.path.exists(meeting_path):
        raise HTTPException(status_code=404, detail="Meeting not found")
    return load_json(meeting_path)

@app.post("/upload")
async def upload_audio(
    project_id: str,
    meeting_name: Optional[str] = Form(None),
    file: UploadFile = File(...)
):
    project_dir = os.path.join(BASE_DIR, project_id)
    meetings_dir = os.path.join(project_dir, "meetings")

    if not os.path.exists(project_dir):
        return {"error": "Project not found"}

    os.makedirs(meetings_dir, exist_ok=True)
    
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        while chunk := await file.read(1024 * 1024):  # 1 MB chunks
            buffer.write(chunk)

    transcript = transcribe(file_path)
    summary_raw = summarize(transcript)

    try:
        summary_json = json.loads(summary_raw)
    except Exception:
        summary_json = {
            "error": "Failed to parse model output",
            "raw": summary_raw
        }

    os.remove(file_path)

    meeting_data = build_meeting_data(meeting_name, file.filename, transcript, summary_json)

    save_json(os.path.join(meetings_dir, f"{meeting_data['id']}.json"), meeting_data)

    return meeting_data

@app.post("/projects/create")
def api_create_project(
    project_name: str,
    description: str = "",
    client_name: str = "N/A",
    start_date: str = "",
    expected_end_date: str = "",
    project_owner: str = "Unassigned",
    team_members: str = "[]",
    status: str = "Not started"
):
    project_id, _ = create_project_folder(
        project_name,
        client_name,
        start_date,
        expected_end_date,
        project_owner,
        team_members,
        status,
        description
    )

    return {"project_id": project_id}

@app.post("/projects/update")
def update_project(project_id: str, meeting_id: str):

    project_path = os.path.join(
        BASE_DIR,
        project_id,
        "project.json"
    )

    meeting_path = os.path.join(
        BASE_DIR,
        project_id,
        "meetings",
        f"{meeting_id}.json"
    )

    if not os.path.exists(project_path):
        return {"error": "Project not found"}

    if not os.path.exists(meeting_path):
        return {"error": "Meeting not found"}

    project_data = load_json(project_path)
    meeting_data = load_json(meeting_path)

    updated_project_raw = update_project_report(
        project_data,
        meeting_data
    )

    try:
        updated_project = json.loads(updated_project_raw)

        updated_project["last_updated"] = (
            datetime.now(timezone.utc).isoformat()
        )

        save_json(
            project_path,
            updated_project
        )

        return updated_project

    except Exception:
        return {
            "error": "Failed to parse model output",
            "raw": updated_project_raw
        }