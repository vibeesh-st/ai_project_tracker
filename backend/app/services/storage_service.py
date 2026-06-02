import os
import json

def save_json(file_path: str, data: dict):
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

def load_json(file_path: str):
    with open(file_path, "r", encoding="utf-8") as f:
        return json.load(f)

def file_exists(path: str):
    return os.path.exists(path)

def delete_file(path: str):
    if os.path.exists(path):
        os.remove(path)