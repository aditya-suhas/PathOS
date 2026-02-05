from typing import List, Dict, Any, Optional
from collections import defaultdict
import numpy as np

from app.services.supermemory import knowledge_graph_service, MemorySearchResult


class CareerMatcher:
    """
    Matches user profiles to career recommendations based on knowledge graph
    and Supermemory data.
    """

    async def match_careers_with_supermemory(
        self,
        user_id: str,
        knowledge_graph: Dict[str, Any],
        careers: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Match careers using both local knowledge graph and Supermemory insights.
        """
        # Get Supermemory knowledge graph for additional context
        supermemory_graph = None
        try:
            supermemory_graph = await knowledge_graph_service.get_full_knowledge_graph(user_id)
        except Exception as e:
            print(f"Could not fetch Supermemory graph: {e}")

        # Extract user traits from both sources
        user_traits = self._extract_trait_vector(knowledge_graph.get("nodes", []))

        # Enhance with Supermemory insights
        if supermemory_graph:
            supermemory_traits = self._extract_traits_from_supermemory(supermemory_graph)
            # Merge traits, giving slight preference to Supermemory
            for trait, score in supermemory_traits.items():
                if trait in user_traits:
                    user_traits[trait] = (user_traits[trait] + score * 1.2) / 2.2
                else:
                    user_traits[trait] = score

        matches = []
        for career in careers:
            # Get career-specific context from Supermemory
            career_context = []
            try:
                career_context = await knowledge_graph_service.get_career_context(
                    user_id=user_id,
                    career=career.get("title", ""),
                )
            except Exception:
                pass

            score, reasoning = self._calculate_match_score(
                user_traits,
                career,
                knowledge_graph.get("edges", []),
                career_context,
                supermemory_graph,
            )
            confidence = self._calculate_confidence(
                knowledge_graph.get("nodes", []),
                career,
                supermemory_graph,
            )

            matches.append({
                "career_id": career.get("id", ""),
                "title": career.get("title", "Unknown"),
                "score": score,
                "reasoning": reasoning,
                "confidence": confidence,
            })

        matches.sort(key=lambda x: x["score"], reverse=True)
        return matches

    def match_careers(
        self,
        knowledge_graph: Dict[str, Any],
        careers: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Match careers based on knowledge graph analysis (sync version without Supermemory).
        """
        nodes = knowledge_graph.get("nodes", [])
        edges = knowledge_graph.get("edges", [])

        user_traits = self._extract_trait_vector(nodes)

        matches = []
        for career in careers:
            score, reasoning = self._calculate_match_score(
                user_traits,
                career,
                edges,
            )
            confidence = self._calculate_confidence(nodes, career)

            matches.append({
                "career_id": career.get("id", ""),
                "title": career.get("title", "Unknown"),
                "score": score,
                "reasoning": reasoning,
                "confidence": confidence,
            })

        matches.sort(key=lambda x: x["score"], reverse=True)
        return matches

    def _extract_traits_from_supermemory(self, supermemory_graph: Dict[str, Any]) -> Dict[str, float]:
        """
        Extract trait scores from Supermemory knowledge graph.
        """
        traits = defaultdict(float)
        count = defaultdict(int)

        # Process behavioral insights
        for insight in supermemory_graph.get("behavioral_insights", []):
            insight_traits = insight.get("traits", [])
            confidence = insight.get("confidence", 0.5)

            for trait in insight_traits:
                trait_lower = trait.lower()

                # Map to standard trait categories
                if any(t in trait_lower for t in ["creative", "design", "art", "visual"]):
                    traits["creative"] += confidence
                    count["creative"] += 1
                if any(t in trait_lower for t in ["analytical", "data", "logic", "research"]):
                    traits["analytical"] += confidence
                    count["analytical"] += 1
                if any(t in trait_lower for t in ["leader", "management", "strategy", "driven"]):
                    traits["leadership"] += confidence
                    count["leadership"] += 1
                if any(t in trait_lower for t in ["empathy", "user", "people", "communication"]):
                    traits["empathetic"] += confidence
                    count["empathetic"] += 1
                if any(t in trait_lower for t in ["technical", "engineering", "code", "technology"]):
                    traits["technical"] += confidence
                    count["technical"] += 1
                if any(t in trait_lower for t in ["curious", "learner", "self_improvement"]):
                    traits["growth_mindset"] += confidence
                    count["growth_mindset"] += 1

        # Process external data insights
        for youtube in supermemory_graph.get("external_data", {}).get("youtube", []):
            categories = youtube.get("categories", [])
            for cat in categories:
                cat_lower = cat.lower()
                if "technology" in cat_lower or "education" in cat_lower:
                    traits["technical"] += 0.3
                    count["technical"] += 1
                if "design" in cat_lower:
                    traits["creative"] += 0.3
                    count["creative"] += 1
                if "business" in cat_lower:
                    traits["leadership"] += 0.3
                    count["leadership"] += 1

        for spotify in supermemory_graph.get("external_data", {}).get("spotify", []):
            podcasts = spotify.get("podcasts", [])
            for podcast_cat in podcasts:
                pod_lower = podcast_cat.lower()
                if "technology" in pod_lower or "business" in pod_lower:
                    traits["analytical"] += 0.3
                    count["analytical"] += 1
                if "self improvement" in pod_lower:
                    traits["growth_mindset"] += 0.3
                    count["growth_mindset"] += 1

        # Average the traits
        result = {}
        for trait, total in traits.items():
            if count[trait] > 0:
                result[trait] = min(total / count[trait], 1.0)

        return result

    def _extract_trait_vector(self, nodes: List[Dict[str, Any]]) -> Dict[str, float]:
        """
        Extract a trait vector from knowledge graph nodes.
        """
        traits = {}

        for node in nodes:
            if node.get("type") == "interest":
                name = node.get("name", "").lower()
                weight = node.get("weight", 0.5)

                if any(t in name for t in ["creative", "design", "art"]):
                    traits["creative"] = traits.get("creative", 0) + weight
                if any(t in name for t in ["analytical", "data", "logic"]):
                    traits["analytical"] = traits.get("analytical", 0) + weight
                if any(t in name for t in ["leader", "management", "strategy"]):
                    traits["leadership"] = traits.get("leadership", 0) + weight
                if any(t in name for t in ["empathy", "user", "people"]):
                    traits["empathetic"] = traits.get("empathetic", 0) + weight
                if any(t in name for t in ["technical", "engineering", "code"]):
                    traits["technical"] = traits.get("technical", 0) + weight

        # Normalize
        max_val = max(traits.values()) if traits else 1
        return {k: v / max_val for k, v in traits.items()}

    def _calculate_match_score(
        self,
        user_traits: Dict[str, float],
        career: Dict[str, Any],
        edges: List[Dict[str, Any]],
        career_context: Optional[List[MemorySearchResult]] = None,
        supermemory_graph: Optional[Dict[str, Any]] = None,
    ) -> tuple:
        """
        Calculate how well user traits match career requirements.
        """
        required_traits = career.get("required_traits", [])
        reasoning = {
            "matched_traits": [],
            "missing_traits": [],
            "strength_areas": [],
            "supermemory_evidence": [],
        }

        total_score = 0
        total_weight = 0

        for trait_obj in required_traits:
            trait_name = trait_obj.get("trait", "").lower()
            trait_weight = trait_obj.get("weight", 1.0)

            user_score = user_traits.get(trait_name, 0)

            if user_score > 0.5:
                reasoning["matched_traits"].append(trait_name)
                if user_score > 0.8:
                    reasoning["strength_areas"].append(trait_name)
            elif user_score < 0.2:
                reasoning["missing_traits"].append(trait_name)

            total_score += user_score * trait_weight
            total_weight += trait_weight

        # Calculate percentage match
        match_percentage = (total_score / total_weight * 100) if total_weight > 0 else 0

        # Boost based on edge connections
        career_id = f"career_{career.get('title', '').lower().replace(' ', '_')}"
        edge_boost = sum(
            e.get("weight", 0) * 5
            for e in edges
            if e.get("target") == career_id
        )

        # Boost based on Supermemory career context
        supermemory_boost = 0
        if career_context:
            for result in career_context:
                if result.relevance_score > 0.6:
                    supermemory_boost += result.relevance_score * 3
                    reasoning["supermemory_evidence"].append({
                        "content": result.memory.content[:100],
                        "relevance": result.relevance_score,
                    })

        # Additional boost from career interests in Supermemory
        if supermemory_graph:
            career_title_lower = career.get("title", "").lower()
            for interest in supermemory_graph.get("career_interests", []):
                if career_title_lower in interest.get("career", "").lower():
                    interest_boost = interest.get("interest_level", 0) * 10
                    supermemory_boost += interest_boost

        final_score = min(match_percentage + edge_boost + supermemory_boost, 98)

        return final_score, reasoning

    def _calculate_confidence(
        self,
        nodes: List[Dict[str, Any]],
        career: Dict[str, Any],
        supermemory_graph: Optional[Dict[str, Any]] = None,
    ) -> float:
        """
        Calculate confidence in the match based on data quality.
        """
        # More nodes = higher confidence
        node_count_factor = min(len(nodes) / 30, 1.0)

        # More data sources = higher confidence
        sources = set(n.get("source", "") for n in nodes)
        source_factor = min(len(sources) / 4, 1.0)

        # Higher average weight = higher confidence
        weights = [n.get("weight", 0.5) for n in nodes if "weight" in n]
        weight_factor = np.mean(weights) if weights else 0.5

        # Supermemory data boost
        supermemory_factor = 0
        if supermemory_graph:
            total_memories = (
                len(supermemory_graph.get("behavioral_insights", [])) +
                len(supermemory_graph.get("career_interests", [])) +
                len(supermemory_graph.get("external_data", {}).get("youtube", [])) +
                len(supermemory_graph.get("external_data", {}).get("spotify", []))
            )
            supermemory_factor = min(total_memories / 20, 1.0)

        if supermemory_graph:
            confidence = (node_count_factor + source_factor + weight_factor + supermemory_factor) / 4
        else:
            confidence = (node_count_factor + source_factor + weight_factor) / 3

        return round(confidence, 2)
