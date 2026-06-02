from dotenv import load_dotenv
import os

load_dotenv()
UPLOAD_DIR = "uploads"
BASE_DIR = "data/projects"
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(BASE_DIR, exist_ok=True)