from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.db.database import get_db
from app.db.models import MentorProfile, MentorRelationship, User
from app.core.security import get_current_user
from app.services.mentor_matcher import MentorMatcher

router = APIRouter()

class MentorResponse(BaseModel):
    id: str
    name: str
    title: str
    company: str
    bio: str
    years_experience: int
    expertise: List[str]
    availability: Optional[Dict[str, Any]]
    response_time: Optional[str]
    rating: float
    review_count: int
    match_score: Optional[float] = None

class MentorMatchResponse(BaseModel):
    mentor: MentorResponse
    match_score: float
    match_reasons: List[str]

class CreateMentorProfileRequest(BaseModel):
    title: str
    company: str
    bio: str
    years_experience: int
    expertise: List[str]
    availability: Optional[Dict[str, Any]] = None
    response_time: Optional[str] = None

class MatchActionRequest(BaseModel):
    action: str  # like, pass
    mentor_id: str

@router.get("/discover", response_model=List[MentorMatchResponse])
async def discover_mentors(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get mentor recommendations based on user profile.
    """
    # Get all active mentors
    result = await db.execute(
        select(MentorProfile, User)
        .join(User, MentorProfile.user_id == User.id)
        .where(MentorProfile.is_active == True)
    )
    mentor_data = result.all()

    # Get user's existing matches/passes
    result = await db.execute(
        select(MentorRelationship)
        .where(MentorRelationship.mentee_id == current_user["id"])
    )
    existing = {r.mentor_id: r.status for r in result.scalars().all()}

    # Filter out already matched/declined mentors
    available_mentors = [
        (m, u) for m, u in mentor_data
        if m.id not in existing or existing[m.id] == "pending"
    ]

    # Match mentors
    matcher = MentorMatcher()
    matches = matcher.match(
        user_id=current_user["id"],
        mentors=[(m.__dict__, u.name) for m, u in available_mentors],
    )

    return [
        MentorMatchResponse(
            mentor=MentorResponse(
                id=m["id"],
                name=m["name"],
                title=m["title"],
                company=m["company"],
                bio=m["bio"],
                years_experience=m["years_experience"],
                expertise=m["expertise"],
                availability=m.get("availability"),
                response_time=m.get("response_time"),
                rating=m["rating"],
                review_count=m["review_count"],
            ),
            match_score=m["match_score"],
            match_reasons=m["match_reasons"],
        )
        for m in matches
    ]

@router.post("/action")
async def mentor_action(
    request: MatchActionRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Like or pass on a mentor.
    """
    # Check if relationship exists
    result = await db.execute(
        select(MentorRelationship).where(
            MentorRelationship.mentor_id == request.mentor_id,
            MentorRelationship.mentee_id == current_user["id"]
        )
    )
    relationship = result.scalar_one_or_none()

    if request.action == "like":
        if relationship:
            relationship.status = "pending"
        else:
            relationship = MentorRelationship(
                mentor_id=request.mentor_id,
                mentee_id=current_user["id"],
                status="pending",
            )
            db.add(relationship)

        await db.flush()
        return {"status": "matched", "relationship_id": relationship.id}

    elif request.action == "pass":
        if relationship:
            relationship.status = "declined"
        else:
            relationship = MentorRelationship(
                mentor_id=request.mentor_id,
                mentee_id=current_user["id"],
                status="declined",
            )
            db.add(relationship)

        await db.flush()
        return {"status": "passed"}

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Invalid action"
    )

@router.get("/matches", response_model=List[MentorResponse])
async def get_matches(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get user's mentor matches.
    """
    result = await db.execute(
        select(MentorProfile, User, MentorRelationship)
        .join(User, MentorProfile.user_id == User.id)
        .join(MentorRelationship, MentorRelationship.mentor_id == MentorProfile.id)
        .where(
            MentorRelationship.mentee_id == current_user["id"],
            MentorRelationship.status.in_(["pending", "active"])
        )
    )
    matches = result.all()

    return [
        MentorResponse(
            id=m.id,
            name=u.name,
            title=m.title,
            company=m.company,
            bio=m.bio,
            years_experience=m.years_experience,
            expertise=m.expertise,
            availability=m.availability,
            response_time=m.response_time,
            rating=m.rating,
            review_count=m.review_count,
            match_score=r.match_score,
        )
        for m, u, r in matches
    ]

@router.post("/profile", response_model=MentorResponse)
async def create_mentor_profile(
    request: CreateMentorProfileRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a mentor profile for the current user.
    """
    # Check if profile already exists
    result = await db.execute(
        select(MentorProfile).where(MentorProfile.user_id == current_user["id"])
    )
    existing = result.scalar_one_or_none()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mentor profile already exists"
        )

    # Get user name
    result = await db.execute(
        select(User).where(User.id == current_user["id"])
    )
    user = result.scalar_one()

    profile = MentorProfile(
        user_id=current_user["id"],
        title=request.title,
        company=request.company,
        bio=request.bio,
        years_experience=request.years_experience,
        expertise=request.expertise,
        availability=request.availability,
        response_time=request.response_time,
    )
    db.add(profile)
    await db.flush()

    # Update user role
    user.role = "mentor"
    await db.flush()

    return MentorResponse(
        id=profile.id,
        name=user.name,
        title=profile.title,
        company=profile.company,
        bio=profile.bio,
        years_experience=profile.years_experience,
        expertise=profile.expertise,
        availability=profile.availability,
        response_time=profile.response_time,
        rating=0.0,
        review_count=0,
    )
