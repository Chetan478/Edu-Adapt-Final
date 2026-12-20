import mimetypes
import re
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile

from app.config import settings

ALLOWED_EXTENSIONS: dict[str, str] = {
    ".pdf": "PDF",
    ".doc": "DOC",
    ".docx": "DOCX",
    ".ppt": "PPT",
    ".pptx": "PPTX",
    ".txt": "TXT",
    ".md": "MD",
    ".png": "IMAGE",
    ".jpg": "IMAGE",
    ".jpeg": "IMAGE",
    ".webp": "IMAGE",
    ".gif": "IMAGE",
}

ALLOWED_MIME_PREFIXES = (
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument",
    "application/vnd.ms-powerpoint",
    "text/plain",
    "text/markdown",
    "image/",
    "application/octet-stream",
)

SLUG_PATTERN = re.compile(r"^[a-z0-9][a-z0-9-]{0,79}$")
SAFE_NAME_PATTERN = re.compile(r"[^a-zA-Z0-9._ -]+")


def get_storage_root() -> Path:
    root = Path(settings.UPLOAD_STORAGE_DIR)
    if not root.is_absolute():
        root = Path.cwd() / root
    root.mkdir(parents=True, exist_ok=True)
    return root.resolve()


def validate_subject_slug(slug: str) -> str:
    clean = (slug or "").strip().lower()
    if not SLUG_PATTERN.match(clean):
        raise HTTPException(status_code=400, detail="Invalid subject identifier.")
    return clean


def sanitize_filename(name: str) -> str:
    base = Path(name or "file").name.strip()
    base = SAFE_NAME_PATTERN.sub("_", base)
    return base[:200] or "file"


def _resolve_safe_path(relative_path: str) -> Path:
    root = get_storage_root()
    target = (root / relative_path).resolve()
    try:
        target.relative_to(root)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid file path.")
    return target


async def save_upload_file(
    upload: UploadFile, user_id: int, subject_slug: str
) -> dict:
    clean_slug = validate_subject_slug(subject_slug)
    original_name = sanitize_filename(upload.filename or "document")
    ext = Path(original_name).suffix.lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type '{ext or 'unknown'}' is not supported. Allowed: PDF, DOC, DOCX, PPT, PPTX, TXT, MD, and images.",
        )

    content_type = (upload.content_type or "").lower()
    if content_type and not any(content_type.startswith(p) for p in ALLOWED_MIME_PREFIXES):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file MIME type.",
        )

    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    root = get_storage_root()
    user_dir = root / f"user_{user_id}" / clean_slug
    user_dir.mkdir(parents=True, exist_ok=True)

    stored_filename = f"{uuid.uuid4().hex}{ext}"
    full_path = (user_dir / stored_filename).resolve()
    full_path.relative_to(root)

    total_bytes = 0
    try:
        with full_path.open("wb") as out:
            while True:
                chunk = await upload.read(1024 * 1024)
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > max_bytes:
                    raise HTTPException(
                        status_code=413,
                        detail=f"File '{original_name}' exceeds the {settings.MAX_UPLOAD_SIZE_MB} MB size limit.",
                    )
                out.write(chunk)
    except Exception:
        if full_path.exists():
            full_path.unlink(missing_ok=True)
        raise
    finally:
        await upload.close()

    if total_bytes == 0:
        full_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=400,
            detail=f"File '{original_name}' is empty.",
        )

    guessed_mime, _ = mimetypes.guess_type(original_name)
    final_mime = guessed_mime or content_type or "application/octet-stream"
    relative_path = f"user_{user_id}/{clean_slug}/{stored_filename}"

    return {
        "original_filename": original_name,
        "title": Path(original_name).stem,
        "file_type": ALLOWED_EXTENSIONS[ext],
        "file_size": total_bytes,
        "storage_path": relative_path,
        "mime_type": final_mime,
    }


def save_note_markdown(user_id: int, subject_slug: str, title: str, content: str) -> dict:
    clean_slug = validate_subject_slug(subject_slug)
    safe_base = sanitize_filename(title).replace(" ", "_")
    if not safe_base.lower().endswith(".md"):
        original_name = f"{safe_base}.md"
    else:
        original_name = safe_base

    root = get_storage_root()
    user_dir = root / f"user_{user_id}" / clean_slug / "notes"
    user_dir.mkdir(parents=True, exist_ok=True)

    stored_filename = f"{uuid.uuid4().hex}.md"
    full_path = (user_dir / stored_filename).resolve()
    full_path.relative_to(root)

    encoded = content.encode("utf-8")
    full_path.write_bytes(encoded)
    relative_path = f"user_{user_id}/{clean_slug}/notes/{stored_filename}"

    return {
        "original_filename": original_name,
        "file_type": "MD",
        "file_size": len(encoded),
        "storage_path": relative_path,
        "mime_type": "text/markdown",
    }


def get_existing_file_path(storage_path: str | None) -> Path | None:
    if not storage_path:
        return None
    full = _resolve_safe_path(storage_path)
    return full if full.is_file() else None


def delete_stored_file(storage_path: str | None) -> None:
    if not storage_path:
        return
    try:
        full = _resolve_safe_path(storage_path)
        if full.is_file():
            full.unlink(missing_ok=True)
    except HTTPException:
        return
