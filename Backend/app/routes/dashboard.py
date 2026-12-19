from fastapi import APIRouter

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

@router.get("")
def get_dashboard():
    return {
        "greeting": "Good morning, Shruti",
        "overall_progress": 68,
        "today_plan": [
            {
                "subject": "DBMS",
                "title": "Revise Normalization",
                "duration": "15 min"
            },
            {
                "subject": "Computer Networks",
                "title": "Complete Chapter 4",
                "duration": "45 min"
            }
        ],
        "next_steps_count": 3
    }