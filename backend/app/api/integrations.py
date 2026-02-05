from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime

from app.db.database import get_db
from app.db.models import OAuthAccount, BehavioralData
from app.core.security import get_current_user
from app.services.integrations.youtube import YouTubeService
from app.services.integrations.spotify import SpotifyService
from app.services.supermemory import knowledge_graph_service

router = APIRouter()

class IntegrationStatus(BaseModel):
    provider: str
    connected: bool
    last_sync: Optional[datetime]
    data_points: int

class ConnectRequest(BaseModel):
    provider: str
    access_token: str
    refresh_token: Optional[str] = None
    expires_at: Optional[int] = None

class SyncResponse(BaseModel):
    provider: str
    status: str
    items_synced: int
    insights: Dict[str, Any]
    supermemory_stored: bool

@router.get("/status", response_model=List[IntegrationStatus])
async def get_integration_status(
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get status of all integrations for the current user.
    """
    providers = ["google", "spotify", "notion", "chatgpt"]

    # Get connected accounts
    result = await db.execute(
        select(OAuthAccount).where(OAuthAccount.user_id == current_user["id"])
    )
    accounts = {a.provider: a for a in result.scalars().all()}

    # Get behavioral data counts
    result = await db.execute(
        select(BehavioralData).where(BehavioralData.user_id == current_user["id"])
    )
    data = list(result.scalars().all())
    data_by_source = {}
    for d in data:
        if d.source not in data_by_source:
            data_by_source[d.source] = {"count": 0, "last_sync": None}
        data_by_source[d.source]["count"] += 1
        if not data_by_source[d.source]["last_sync"] or d.created_at > data_by_source[d.source]["last_sync"]:
            data_by_source[d.source]["last_sync"] = d.created_at

    statuses = []
    for provider in providers:
        account = accounts.get(provider)
        source_data = data_by_source.get(provider, {"count": 0, "last_sync": None})

        statuses.append(IntegrationStatus(
            provider=provider,
            connected=account is not None,
            last_sync=source_data["last_sync"],
            data_points=source_data["count"],
        ))

    return statuses

@router.post("/sync/{provider}", response_model=SyncResponse)
async def sync_integration(
    provider: str,
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Trigger a sync for a specific integration.
    Data is stored in both the database and Supermemory for AI-powered recommendations.
    """
    user_id = str(current_user["id"])

    # Get OAuth account
    result = await db.execute(
        select(OAuthAccount).where(
            OAuthAccount.user_id == current_user["id"],
            OAuthAccount.provider == provider
        )
    )
    account = result.scalar_one_or_none()

    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{provider} not connected"
        )

    supermemory_stored = False

    if provider == "google":
        service = YouTubeService(account.access_token)
        data = await service.fetch_data()
        insights = service.analyze(data)

        # Store in database
        behavioral = BehavioralData(
            user_id=current_user["id"],
            source="youtube",
            data_type="watch_history",
            raw_data=data,
            processed_insights=insights,
        )
        db.add(behavioral)
        await db.flush()

        # Store in Supermemory for AI recommendations
        try:
            # Extract categories and topics from insights
            categories = [cat["name"] for cat in insights.get("top_categories", [])]
            topics = insights.get("learning_interests", [])

            # Store YouTube insights in Supermemory
            await knowledge_graph_service.store_youtube_insight(
                user_id=user_id,
                categories=categories,
                topics=topics,
                watch_patterns={
                    "entertainment_ratio": insights.get("entertainment_ratio", 0),
                    "content_diversity": insights.get("content_diversity", 0),
                    "total_subscriptions": len(data.get("subscriptions", [])),
                    "total_liked_videos": len(data.get("liked_videos", [])),
                },
            )

            # Generate and store behavioral insights based on YouTube data
            for category in categories[:3]:
                await knowledge_graph_service.store_behavioral_insight(
                    user_id=user_id,
                    insight=f"Shows strong interest in {category} content based on YouTube subscriptions and liked videos",
                    source="youtube",
                    confidence=0.7,
                    traits=[category.lower(), "visual_learner", "content_consumer"],
                )

            # If they watch educational content, note it
            if insights.get("entertainment_ratio", 100) < 50:
                await knowledge_graph_service.store_behavioral_insight(
                    user_id=user_id,
                    insight="Prefers educational and learning content over entertainment on YouTube",
                    source="youtube",
                    confidence=0.8,
                    traits=["lifelong_learner", "curious", "self_improvement"],
                )

            supermemory_stored = True
        except Exception as e:
            print(f"Failed to store in Supermemory: {e}")

        return SyncResponse(
            provider="youtube",
            status="completed",
            items_synced=len(data.get("subscriptions", [])) + len(data.get("liked_videos", [])),
            insights=insights,
            supermemory_stored=supermemory_stored,
        )

    elif provider == "spotify":
        service = SpotifyService(account.access_token)
        data = await service.fetch_data()
        insights = service.analyze(data)

        # Store in database
        behavioral = BehavioralData(
            user_id=current_user["id"],
            source="spotify",
            data_type="listening_history",
            raw_data=data,
            processed_insights=insights,
        )
        db.add(behavioral)
        await db.flush()

        # Store in Supermemory for AI recommendations
        try:
            # Extract genres and podcasts
            genres = [g["name"] for g in insights.get("top_genres", [])]
            podcasts = insights.get("podcast_interests", [])

            # Store Spotify insights in Supermemory
            await knowledge_graph_service.store_spotify_insight(
                user_id=user_id,
                genres=genres,
                podcasts=podcasts,
                listening_patterns={
                    "mood_profile": insights.get("mood_profile", {}),
                    "listening_diversity": insights.get("listening_diversity", 0),
                    "podcast_listener": insights.get("podcast_listener", False),
                },
            )

            # Generate behavioral insights from Spotify
            mood_profile = insights.get("mood_profile", {})
            if mood_profile.get("energetic", 0) > 0.6:
                await knowledge_graph_service.store_behavioral_insight(
                    user_id=user_id,
                    insight="Prefers high-energy, upbeat music suggesting an energetic personality",
                    source="spotify",
                    confidence=0.6,
                    traits=["energetic", "active", "driven"],
                )
            elif mood_profile.get("calm", 0) > 0.6:
                await knowledge_graph_service.store_behavioral_insight(
                    user_id=user_id,
                    insight="Prefers calm, relaxing music suggesting a thoughtful, reflective personality",
                    source="spotify",
                    confidence=0.6,
                    traits=["thoughtful", "analytical", "calm"],
                )

            # Podcast insights
            if insights.get("podcast_listener"):
                for interest in podcasts[:2]:
                    await knowledge_graph_service.store_behavioral_insight(
                        user_id=user_id,
                        insight=f"Listens to {interest} podcasts indicating professional interest in this area",
                        source="spotify",
                        confidence=0.75,
                        traits=[interest.lower().replace(" ", "_"), "podcast_listener", "audio_learner"],
                    )

            supermemory_stored = True
        except Exception as e:
            print(f"Failed to store in Supermemory: {e}")

        return SyncResponse(
            provider="spotify",
            status="completed",
            items_synced=len(data.get("top_artists", [])) + len(data.get("top_tracks", [])),
            insights=insights,
            supermemory_stored=supermemory_stored,
        )

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail=f"Sync not supported for {provider}"
    )

@router.delete("/{provider}")
async def disconnect_integration(
    provider: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Disconnect an integration.
    """
    result = await db.execute(
        select(OAuthAccount).where(
            OAuthAccount.user_id == current_user["id"],
            OAuthAccount.provider == provider
        )
    )
    account = result.scalar_one_or_none()

    if not account:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"{provider} not connected"
        )

    await db.delete(account)
    await db.flush()

    return {"status": "disconnected", "provider": provider}
