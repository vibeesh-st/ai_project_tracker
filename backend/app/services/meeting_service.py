import uuid
import os
from datetime import datetime
from app.core.config import BASE_DIR, UPLOAD_DIR
from app.whisper_service import transcribe
from app.groq_service import summarize
from app.services.storage_service import save_json, load_json, delete_file

def process_meeting_upload(project_id: str, file, original_filename: str):
    project_dir = os.path.join(BASE_DIR, project_id)
    meetings_dir = os.path.join(project_dir, "meetings")

    if not os.path.exists(project_dir):
        return {"error": "Project not found"}

    os.makedirs(meetings_dir, exist_ok=True)
    
    filename = f"{uuid.uuid4()}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    return file_path, meetings_dir, filename

def build_meeting_data(meeting_name, filename, transcript, summary):
    return {
        "id": str(uuid.uuid4()),
        "meeting_name": meeting_name or filename,
        "filename": filename,
        "transcription": transcript,
        "summary": summary,
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }


