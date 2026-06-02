const baseUrl = "http://localhost:8000";

const openCreateProjectBtn = document.getElementById("openCreateProjectBtn");
const openUploadMeetingBtn = document.getElementById("openUploadMeetingBtn");
const backToDashboardBtn = document.getElementById("backToDashboardBtn");
const projectSearch = document.getElementById("projectSearch");
const projectsGrid = document.getElementById("projectsGrid");
const dashboardView = document.querySelector(".dashboard-view");
const projectView = document.querySelector(".project-view");
const modalBackdrop = document.getElementById("modalBackdrop");

const createProjectModal = document.getElementById("createProjectModal");
const uploadMeetingModal = document.getElementById("uploadMeetingModal");
const analysisModal = document.getElementById("analysisModal");
const closeCreateModal = document.getElementById("closeCreateModal");
const cancelCreateProject = document.getElementById("cancelCreateProject");
const closeUploadModal = document.getElementById("closeUploadModal");
const cancelUploadMeeting = document.getElementById("cancelUploadMeeting");
const closeAnalysisModal = document.getElementById("closeAnalysisModal");

const createProjectForm = document.getElementById("createProjectForm");
const uploadMeetingForm = document.getElementById("uploadMeetingForm");
const uploadStatus = document.getElementById("uploadStatus");

const projectTitle = document.getElementById("projectTitle");
const projectDescription = document.getElementById("projectDescription");
const projectUpdated = document.getElementById("projectUpdated");
const summaryStatus = document.getElementById("summaryStatus");
const summaryActions = document.getElementById("summaryActions");
const summaryBlockers = document.getElementById("summaryBlockers");
const summaryDecisions = document.getElementById("summaryDecisions");
const projectMeetingCount = document.getElementById("projectMeetingCount");
const projectProgressText = document.getElementById("projectProgressText");
const meetingHistory = document.getElementById("meetingHistory");

const analysisOverview = document.getElementById("analysisOverview");
const analysisPoints = document.getElementById("analysisPoints");
const analysisActions = document.getElementById("analysisActions");
const analysisBlockers = document.getElementById("analysisBlockers");
const analysisDecisions = document.getElementById("analysisDecisions");
const analysisParticipants = document.getElementById("analysisParticipants");
const analysisTranscript = document.getElementById("analysisTranscript");
const saveMeetingBtn = document.getElementById("saveMeetingBtn");

let projects = [];
let filteredProjects = [];
let currentProject = null;
let meetings = [];
let analysisData = null;

function setVisible(element, visible) {
  element.classList.toggle("hidden", !visible);
}

function openModal(modal) {
  setVisible(modalBackdrop, true);
  setVisible(modal, true);
  document.body.style.overflow = "hidden";
}

function closeModal(modal) {
  setVisible(modalBackdrop, false);
  setVisible(modal, false);
  document.body.style.overflow = "auto";
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

async function fetchJson(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Network error");
  }
  return response.json();
}

function renderProjects() {
  const list = filteredProjects.length ? filteredProjects : projects;
  projectsGrid.innerHTML = list.map(project => {
    const meetingCount = project.stats?.total_meetings ?? 0;
    const updated = project.updated_at ? formatDate(project.updated_at) : "Not updated";
    return `
      <div class="project-card">
        <div>
          <h3>${project.project_name}</h3>
          <p>${project.project_description || "No description available."}</p>
        </div>
        <div class="card-meta">
          <span>${meetingCount} meetings</span>
          <span>${updated}</span>
        </div>
        <div class="card-actions">
          <button class="button button-secondary" data-open-project="${project.project_id}">Open Project</button>
        </div>
      </div>
    `;
  }).join("");

  projectsGrid.querySelectorAll("[data-open-project]").forEach(button => {
    button.addEventListener("click", () => openProject(button.dataset.openProject));
  });

  if (!list.length) {
    projectsGrid.innerHTML = `<div class="project-card"><h3>No projects found</h3><p>Create a new project to get started.</p></div>`;
  }
}

async function loadProjects() {
  try {
    projects = await fetchJson("/projects");
    filteredProjects = [...projects];
    renderProjects();
  } catch (error) {
    alert("Unable to load projects. Please start the backend and refresh.");
  }
}

function filterProjects() {
  const query = projectSearch.value.trim().toLowerCase();
  if (!query) {
    filteredProjects = [...projects];
  } else {
    filteredProjects = projects.filter(project => {
      return [project.project_name, project.project_description, project.client_name]
        .filter(Boolean)
        .some(value => value.toLowerCase().includes(query));
    });
  }
  renderProjects();
}

async function openProject(projectId) {
  try {
    currentProject = await fetchJson(`/projects/${projectId}`);
    await loadMeetings(projectId);
    renderProjectPage();
    setVisible(dashboardView, false);
    setVisible(projectView, true);
  } catch (error) {
    alert("Unable to open project.");
  }
}

function renderProjectPage() {
  projectTitle.textContent = currentProject.project_name || "Untitled project";
  projectDescription.textContent = currentProject.project_description || "No project description available.";
  projectUpdated.textContent = currentProject.updated_at ? formatDate(currentProject.updated_at) : "—";
  summaryStatus.textContent = currentProject.current_status || currentProject.status || "Not started";
  summaryActions.textContent = `${(currentProject.tasks?.length || 0)} open`;
  summaryBlockers.textContent = `${(currentProject.blockers?.length || 0)} current`;
  summaryDecisions.textContent = `${(currentProject.decisions?.length || currentProject.requirements?.length || 0)} recorded`;
  projectMeetingCount.textContent = `${meetings.length} meetings`;
  projectProgressText.textContent = currentProject.progress?.length
    ? currentProject.progress.join(" \n")
    : "Project intelligence will update as meetings are analyzed.";
  renderMeetingHistory();
}

async function loadMeetings(projectId) {
  try {
    meetings = await fetchJson(`/projects/${projectId}/meetings`);
    return meetings;
  } catch (error) {
    meetings = [];
    console.warn(error);
    return meetings;
  }
}

function renderMeetingHistory() {
  meetingHistory.innerHTML = meetings.map(meeting => {
    const summary = meeting.summary?.meeting_overview || "No summary available yet.";
    return `
      <div class="meeting-card">
        <div>
          <h4>${meeting.meeting_name || meeting.filename || "Meeting"}</h4>
          <div class="meeting-meta">
            <span>${formatDate(meeting.created_at)}</span>
            <span>${summary.slice(0, 80)}${summary.length > 80 ? "..." : ""}</span>
          </div>
          <p class="meeting-summary">${summary}</p>
        </div>
        <div class="card-actions">
          <button class="button button-secondary" data-view-analysis="${meeting.id}">View Analysis</button>
        </div>
      </div>
    `;
  }).join("");

  meetingHistory.querySelectorAll("[data-view-analysis]").forEach(button => {
    button.addEventListener("click", () => openMeetingAnalysis(button.dataset.viewAnalysis));
  });

  if (!meetings.length) {
    meetingHistory.innerHTML = `<div class="meeting-card"><h4>No meetings yet</h4><p>Upload one to review its summary and intelligence.</p></div>`;
  }
}

async function openMeetingAnalysis(meetingId) {
  if (!currentProject) return;
  try {
    const meeting = await fetchJson(`/projects/${currentProject.project_id}/meetings/${meetingId}`);
    analysisData = meeting;
    analysisOverview.textContent = meeting.summary?.meeting_overview || "No overview available.";
    fillAnalysisList(analysisPoints, meeting.summary?.key_discussion_points);
    fillAnalysisList(analysisActions, Array.isArray(meeting.summary?.action_items) ? meeting.summary.action_items.map(item => `${item.task || "Task"}${item.deadline ? ` — ${item.deadline}` : ""}`) : []);
    fillAnalysisList(analysisBlockers, meeting.summary?.blockers_risks);
    fillAnalysisList(analysisDecisions, meeting.summary?.decisions_made?.length ? meeting.summary.decisions_made : []);
    analysisParticipants.textContent = meeting.summary?.participants || "Not available";
    analysisTranscript.textContent = meeting.transcription || "Transcript is not available.";
    openModal(analysisModal);
  } catch (error) {
    alert("Unable to load meeting analysis.");
  }
}

function fillAnalysisList(container, values) {
  if (!Array.isArray(values) || !values.length) {
    container.innerHTML = `<li>No items available.</li>`;
    return;
  }
  container.innerHTML = values.map(item => `<li>${item}</li>`).join("");
}

createProjectForm.addEventListener("submit", async event => {
  event.preventDefault();
  const formData = new FormData(createProjectForm);
  const payload = new URLSearchParams();
  payload.append("project_name", formData.get("project_name").trim());
  payload.append("description", formData.get("description").trim());
  payload.append("client_name", "N/A");
  payload.append("start_date", "");
  payload.append("expected_end_date", "");
  payload.append("project_owner", "Unassigned");
  payload.append("team_members", "[]");
  payload.append("status", "Not started");

  try {
    const response = await fetch(`${baseUrl}/projects/create`, {
      method: "POST",
      body: payload,
    });
    if (!response.ok) throw new Error("Unable to create project.");
    const result = await response.json();
    await loadProjects();
    openProject(result.project_id);
    closeModal(createProjectModal);
    createProjectForm.reset();
  } catch (error) {
    alert(error.message);
  }
});

uploadMeetingForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!currentProject) return;

  const meetingName = document.getElementById("meetingName").value.trim();
  const meetingFile = document.getElementById("meetingFile").files[0];

  if (!meetingName || !meetingFile) {
    uploadStatus.textContent = "Please provide meeting name and audio file.";
    return;
  }

  uploadStatus.textContent = "Analyzing meeting...";

  const formData = new FormData();
  formData.append("project_id", currentProject.project_id);
  formData.append("meeting_name", meetingName);
  formData.append("file", meetingFile);

  try {
    const response = await fetch(`${baseUrl}/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) throw new Error("Upload failed.");
    analysisData = await response.json();
    showAnalysisPreview();
    uploadStatus.textContent = "Analysis ready.";
  } catch (error) {
    uploadStatus.textContent = "Upload failed. Try again.";
  }
});

function showAnalysisPreview() {
  if (!analysisData) return;
  analysisOverview.textContent = analysisData.summary?.meeting_overview || "No overview available.";
  fillAnalysisList(analysisPoints, analysisData.summary?.key_discussion_points);
  fillAnalysisList(analysisActions, Array.isArray(analysisData.summary?.action_items) ? analysisData.summary.action_items.map(item => `${item.task || "Task"}${item.deadline ? ` — ${item.deadline}` : ""}`) : []);
  fillAnalysisList(analysisBlockers, analysisData.summary?.blockers_risks);
  fillAnalysisList(analysisDecisions, analysisData.summary?.decisions_made || []);
  analysisParticipants.textContent = analysisData.summary?.participants || "Not available";
  analysisTranscript.textContent = analysisData.transcription || "Transcript is not available.";
  closeModal(uploadMeetingModal);
  openModal(analysisModal);
}

saveMeetingBtn.addEventListener("click", async () => {
  if (!currentProject || !analysisData) return;
  try {
    await fetch(`${baseUrl}/projects/update`, {
      method: "POST",
      body: new URLSearchParams({
        project_id: currentProject.project_id,
        meeting_id: analysisData.id,
      }),
    });
  } catch (error) {
    console.warn("Project update failed", error);
  }
  await loadMeetings(currentProject.project_id);
  await openProject(currentProject.project_id);
  closeModal(analysisModal);
});

openCreateProjectBtn.addEventListener("click", () => openModal(createProjectModal));
closeCreateModal.addEventListener("click", () => closeModal(createProjectModal));
cancelCreateProject.addEventListener("click", () => closeModal(createProjectModal));
openUploadMeetingBtn.addEventListener("click", () => openModal(uploadMeetingModal));
closeUploadModal.addEventListener("click", () => closeModal(uploadMeetingModal));
cancelUploadMeeting.addEventListener("click", () => closeModal(uploadMeetingModal));
closeAnalysisModal.addEventListener("click", () => closeModal(analysisModal));
backToDashboardBtn.addEventListener("click", () => {
  setVisible(projectView, false);
  setVisible(dashboardView, true);
});
projectSearch.addEventListener("input", filterProjects);
modalBackdrop.addEventListener("click", () => {
  closeModal(createProjectModal);
  closeModal(uploadMeetingModal);
  closeModal(analysisModal);
});

window.addEventListener("load", loadProjects);
