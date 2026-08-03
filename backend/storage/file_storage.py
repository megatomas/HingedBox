"""File storage module for handling file uploads and downloads."""

import os
import shutil
from fastapi import UploadFile
import uuid

from config import settings


def get_storage_base() -> str:
    """Get base storage directory."""
    return "/app/storage"


def get_file_path(file_id: str, folder: str) -> str:
    """Get full file path for storage."""
    base = get_storage_base()
    return os.path.join(base, folder, f"{file_id}")


def save_file(file: UploadFile, file_id: str, folder: str) -> str:
    """Save uploaded file to storage."""
    dest_path = get_file_path(file_id, folder)
    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    
    with open(dest_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return dest_path


def get_file(file_id: str, folder: str) -> str:
    """Get file path for reading."""
    return get_file_path(file_id, folder)


def delete_file(file_id: str, folder: str) -> bool:
    """Delete file from storage."""
    file_path = get_file_path(file_id, folder)
    if os.path.exists(file_path):
        os.remove(file_path)
        return True
    return False


def file_exists(file_id: str, folder: str) -> bool:
    """Check if file exists in storage."""
    return os.path.exists(get_file_path(file_id, folder))
