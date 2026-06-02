import os
import uuid
import json
from datetime import datetime, timezone
from app.core.config import BASE_DIR
from app.services.storage_service import save_json, load_json

def create_project_folder(
    project_name,
    client_name,
    start_date,
    expected_end_date,
    project_owner,
    team_members,
    status="Not started",
    description=""
):
    project_id = str(uuid.uuid4())
    project_dir = os.path.join(BASE_DIR, project_id)
    meetings_dir = os.path.join(project_dir, "meetings")

    os.makedirs(meetings_dir, exist_ok=True)

    try:
        team_members_list = json.loads(team_members)
    except:
        team_members_list = [team_members]

    project_data = {
        "project_id": project_id,
        "project_name": project_name,
        "client_name": client_name,
        "project_description": description,
        "start_date": start_date,
        "expected_end_date": expected_end_date,
        "project_owner": project_owner,
        "team_members": team_members_list,
        "status": status,

        # meeting driven fields
        "current_status": status,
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

        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "stats": {
            "total_meetings": 0,
            "last_meeting_at": None
        }
    }

    save_json(os.path.join(project_dir, "project.json"), project_data)

    return project_id, project_dir