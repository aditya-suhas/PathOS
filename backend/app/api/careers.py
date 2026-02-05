from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from app.db.database import get_db
from app.db.models import CareerProfile
from app.core.security import get_current_user

router = APIRouter()

class CareerResponse(BaseModel):
    id: str
    title: str
    description: str
    category: str
    required_traits: List[Dict[str, Any]]
    required_skills: List[str]
    salary_range: Optional[Dict[str, Any]]
    growth_outlook: Optional[str]
    resources: Optional[List[Dict[str, Any]]]

class CreateCareerRequest(BaseModel):
    title: str
    description: str
    category: str
    required_traits: List[Dict[str, Any]]
    required_skills: List[str]
    salary_range: Optional[Dict[str, Any]] = None
    growth_outlook: Optional[str] = None
    resources: Optional[List[Dict[str, Any]]] = None

@router.get("/", response_model=List[CareerResponse])
async def list_careers(
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """
    List all available career profiles.
    """
    query = select(CareerProfile)
    if category:
        query = query.where(CareerProfile.category == category)

    result = await db.execute(query)
    careers = result.scalars().all()

    return [
        CareerResponse(
            id=c.id,
            title=c.title,
            description=c.description,
            category=c.category,
            required_traits=c.required_traits,
            required_skills=c.required_skills,
            salary_range=c.salary_range,
            growth_outlook=c.growth_outlook,
            resources=c.resources,
        )
        for c in careers
    ]

@router.get("/{career_id}", response_model=CareerResponse)
async def get_career(
    career_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Get details of a specific career profile.
    """
    result = await db.execute(
        select(CareerProfile).where(CareerProfile.id == career_id)
    )
    career = result.scalar_one_or_none()

    if not career:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Career not found"
        )

    return CareerResponse(
        id=career.id,
        title=career.title,
        description=career.description,
        category=career.category,
        required_traits=career.required_traits,
        required_skills=career.required_skills,
        salary_range=career.salary_range,
        growth_outlook=career.growth_outlook,
        resources=career.resources,
    )

@router.post("/", response_model=CareerResponse)
async def create_career(
    request: CreateCareerRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Create a new career profile (admin only).
    """
    career = CareerProfile(
        title=request.title,
        description=request.description,
        category=request.category,
        required_traits=request.required_traits,
        required_skills=request.required_skills,
        salary_range=request.salary_range,
        growth_outlook=request.growth_outlook,
        resources=request.resources,
    )
    db.add(career)
    await db.flush()

    return CareerResponse(
        id=career.id,
        title=career.title,
        description=career.description,
        category=career.category,
        required_traits=career.required_traits,
        required_skills=career.required_skills,
        salary_range=career.salary_range,
        growth_outlook=career.growth_outlook,
        resources=career.resources,
    )

@router.get("/categories/list")
async def list_categories(db: AsyncSession = Depends(get_db)):
    """
    List all career categories.
    """
    result = await db.execute(
        select(CareerProfile.category).distinct()
    )
    categories = result.scalars().all()
    return {"categories": categories}
