from groq import Groq
from app.core.config import GROQ_API_KEY

client = Groq(api_key=GROQ_API_KEY)


def summarize(text: str):
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
            "role": "system",
            "content": (
                "You are a precise meeting summarizer."
                "Return ONLY valid JSON. No explanations, no extra text, no markdown. "
                "You are concise, structured, and never include unnecessary detail."
            )
            },
            {
                "role": "user",
                "content": f"""
                Summarize the following meeting notes in this format:

                Summarize the meeting notes into the following JSON format:

                {{
                "meeting_overview": "string (1-2 lines summarizing purpose)",
                "key_discussion_points": ["string", "string", ...],
                "decisions_made": ["string", "string", ...],
                "action_items": [
                    {{
                    "task": "string",
                    "owner": "string or null",
                    "deadline": "string or null"
                    }}
                ],
                "blockers_risks": ["string", ...],
                "next_steps": ["string", ...]
                }}

                Rules:
                - Be structured and concise
                - Include the specific quantities mentions
                - Do not include any extra fields
                - Do not write explanations
                - If nothing exists for a section, return []
                -Do not infer or guess speaker names or task owners.
                 Only assign "owner" if the transcript explicitly mentions a person responsible for the task.
                -Output must be valid JSON only (must be parsable)

                Meeting Notes:
                {text}
                """
                }
            ]
    )

    return response.choices[0].message.content

from groq import Groq
from app.core.config import GROQ_API_KEY
import json

client = Groq(api_key=GROQ_API_KEY)


def update_project_report(project_json: dict, transcript: str):
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {
                "role": "system",
                "content": """
You are a project status updater.

Your task is to update an existing project JSON using information from a meeting transcript.

Rules:
- Return ONLY valid JSON.
- Do not return explanations.
- Do not return markdown.
- Preserve all fields not explicitly changed by the meeting.
- Update only fields that have new evidence from the transcript.
- Never invent information.
- Never guess dates, owners, risks, blockers, percentages, or status.
- If information is unclear, leave existing values unchanged.
- Avoid duplicates.
- Merge new information into existing arrays when appropriate.
- Keep all summaries concise.
"""
            },
            {
                "role": "user",
                "content": f"""
Current Project JSON:

{json.dumps(project_json, indent=2)}

Meeting Transcript:

{transcript}

Update only the following sections if new information exists:

- current_status
- progress_summary
- completed_tasks
- in_progress_tasks
- upcoming_tasks
- blockers_risks
- decisions_made
- action_items
- next_milestones

Return the COMPLETE updated project JSON.

Output must be valid JSON only.
"""
            }
        ]
    )

    return response.choices[0].message.content