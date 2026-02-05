from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.db.database import get_db
from app.db.models import (
    User, BehavioralData, CareerRecommendation, CareerProfile,
    KnowledgeGraph, AssessmentResult
)
from app.core.security import get_current_user
from app.services.knowledge_graph import KnowledgeGraphService
from app.services.career_matcher import CareerMatcher
from app.services.supermemory import knowledge_graph_service as supermemory_kg, supermemory_service

router = APIRouter()

class AnalysisRequest(BaseModel):
    trigger: str  # manual, new_data, milestone_complete, behavior_shift
    data_sources: Optional[List[str]] = None

class KnowledgeGraphResponse(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    last_updated: datetime

class CareerMatchResponse(BaseModel):
    career_id: str
    title: str
    match_score: float
    reasoning: Dict[str, Any]
    confidence: float

class AnalysisResponse(BaseModel):
    status: str
    knowledge_graph: Optional[KnowledgeGraphResponse]
    career_recommendations: List[CareerMatchResponse]
    insights: Dict[str, Any]

@router.post("/analyze", response_model=AnalysisResponse)
async def trigger_analysis(
    request: AnalysisRequest,
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Trigger a full analysis of user data to update knowledge graph and recommendations.
    """
    user_id = current_user["id"]

    # Gather all behavioral data
    result = await db.execute(
        select(BehavioralData)
        .where(BehavioralData.user_id == user_id)
    )
    behavioral_data = result.scalars().all()

    # Gather assessment results
    result = await db.execute(
        select(AssessmentResult)
        .where(AssessmentResult.user_id == user_id)
    )
    assessments = result.scalars().all()

    # Build/update knowledge graph
    kg_service = KnowledgeGraphService()
    graph_data = kg_service.build_graph(
        behavioral_data=[b.__dict__ for b in behavioral_data],
        assessments=[a.__dict__ for a in assessments],
    )

    # Update or create knowledge graph
    result = await db.execute(
        select(KnowledgeGraph).where(KnowledgeGraph.user_id == user_id)
    )
    knowledge_graph = result.scalar_one_or_none()

    if knowledge_graph:
        knowledge_graph.nodes = graph_data["nodes"]
        knowledge_graph.edges = graph_data["edges"]
        knowledge_graph.version += 1
        knowledge_graph.last_updated = datetime.utcnow()
    else:
        knowledge_graph = KnowledgeGraph(
            user_id=user_id,
            nodes=graph_data["nodes"],
            edges=graph_data["edges"],
        )
        db.add(knowledge_graph)

    await db.flush()

    # Get career profiles
    result = await db.execute(select(CareerProfile))
    careers = result.scalars().all()

    # Match careers
    matcher = CareerMatcher()
    matches = matcher.match_careers(
        knowledge_graph=graph_data,
        careers=[c.__dict__ for c in careers],
    )

    # Store recommendations
    # First, delete old recommendations
    await db.execute(
        CareerRecommendation.__table__.delete().where(
            CareerRecommendation.user_id == user_id
        )
    )

    recommendations = []
    for rank, match in enumerate(matches[:5], 1):
        rec = CareerRecommendation(
            user_id=user_id,
            career_id=match["career_id"],
            match_score=match["score"],
            reasoning=match["reasoning"],
            confidence=match["confidence"],
            rank=rank,
        )
        db.add(rec)
        recommendations.append(CareerMatchResponse(
            career_id=match["career_id"],
            title=match["title"],
            match_score=match["score"],
            reasoning=match["reasoning"],
            confidence=match["confidence"],
        ))

    await db.flush()

    # Generate insights
    insights = kg_service.generate_insights(graph_data)

    return AnalysisResponse(
        status="completed",
        knowledge_graph=KnowledgeGraphResponse(
            nodes=graph_data["nodes"],
            edges=graph_data["edges"],
            last_updated=knowledge_graph.last_updated,
        ),
        career_recommendations=recommendations,
        insights=insights,
    )

@router.get("/knowledge-graph", response_model=Optional[KnowledgeGraphResponse])
async def get_knowledge_graph(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get the user's current knowledge graph.
    """
    result = await db.execute(
        select(KnowledgeGraph).where(KnowledgeGraph.user_id == current_user["id"])
    )
    kg = result.scalar_one_or_none()

    if not kg:
        return None

    return KnowledgeGraphResponse(
        nodes=kg.nodes,
        edges=kg.edges,
        last_updated=kg.last_updated,
    )

@router.get("/recommendations", response_model=List[CareerMatchResponse])
async def get_recommendations(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get current career recommendations.
    """
    result = await db.execute(
        select(CareerRecommendation, CareerProfile)
        .join(CareerProfile)
        .where(CareerRecommendation.user_id == current_user["id"])
        .order_by(CareerRecommendation.rank)
    )
    results = result.all()

    return [
        CareerMatchResponse(
            career_id=rec.career_id,
            title=career.title,
            match_score=rec.match_score,
            reasoning=rec.reasoning or {},
            confidence=rec.confidence or 0.0,
        )
        for rec, career in results
    ]

@router.post("/feedback")
async def submit_feedback(
    career_id: str,
    feedback_type: str,  # interested, not_interested, already_pursuing
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Submit feedback on a career recommendation to improve future matches.
    """
    # Store feedback as behavioral data
    feedback_data = BehavioralData(
        user_id=current_user["id"],
        source="career_feedback",
        data_type="recommendation_feedback",
        raw_data={
            "career_id": career_id,
            "feedback_type": feedback_type,
            "timestamp": datetime.utcnow().isoformat(),
        },
    )
    db.add(feedback_data)
    await db.flush()

    return {"status": "feedback_recorded"}


# ============================================================
# Supermemory Integration Endpoints
# ============================================================

class StoreInsightRequest(BaseModel):
    insight: str
    source: str
    confidence: float
    traits: List[str]

class StoreCareerInterestRequest(BaseModel):
    career: str
    interest_level: float
    evidence: List[str]

class SearchMemoriesRequest(BaseModel):
    query: str
    memory_types: Optional[List[str]] = None
    limit: int = 10
    min_relevance: float = 0.5

class MemoryResponse(BaseModel):
    id: Optional[str]
    content: str
    metadata: Dict[str, Any]

class SearchResultResponse(BaseModel):
    memory: MemoryResponse
    relevance_score: float

class InterestShiftResponse(BaseModel):
    has_shifts: bool
    shifts: Dict[str, Any]
    analysis_timestamp: str


@router.post("/supermemory/insights", response_model=MemoryResponse)
async def store_behavioral_insight(
    request: StoreInsightRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Store a behavioral insight in Supermemory for knowledge graph building.
    """
    memory = await supermemory_kg.store_behavioral_insight(
        user_id=str(current_user["id"]),
        insight=request.insight,
        source=request.source,
        confidence=request.confidence,
        traits=request.traits,
    )
    return MemoryResponse(
        id=memory.id,
        content=memory.content,
        metadata=memory.metadata,
    )


@router.post("/supermemory/career-interest", response_model=MemoryResponse)
async def store_career_interest(
    request: StoreCareerInterestRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Store a detected career interest in Supermemory.
    """
    memory = await supermemory_kg.store_career_interest(
        user_id=str(current_user["id"]),
        career=request.career,
        interest_level=request.interest_level,
        evidence=request.evidence,
    )
    return MemoryResponse(
        id=memory.id,
        content=memory.content,
        metadata=memory.metadata,
    )


@router.post("/supermemory/search", response_model=List[SearchResultResponse])
async def search_memories(
    request: SearchMemoriesRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Search user's memories using semantic similarity.
    """
    results = await supermemory_service.search_memories(
        user_id=str(current_user["id"]),
        query=request.query,
        memory_types=request.memory_types,
        limit=request.limit,
        min_relevance=request.min_relevance,
    )
    return [
        SearchResultResponse(
            memory=MemoryResponse(
                id=r.memory.id,
                content=r.memory.content,
                metadata=r.memory.metadata,
            ),
            relevance_score=r.relevance_score,
        )
        for r in results
    ]


@router.get("/supermemory/career-context/{career}")
async def get_career_context(
    career: str,
    current_user: dict = Depends(get_current_user),
):
    """
    Get all relevant memories for a specific career recommendation.
    """
    results = await supermemory_kg.get_career_context(
        user_id=str(current_user["id"]),
        career=career,
    )
    return {
        "career": career,
        "related_memories": [
            {
                "content": r.memory.content,
                "relevance": r.relevance_score,
                "metadata": r.memory.metadata,
            }
            for r in results
        ],
    }


@router.get("/supermemory/interest-shifts", response_model=InterestShiftResponse)
async def detect_interest_shifts(
    current_user: dict = Depends(get_current_user),
):
    """
    Analyze user's memory timeline to detect shifts in career interests.

    This can be used as a trigger for re-analysis.
    """
    return await supermemory_kg.detect_interest_shifts(
        user_id=str(current_user["id"]),
    )


@router.get("/supermemory/full-graph")
async def get_supermemory_knowledge_graph(
    current_user: dict = Depends(get_current_user),
):
    """
    Get the complete knowledge graph from Supermemory for a user.

    This provides a structured view of all stored memories organized by type.
    """
    return await supermemory_kg.get_full_knowledge_graph(
        user_id=str(current_user["id"]),
    )
