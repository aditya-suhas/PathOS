from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.db.database import get_db
from app.db.models import UserRoadmap, MilestoneProgress, CareerProfile
from app.core.security import get_current_user
from app.services.roadmap_generator import RoadmapGenerator

router = APIRouter()

class MilestoneResponse(BaseModel):
    id: str
    title: str
    description: str
    phase: int
    type: str
    status: str
    resources: List[Dict[str, Any]]
    target_date: Optional[str]

class RoadmapResponse(BaseModel):
    id: str
    target_career: Dict[str, Any]
    milestones: List[MilestoneResponse]
    current_phase: int
    progress_percentage: float
    estimated_completion: Optional[datetime]

class GenerateRoadmapRequest(BaseModel):
    career_id: str
    preferences: Optional[Dict[str, Any]] = None

class UpdateMilestoneRequest(BaseModel):
    status: str  # pending, in_progress, completed
    notes: Optional[str] = None

@router.get("/", response_model=Optional[RoadmapResponse])
async def get_roadmap(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get the user's current roadmap.
    """
    result = await db.execute(
        select(UserRoadmap, CareerProfile)
        .join(CareerProfile, UserRoadmap.target_career_id == CareerProfile.id)
        .where(UserRoadmap.user_id == current_user["id"])
    )
    row = result.first()

    if not row:
        return None

    roadmap, career = row

    # Get milestone progress
    result = await db.execute(
        select(MilestoneProgress)
        .where(MilestoneProgress.roadmap_id == roadmap.id)
    )
    progress_records = {p.milestone_id: p for p in result.scalars().all()}

    milestones = []
    for m in roadmap.milestones:
        progress = progress_records.get(m["id"])
        milestones.append(MilestoneResponse(
            id=m["id"],
            title=m["title"],
            description=m["description"],
            phase=m["phase"],
            type=m["type"],
            status=progress.status if progress else "pending",
            resources=m.get("resources", []),
            target_date=m.get("target_date"),
        ))

    return RoadmapResponse(
        id=roadmap.id,
        target_career={
            "id": career.id,
            "title": career.title,
            "description": career.description,
        },
        milestones=milestones,
        current_phase=roadmap.current_phase,
        progress_percentage=roadmap.progress_percentage,
        estimated_completion=roadmap.estimated_completion,
    )

@router.post("/generate", response_model=RoadmapResponse)
async def generate_roadmap(
    request: GenerateRoadmapRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Generate a new personalized roadmap for a target career.
    """
    # Get career profile
    result = await db.execute(
        select(CareerProfile).where(CareerProfile.id == request.career_id)
    )
    career = result.scalar_one_or_none()

    if not career:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Career not found"
        )

    # Generate roadmap
    generator = RoadmapGenerator()
    roadmap_data = generator.generate(
        career=career.__dict__,
        preferences=request.preferences,
    )

    # Delete existing roadmap
    await db.execute(
        UserRoadmap.__table__.delete().where(
            UserRoadmap.user_id == current_user["id"]
        )
    )

    # Create new roadmap
    roadmap = UserRoadmap(
        user_id=current_user["id"],
        target_career_id=career.id,
        milestones=roadmap_data["milestones"],
        current_phase=1,
        progress_percentage=0.0,
        estimated_completion=roadmap_data.get("estimated_completion"),
    )
    db.add(roadmap)
    await db.flush()

    # Create milestone progress records
    for milestone in roadmap_data["milestones"]:
        progress = MilestoneProgress(
            roadmap_id=roadmap.id,
            milestone_id=milestone["id"],
            status="pending",
        )
        db.add(progress)

    await db.flush()

    milestones = [
        MilestoneResponse(
            id=m["id"],
            title=m["title"],
            description=m["description"],
            phase=m["phase"],
            type=m["type"],
            status="pending",
            resources=m.get("resources", []),
            target_date=m.get("target_date"),
        )
        for m in roadmap_data["milestones"]
    ]

    return RoadmapResponse(
        id=roadmap.id,
        target_career={
            "id": career.id,
            "title": career.title,
            "description": career.description,
        },
        milestones=milestones,
        current_phase=1,
        progress_percentage=0.0,
        estimated_completion=roadmap.estimated_completion,
    )

@router.patch("/milestone/{milestone_id}")
async def update_milestone(
    milestone_id: str,
    request: UpdateMilestoneRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update the status of a milestone.
    """
    # Get user's roadmap
    result = await db.execute(
        select(UserRoadmap).where(UserRoadmap.user_id == current_user["id"])
    )
    roadmap = result.scalar_one_or_none()

    if not roadmap:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Roadmap not found"
        )

    # Get milestone progress
    result = await db.execute(
        select(MilestoneProgress).where(
            MilestoneProgress.roadmap_id == roadmap.id,
            MilestoneProgress.milestone_id == milestone_id
        )
    )
    progress = result.scalar_one_or_none()

    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Milestone not found"
        )

    # Update progress
    progress.status = request.status
    if request.notes:
        progress.notes = request.notes

    if request.status == "in_progress" and not progress.started_at:
        progress.started_at = datetime.utcnow()
    elif request.status == "completed" and not progress.completed_at:
        progress.completed_at = datetime.utcnow()

    # Recalculate roadmap progress
    result = await db.execute(
        select(MilestoneProgress).where(MilestoneProgress.roadmap_id == roadmap.id)
    )
    all_progress = result.scalars().all()

    completed = sum(1 for p in all_progress if p.status == "completed")
    roadmap.progress_percentage = (completed / len(all_progress)) * 100

    # Update current phase
    milestones_by_id = {m["id"]: m for m in roadmap.milestones}
    for p in all_progress:
        if p.status == "in_progress":
            milestone = milestones_by_id.get(p.milestone_id)
            if milestone:
                roadmap.current_phase = milestone["phase"]
                break

    await db.flush()

    return {
        "status": "updated",
        "milestone_id": milestone_id,
        "new_status": request.status,
        "roadmap_progress": roadmap.progress_percentage,
    }
