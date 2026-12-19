from fastapi import APIRouter, Depends, Header, HTTPException, Response
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.profile import UserProfile
from app.models.user import User
from app.routes.auth import get_current_user
from app.schemas.profile import ProfileResponse, ProfileUpdate


router = APIRouter(prefix="/api/profile", tags=["User Profile"])


def default_profile(user: User) -> ProfileResponse:
    # A GET request does not modify the database. Existing and new accounts
    # get these defaults until the profile is saved for the first time.
    return ProfileResponse(user_id=user.id, display_name=user.full_name)


def check_expected_user(user: User, expected_user_id: int | None) -> None:
    if expected_user_id is not None and expected_user_id != user.id:
        raise HTTPException(409, "Your account changed. Sign in again.")


@router.get("/me", response_model=ProfileResponse)
def get_profile(
    response: Response,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    expected_user_id: int | None = Header(default=None, alias="X-Expected-User-Id"),
):
    check_expected_user(user, expected_user_id)
    response.headers["Cache-Control"] = "no-store"
    profile = db.get(UserProfile, user.id)
    return profile if profile is not None else default_profile(user)


@router.patch("/me", response_model=ProfileResponse)
def update_profile(
    data: ProfileUpdate,
    response: Response,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    expected_user_id: int | None = Header(default=None, alias="X-Expected-User-Id"),
):
    check_expected_user(user, expected_user_id)
    response.headers["Cache-Control"] = "no-store"

    # Only update explicitly provided, validated fields. For this API,
    # null is treated as no change; use an empty string to clear the program.
    changes = data.model_dump(exclude_unset=True, exclude_none=True)
    profile = db.get(UserProfile, user.id)

    if not changes:
        return profile if profile is not None else default_profile(user)

    if profile is None:
        values = default_profile(user).model_dump()
        values.update(changes)
        profile = UserProfile(**values)
        db.add(profile)
    else:
        for field, value in changes.items():
            setattr(profile, field, value)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409, detail="Unable to save profile. Please retry."
        )

    db.refresh(profile)
    return profile
