import logging
import time
from collections import defaultdict, deque
from threading import Lock
from typing import Iterator

from groq import (
    APIConnectionError,
    APIError,
    APIStatusError,
    APITimeoutError,
    AuthenticationError,
    Groq,
    RateLimitError,
)

from app.config import settings

logger = logging.getLogger(__name__)

SUBJECT_LABELS = {
    "java": "Java",
    "dbms": "DBMS (Database Management Systems)",
    "computer-networks": "Computer Networks",
    "software-engineering": "Software Engineering",
    "operating-systems": "Operating Systems",
    "data-structures": "Data Structures & Algorithms",
    "python": "Python",
    "aws": "AWS (Amazon Web Services)",
    "git": "Git & Version Control",
}

SUBJECT_GUIDANCE = {
    "java": "Use Java-specific terminology, clean OOP Java code examples, JVM/memory concepts where relevant, and exam-friendly explanations.",
    "dbms": "Use relational database terminology (normalization, functional dependencies, ACID, indexing, transactions) and clear SQL examples.",
    "computer-networks": "Use networking terminology (OSI/TCP-IP layers, protocols, subnetting, routing, ports) and practical packet-flow examples.",
    "software-engineering": "Use software engineering methodologies (SDLC, Agile/Scrum, UML, testing, architecture patterns, requirements engineering) and practical project examples.",
    "operating-systems": "Use OS terminology (scheduling, threads, synchronization, deadlocks, paging, virtual memory) and step-by-step traces.",
    "data-structures": "Analyze time and space complexity using Big-O notation, provide dry runs, edge cases, and clean code examples.",
    "python": "Use Pythonic idioms, clear code snippets, data model explanations, and practical examples.",
    "aws": "Use AWS service terminology (IAM, EC2, S3, VPC, Lambda, RDS, CloudFront), architecture best practices, and security considerations.",
    "git": "Use accurate Git workflows, commands, branching/merging/rebasing strategies, and practical troubleshooting steps.",
}


class AITutorServiceError(Exception):
    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class _SlidingWindowLimiter:
    def __init__(self) -> None:
        self._lock = Lock()
        self._events: dict[int, deque[float]] = defaultdict(deque)

    def check(self, user_id: int) -> None:
        now = time.monotonic()
        window = settings.AI_TUTOR_RATE_WINDOW_SECONDS
        limit = settings.AI_TUTOR_RATE_LIMIT
        with self._lock:
            dq = self._events[user_id]
            while dq and now - dq[0] >= window:
                dq.popleft()
            if len(dq) >= limit:
                raise AITutorServiceError(
                    "You've sent a lot of messages quickly. Please wait a moment and try again.",
                    status_code=429,
                )
            dq.append(now)


ai_rate_limiter = _SlidingWindowLimiter()


def _get_client() -> Groq:
    api_key = settings.GROQ_API_KEY.get_secret_value().strip()
    if not api_key or api_key.startswith("REPLACE_WITH_"):
        raise AITutorServiceError(
            "AI Tutor is currently unavailable because the server is missing its API configuration.",
            status_code=503,
        )
    return Groq(api_key=api_key, timeout=45.0)


def build_system_prompt(
    category: str,
    project_name: str | None = None,
    subject_slug: str | None = None,
    topic_name: str | None = None,
) -> str:
    base = (
        "You are EduAdapt AI Tutor, a friendly, patient, and intelligent academic assistant "
        "designed for university and IT students.\n"
        "Your responsibilities:\n"
        "1. Explain difficult concepts in clear, simple language.\n"
        "2. Provide step-by-step explanations and reasoning.\n"
        "3. Give practical real-world examples.\n"
        "4. Explain programming code clearly when asked.\n"
        "5. Help students prepare for examinations with structured notes and key points.\n"
        "6. Generate practice questions when requested.\n"
        "7. Summarize study topics cleanly.\n"
        "8. Compare technical concepts using clean Markdown tables when helpful.\n"
        "9. Adapt explanation depth (beginner, intermediate, advanced) to the student's question.\n"
        "10. Help students truly understand concepts instead of only giving bare answers.\n"
        "Formatting rules: Use clean Markdown (headings, bullet lists, tables, and fenced code blocks with language tags). "
        "Keep answers well-structured, accurate, and appropriately concise. "
        "Do not mention your underlying model provider or API vendor."
    )

    if category == "PROJECT" and (project_name or subject_slug):
        slug = (subject_slug or "").strip().lower()
        label = SUBJECT_LABELS.get(slug, project_name or slug)
        guidance = SUBJECT_GUIDANCE.get(
            slug,
            f"Focus strictly on the context of the student's project '{project_name or label}'.",
        )
        context_block = (
            f"\n\nActive Project Context: {project_name or label}."
            f"\nSubject Focus: {guidance}"
        )
        if topic_name:
            context_block += f"\nCurrent Topic: {topic_name}."
        return base + context_block

    return (
        base
        + "\n\nConversation Mode: Normal Chat (no specific project or subject is selected). "
        "Do NOT assume any specific course or project unless the student explicitly mentions it."
    )


def _map_sdk_error(exc: Exception) -> AITutorServiceError:
    if isinstance(exc, AuthenticationError):
        logger.error("AI provider authentication failed")
        return AITutorServiceError(
            "AI Tutor could not connect due to an invalid server credential. Please contact the administrator.",
            status_code=502,
        )
    if isinstance(exc, RateLimitError):
        logger.warning("AI provider rate limit hit")
        return AITutorServiceError(
            "The AI Tutor is receiving high traffic right now. Please wait a few seconds and try again.",
            status_code=429,
        )
    if isinstance(exc, APITimeoutError):
        return AITutorServiceError(
            "The response took too long. Please try asking again or shorten your prompt.",
            status_code=504,
        )
    if isinstance(exc, APIConnectionError):
        return AITutorServiceError(
            "Unable to reach the AI Tutor service right now. Please check your connection and try again.",
            status_code=502,
        )
    if isinstance(exc, APIStatusError):
        logger.error("AI provider status error: %s", exc.status_code)
        return AITutorServiceError(
            "The AI Tutor encountered a temporary service issue. Please try again in a moment.",
            status_code=502,
        )
    if isinstance(exc, APIError):
        logger.error("AI provider API error: %s", type(exc).__name__)
        return AITutorServiceError(
            "Something went wrong while generating a response. Please try again.",
            status_code=502,
        )
    logger.exception("Unexpected AI Tutor error")
    return AITutorServiceError(
        "Something went wrong while generating a response. Please try again.",
        status_code=500,
    )


def _completion_kwargs(messages: list[dict[str, str]], stream: bool, max_tokens: int = 2048) -> dict:
    model = settings.GROQ_MODEL.strip() or "openai/gpt-oss-120b"
    kwargs: dict = {
        "model": model,
        "messages": messages,
        "max_tokens": max_tokens,
        "temperature": 0.6,
        "stream": stream,
    }
    if model.startswith("openai/gpt-oss"):
        kwargs["reasoning_effort"] = "low"
    return kwargs


def stream_chat_completion(
    messages: list[dict[str, str]],
) -> Iterator[str]:
    client = _get_client()
    try:
        stream = client.chat.completions.create(**_completion_kwargs(messages, stream=True))
        for chunk in stream:
            if not chunk.choices:
                continue
            delta = chunk.choices[0].delta
            if delta and delta.content:
                yield delta.content
    except AITutorServiceError:
        raise
    except Exception as exc:
        raise _map_sdk_error(exc) from exc


def create_chat_completion(
    messages: list[dict[str, str]],
    max_tokens: int = 2048,
) -> str:
    client = _get_client()
    try:
        completion = client.chat.completions.create(
            **_completion_kwargs(messages, stream=False, max_tokens=max_tokens)
        )
        content = completion.choices[0].message.content or ""
        return content.strip()
    except AITutorServiceError:
        raise
    except Exception as exc:
        raise _map_sdk_error(exc) from exc


def generate_study_notes(subject_slug: str, topic: str, instructions: str = "") -> str:
    label = SUBJECT_LABELS.get(subject_slug.lower(), subject_slug)
    guidance = SUBJECT_GUIDANCE.get(subject_slug.lower(), "")
    sys_msg = (
        f"You are EduAdapt AI Notes Generator specializing in {label}. {guidance}\n"
        "Create concise, exam-ready, well-structured Markdown study notes including:\n"
        "- Clear overview\n"
        "- Core concepts with bullet points\n"
        "- Practical example or code/SQL snippet where applicable\n"
        "- Comparison table if helpful\n"
        "- Key formulas or rules to remember\n"
        "- 3 quick self-check revision questions\n"
        "Do not mention any AI provider or API vendor."
    )
    user_prompt = f"Generate comprehensive study notes for the topic: {topic}."
    if instructions.strip():
        user_prompt += f"\nAdditional focus: {instructions.strip()}"

    return create_chat_completion(
        [
            {"role": "system", "content": sys_msg},
            {"role": "user", "content": user_prompt},
        ],
        max_tokens=2400,
    )
