from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.db.database import get_db
from app.db.models import User, AssessmentResult, BehavioralData
from app.core.security import get_current_user
from app.services.trait_analyzer import TraitAnalyzer

router = APIRouter()

class StoryResponse(BaseModel):
    scene_id: str
    choice_id: str
    traits: List[str]
    timestamp: int

class MicrotaskResult(BaseModel):
    type: str
    result: Dict[str, Any]
    timestamp: int

class SubmitAssessmentRequest(BaseModel):
    story_responses: List[StoryResponse]
    microtask_results: List[MicrotaskResult]

class AssessmentResultResponse(BaseModel):
    id: str
    trait_scores: Dict[str, float]
    top_traits: List[Dict[str, Any]]
    career_matches: List[Dict[str, Any]]
    created_at: datetime

@router.post("/submit", response_model=AssessmentResultResponse)
async def submit_assessment(
    request: SubmitAssessmentRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Analyze traits from responses
    analyzer = TraitAnalyzer()
    trait_analysis = analyzer.analyze(
        story_responses=[r.model_dump() for r in request.story_responses],
        microtask_results=[r.model_dump() for r in request.microtask_results]
    )

    # Store story quiz results
    story_result = AssessmentResult(
        user_id=current_user["id"],
        assessment_type="story_quiz",
        raw_data={"responses": [r.model_dump() for r in request.story_responses]},
        processed_traits=trait_analysis["story_traits"],
    )
    db.add(story_result)

    # Store microtask results
    for microtask in request.microtask_results:
        microtask_result = AssessmentResult(
            user_id=current_user["id"],
            assessment_type=f"microtask_{microtask.type}",
            raw_data=microtask.result,
            processed_traits=trait_analysis.get(f"microtask_{microtask.type}", {}),
        )
        db.add(microtask_result)

    # Store behavioral data
    behavioral = BehavioralData(
        user_id=current_user["id"],
        source="assessment",
        data_type="behavioral_signals",
        raw_data={
            "story_responses": [r.model_dump() for r in request.story_responses],
            "microtask_results": [r.model_dump() for r in request.microtask_results],
        },
        processed_insights=trait_analysis["behavioral_insights"],
    )
    db.add(behavioral)

    await db.flush()

    return AssessmentResultResponse(
        id=story_result.id,
        trait_scores=trait_analysis["trait_scores"],
        top_traits=trait_analysis["top_traits"],
        career_matches=trait_analysis["career_matches"],
        created_at=story_result.created_at,
    )

@router.get("/results", response_model=Optional[AssessmentResultResponse])
async def get_assessment_results(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Get latest assessment result
    result = await db.execute(
        select(AssessmentResult)
        .where(
            AssessmentResult.user_id == current_user["id"],
            AssessmentResult.assessment_type == "story_quiz"
        )
        .order_by(AssessmentResult.created_at.desc())
        .limit(1)
    )
    assessment = result.scalar_one_or_none()

    if not assessment:
        return None

    # Get all related results to reconstruct full analysis
    all_results = await db.execute(
        select(AssessmentResult)
        .where(AssessmentResult.user_id == current_user["id"])
        .order_by(AssessmentResult.created_at.desc())
    )
    results = all_results.scalars().all()

    # Combine traits from all assessments
    combined_traits = {}
    for r in results:
        if r.processed_traits:
            for trait, score in r.processed_traits.items():
                if trait in combined_traits:
                    combined_traits[trait] = (combined_traits[trait] + score) / 2
                else:
                    combined_traits[trait] = score

    # Sort and get top traits
    sorted_traits = sorted(combined_traits.items(), key=lambda x: x[1], reverse=True)
    top_traits = [
        {"trait": t[0].replace("_", " ").title(), "score": int(t[1]), "description": ""}
        for t in sorted_traits[:5]
    ]

    return AssessmentResultResponse(
        id=assessment.id,
        trait_scores=combined_traits,
        top_traits=top_traits,
        career_matches=[],  # Would be calculated by The Brain
        created_at=assessment.created_at,
    )

@router.get("/history")
async def get_assessment_history(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(AssessmentResult)
        .where(AssessmentResult.user_id == current_user["id"])
        .order_by(AssessmentResult.created_at.desc())
    )
    assessments = result.scalars().all()

    return [
        {
            "id": a.id,
            "type": a.assessment_type,
            "created_at": a.created_at,
        }
        for a in assessments
    ]
