const API_URL = "http://localhost:8000";

async function createProject() {

    const params = new URLSearchParams({
        project_name: document.getElementById("project_name").value,
        client_name: document.getElementById("client_name").value,
        start_date: document.getElementById("start_date").value,
        expected_end_date: document.getElementById("expected_end_date").value,
        project_owner: document.getElementById("project_owner").value,
        team_members: document.getElementById("team_members").value
    });

    const response = await fetch(
        `${API_URL}/projects/create?${params}`,
        {
            method: "POST"
        }
    );

    const data = await response.json();

    document.getElementById("projectResult").innerHTML =
        `<b>Project ID:</b> ${data.project_id}`;
}

async function uploadMeeting() {

    const projectId =
        document.getElementById("upload_project_id").value;

    const file =
        document.getElementById("audioFile").files[0];

    if (!file) {
        alert("Select an audio file");
        return;
    }

    const formData = new FormData();

    formData.append("file", file);

    const response = await fetch(
        `${API_URL}/upload?project_id=${projectId}`,
        {
            method: "POST",
            body: formData
        }
    );

    const data = await response.json();

    document.getElementById("meetingResult").innerHTML =
        `
        <p><b>Meeting ID:</b> ${data.id}</p>
        <p><b>File:</b> ${data.filename}</p>
        `;
}

async function updateProject() {

    const projectId =
        document.getElementById("update_project_id").value;

    const meetingId =
        document.getElementById("meeting_id").value;

    const response = await fetch(
        `${API_URL}/projects/update?project_id=${projectId}&meeting_id=${meetingId}`,
        {
            method: "POST"
        }
    );

    const data = await response.json();

    document.getElementById("updateResult").textContent =
        JSON.stringify(data, null, 2);
}