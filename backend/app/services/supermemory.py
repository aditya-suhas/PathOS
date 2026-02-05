"""
Supermemory API Integration Service

Supermemory provides a memory/knowledge storage API that PathOS uses to:
1. Store user behavioral data and insights
2. Build and maintain knowledge graphs
3. Retrieve relevant memories for career recommendations
4. Support re-analysis triggers based on stored patterns
"""

import httpx
from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel
from app.core.config import settings


class Memory(BaseModel):
    """Represents a memory/knowledge entry"""
    id: Optional[str] = None
    content: str
    metadata: Dict[str, Any] = {}
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class MemorySearchResult(BaseModel):
    """Search result from Supermemory"""
    memory: Memory
    relevance_score: float


class SupermemoryService:
    """
    Service for interacting with the Supermemory API.

    Supermemory provides:
    - Memory storage and retrieval
    - Semantic search over memories
    - Memory organization and tagging
    """

    def __init__(self):
        self.api_key = settings.supermemory_api_key
        self.base_url = settings.supermemory_base_url or "https://api.supermemory.ai/v1"
        self.timeout = 30.0

    @property
    def headers(self) -> Dict[str, str]:
        return {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

    async def add_memory(
        self,
        user_id: str,
        content: str,
        memory_type: str,
        metadata: Optional[Dict[str, Any]] = None,
        tags: Optional[List[str]] = None,
    ) -> Memory:
        """
        Add a new memory to the user's knowledge base.

        Args:
            user_id: The user's unique identifier
            content: The memory content (text)
            memory_type: Type of memory (behavioral_insight, career_interest, skill_assessment, etc.)
            metadata: Additional structured data
            tags: List of tags for organization

        Returns:
            The created Memory object
        """
        payload = {
            "content": content,
            "metadata": {
                "user_id": user_id,
                "type": memory_type,
                "source": "pathos",
                **(metadata or {}),
            },
            "tags": tags or [],
        }

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            response = await client.post(
                f"{self.base_url}/memories",
                headers=self.headers,
                json=payload,
            )
            response.raise_for_status()
            data = response.json()

        return Memory(
            id=data.get("id"),
            content=data.get("content"),
            metadata=data.get("metadata", {}),
            created_at=datetime.fromisoformat(data["created_at"]) if data.get("created_at") else None,
        )

    async def search_memories(
        self,
        user_id: str,
        query: str,
        memory_types: Optional[List[str]] = None,
        limit: int = 10,
        min_relevance: float = 0.5,
    ) -> List[MemorySearchResult]:
        """
        Search user's memories using semantic similarity.

        Args:
            user_id: The user's unique identifier
            query: Search query (natural language)
            memory_types: Filter by memory types
            limit: Maximum number of results
            min_relevance: Minimum relevance score (0-1)

        Returns:
            List of MemorySearchResult objects
        """
        payload = {
            "query": query,
            "filters": {
                "user_id": user_id,
            },
            "limit": limit,
            "min_score": min_relevance,
        }

        if memory_types:
            payload["filters"]["type"] = {"$in": memory_types}

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            response = await client.post(
                f"{self.base_url}/memories/search",
                headers=self.headers,
                json=payload,
            )
            response.raise_for_status()
            data = response.json()

        results = []
        for item in data.get("results", []):
            memory = Memory(
                id=item.get("id"),
                content=item.get("content"),
                metadata=item.get("metadata", {}),
            )
            results.append(MemorySearchResult(
                memory=memory,
                relevance_score=item.get("score", 0.0),
            ))

        return results

    async def get_memory(self, memory_id: str) -> Optional[Memory]:
        """Retrieve a specific memory by ID."""
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            response = await client.get(
                f"{self.base_url}/memories/{memory_id}",
                headers=self.headers,
            )
            if response.status_code == 404:
                return None
            response.raise_for_status()
            data = response.json()

        return Memory(
            id=data.get("id"),
            content=data.get("content"),
            metadata=data.get("metadata", {}),
            created_at=datetime.fromisoformat(data["created_at"]) if data.get("created_at") else None,
            updated_at=datetime.fromisoformat(data["updated_at"]) if data.get("updated_at") else None,
        )

    async def update_memory(
        self,
        memory_id: str,
        content: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
        tags: Optional[List[str]] = None,
    ) -> Memory:
        """Update an existing memory."""
        payload = {}
        if content is not None:
            payload["content"] = content
        if metadata is not None:
            payload["metadata"] = metadata
        if tags is not None:
            payload["tags"] = tags

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            response = await client.patch(
                f"{self.base_url}/memories/{memory_id}",
                headers=self.headers,
                json=payload,
            )
            response.raise_for_status()
            data = response.json()

        return Memory(
            id=data.get("id"),
            content=data.get("content"),
            metadata=data.get("metadata", {}),
            updated_at=datetime.fromisoformat(data["updated_at"]) if data.get("updated_at") else None,
        )

    async def delete_memory(self, memory_id: str) -> bool:
        """Delete a memory."""
        async with httpx.AsyncClient(timeout=self.timeout) as client:
            response = await client.delete(
                f"{self.base_url}/memories/{memory_id}",
                headers=self.headers,
            )
            return response.status_code == 204

    async def get_user_memories(
        self,
        user_id: str,
        memory_types: Optional[List[str]] = None,
        limit: int = 100,
        offset: int = 0,
    ) -> List[Memory]:
        """Get all memories for a user."""
        params = {
            "user_id": user_id,
            "limit": limit,
            "offset": offset,
        }
        if memory_types:
            params["types"] = ",".join(memory_types)

        async with httpx.AsyncClient(timeout=self.timeout) as client:
            response = await client.get(
                f"{self.base_url}/memories",
                headers=self.headers,
                params=params,
            )
            response.raise_for_status()
            data = response.json()

        return [
            Memory(
                id=item.get("id"),
                content=item.get("content"),
                metadata=item.get("metadata", {}),
            )
            for item in data.get("memories", [])
        ]


class KnowledgeGraphService:
    """
    Service for building and querying knowledge graphs using Supermemory.

    This service builds on top of Supermemory to create semantic relationships
    between user data, interests, and career paths.
    """

    MEMORY_TYPES = {
        "BEHAVIORAL_INSIGHT": "behavioral_insight",
        "CAREER_INTEREST": "career_interest",
        "SKILL_ASSESSMENT": "skill_assessment",
        "YOUTUBE_INTEREST": "youtube_interest",
        "SPOTIFY_INTEREST": "spotify_interest",
        "QUIZ_RESPONSE": "quiz_response",
        "MICROTASK_RESULT": "microtask_result",
        "SIMULATION_ENGAGEMENT": "simulation_engagement",
        "CAREER_RECOMMENDATION": "career_recommendation",
    }

    def __init__(self):
        self.supermemory = SupermemoryService()

    async def store_behavioral_insight(
        self,
        user_id: str,
        insight: str,
        source: str,
        confidence: float,
        traits: List[str],
    ) -> Memory:
        """
        Store a behavioral insight derived from user data.

        Args:
            user_id: User identifier
            insight: The insight text
            source: Where this insight came from (quiz, youtube, spotify, etc.)
            confidence: Confidence score (0-1)
            traits: Related personality traits
        """
        return await self.supermemory.add_memory(
            user_id=user_id,
            content=insight,
            memory_type=self.MEMORY_TYPES["BEHAVIORAL_INSIGHT"],
            metadata={
                "source": source,
                "confidence": confidence,
                "traits": traits,
            },
            tags=["insight", source] + traits,
        )

    async def store_career_interest(
        self,
        user_id: str,
        career: str,
        interest_level: float,
        evidence: List[str],
    ) -> Memory:
        """Store a detected career interest."""
        content = f"User shows interest in {career} career path"
        return await self.supermemory.add_memory(
            user_id=user_id,
            content=content,
            memory_type=self.MEMORY_TYPES["CAREER_INTEREST"],
            metadata={
                "career": career,
                "interest_level": interest_level,
                "evidence": evidence,
            },
            tags=["career", career.lower().replace(" ", "_")],
        )

    async def store_youtube_insight(
        self,
        user_id: str,
        categories: List[str],
        topics: List[str],
        watch_patterns: Dict[str, Any],
    ) -> Memory:
        """Store insights from YouTube data."""
        content = f"YouTube interests: {', '.join(topics[:5])}"
        return await self.supermemory.add_memory(
            user_id=user_id,
            content=content,
            memory_type=self.MEMORY_TYPES["YOUTUBE_INTEREST"],
            metadata={
                "categories": categories,
                "topics": topics,
                "watch_patterns": watch_patterns,
            },
            tags=["youtube"] + [t.lower().replace(" ", "_") for t in topics[:5]],
        )

    async def store_spotify_insight(
        self,
        user_id: str,
        genres: List[str],
        podcasts: List[str],
        listening_patterns: Dict[str, Any],
    ) -> Memory:
        """Store insights from Spotify data."""
        content = f"Spotify genres: {', '.join(genres[:5])}"
        if podcasts:
            content += f"; Podcasts: {', '.join(podcasts[:3])}"

        return await self.supermemory.add_memory(
            user_id=user_id,
            content=content,
            memory_type=self.MEMORY_TYPES["SPOTIFY_INTEREST"],
            metadata={
                "genres": genres,
                "podcasts": podcasts,
                "listening_patterns": listening_patterns,
            },
            tags=["spotify"] + [g.lower().replace(" ", "_") for g in genres[:5]],
        )

    async def store_quiz_response(
        self,
        user_id: str,
        question_id: str,
        response: str,
        response_time_ms: int,
        story_path: str,
    ) -> Memory:
        """Store a quiz response for analysis."""
        content = f"Quiz response for {question_id}: {response}"
        return await self.supermemory.add_memory(
            user_id=user_id,
            content=content,
            memory_type=self.MEMORY_TYPES["QUIZ_RESPONSE"],
            metadata={
                "question_id": question_id,
                "response": response,
                "response_time_ms": response_time_ms,
                "story_path": story_path,
            },
            tags=["quiz", f"question_{question_id}"],
        )

    async def store_microtask_result(
        self,
        user_id: str,
        task_type: str,
        performance_metrics: Dict[str, Any],
        behavioral_signals: Dict[str, Any],
    ) -> Memory:
        """Store microtask performance results."""
        content = f"Microtask {task_type} completed"
        return await self.supermemory.add_memory(
            user_id=user_id,
            content=content,
            memory_type=self.MEMORY_TYPES["MICROTASK_RESULT"],
            metadata={
                "task_type": task_type,
                "performance": performance_metrics,
                "behavioral_signals": behavioral_signals,
            },
            tags=["microtask", task_type],
        )

    async def get_career_context(
        self,
        user_id: str,
        career: str,
    ) -> List[MemorySearchResult]:
        """
        Get all relevant memories for a specific career recommendation.

        This searches across all memory types to find evidence supporting
        or relating to a particular career path.
        """
        return await self.supermemory.search_memories(
            user_id=user_id,
            query=f"interests and skills related to {career} career path",
            limit=20,
            min_relevance=0.4,
        )

    async def detect_interest_shifts(
        self,
        user_id: str,
    ) -> Dict[str, Any]:
        """
        Analyze user's memory timeline to detect shifts in interests.

        Returns:
            Dict with shift detection results
        """
        # Get recent memories
        recent_memories = await self.supermemory.get_user_memories(
            user_id=user_id,
            memory_types=[
                self.MEMORY_TYPES["BEHAVIORAL_INSIGHT"],
                self.MEMORY_TYPES["CAREER_INTEREST"],
            ],
            limit=50,
        )

        # Compare with earlier memories to detect shifts
        # This is a simplified version - full implementation would use
        # more sophisticated temporal analysis

        interests = {}
        for memory in recent_memories:
            if memory.metadata.get("type") == self.MEMORY_TYPES["CAREER_INTEREST"]:
                career = memory.metadata.get("career")
                if career:
                    if career not in interests:
                        interests[career] = []
                    interests[career].append(memory.metadata.get("interest_level", 0.5))

        # Calculate trends
        shifts = {}
        for career, levels in interests.items():
            if len(levels) >= 2:
                trend = levels[-1] - levels[0]  # Simple trend
                if abs(trend) > 0.2:  # Significant change threshold
                    shifts[career] = {
                        "direction": "increasing" if trend > 0 else "decreasing",
                        "magnitude": abs(trend),
                    }

        return {
            "has_shifts": len(shifts) > 0,
            "shifts": shifts,
            "analysis_timestamp": datetime.utcnow().isoformat(),
        }

    async def get_full_knowledge_graph(
        self,
        user_id: str,
    ) -> Dict[str, Any]:
        """
        Build a complete knowledge graph for the user.

        Returns a structured representation of all user knowledge.
        """
        all_memories = await self.supermemory.get_user_memories(
            user_id=user_id,
            limit=500,
        )

        # Organize by type
        graph = {
            "behavioral_insights": [],
            "career_interests": [],
            "external_data": {
                "youtube": [],
                "spotify": [],
            },
            "assessment_data": {
                "quiz_responses": [],
                "microtask_results": [],
            },
            "recommendations": [],
        }

        for memory in all_memories:
            mem_type = memory.metadata.get("type")

            if mem_type == self.MEMORY_TYPES["BEHAVIORAL_INSIGHT"]:
                graph["behavioral_insights"].append({
                    "id": memory.id,
                    "insight": memory.content,
                    "source": memory.metadata.get("source"),
                    "confidence": memory.metadata.get("confidence"),
                    "traits": memory.metadata.get("traits", []),
                })
            elif mem_type == self.MEMORY_TYPES["CAREER_INTEREST"]:
                graph["career_interests"].append({
                    "id": memory.id,
                    "career": memory.metadata.get("career"),
                    "interest_level": memory.metadata.get("interest_level"),
                    "evidence": memory.metadata.get("evidence", []),
                })
            elif mem_type == self.MEMORY_TYPES["YOUTUBE_INTEREST"]:
                graph["external_data"]["youtube"].append({
                    "id": memory.id,
                    "categories": memory.metadata.get("categories", []),
                    "topics": memory.metadata.get("topics", []),
                })
            elif mem_type == self.MEMORY_TYPES["SPOTIFY_INTEREST"]:
                graph["external_data"]["spotify"].append({
                    "id": memory.id,
                    "genres": memory.metadata.get("genres", []),
                    "podcasts": memory.metadata.get("podcasts", []),
                })
            elif mem_type == self.MEMORY_TYPES["QUIZ_RESPONSE"]:
                graph["assessment_data"]["quiz_responses"].append({
                    "id": memory.id,
                    "question_id": memory.metadata.get("question_id"),
                    "response": memory.metadata.get("response"),
                })
            elif mem_type == self.MEMORY_TYPES["MICROTASK_RESULT"]:
                graph["assessment_data"]["microtask_results"].append({
                    "id": memory.id,
                    "task_type": memory.metadata.get("task_type"),
                    "performance": memory.metadata.get("performance", {}),
                })
            elif mem_type == self.MEMORY_TYPES["CAREER_RECOMMENDATION"]:
                graph["recommendations"].append({
                    "id": memory.id,
                    "content": memory.content,
                    "metadata": memory.metadata,
                })

        return graph


# Singleton instance
supermemory_service = SupermemoryService()
knowledge_graph_service = KnowledgeGraphService()
