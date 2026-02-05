from typing import List, Dict, Any
from collections import defaultdict
import networkx as nx
import json

class KnowledgeGraphService:
    """
    Builds and manages the user's knowledge graph based on behavioral data.
    """

    def __init__(self):
        self.graph = nx.Graph()

    def build_graph(
        self,
        behavioral_data: List[Dict[str, Any]],
        assessments: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Build a knowledge graph from all user data.
        """
        nodes = []
        edges = []

        # Extract interests from assessments
        assessment_interests = self._extract_assessment_interests(assessments)
        for interest in assessment_interests:
            nodes.append({
                "id": f"interest_{interest['name']}",
                "type": "interest",
                "name": interest["name"],
                "weight": interest["weight"],
                "source": "assessment",
            })

        # Extract interests from behavioral data
        for data in behavioral_data:
            source = data.get("source", "")
            data_type = data.get("data_type", "")
            insights = data.get("processed_insights", {})

            if source == "youtube":
                youtube_nodes = self._extract_youtube_interests(data)
                nodes.extend(youtube_nodes)
            elif source == "spotify":
                spotify_nodes = self._extract_spotify_interests(data)
                nodes.extend(spotify_nodes)
            elif source == "assessment":
                # Already processed above
                pass

        # Build edges (connections between related interests)
        edges = self._build_edges(nodes)

        # Add career connections
        career_nodes, career_edges = self._add_career_connections(nodes)
        nodes.extend(career_nodes)
        edges.extend(career_edges)

        return {
            "nodes": nodes,
            "edges": edges,
        }

    def _extract_assessment_interests(self, assessments: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Extract interests from assessment results.
        """
        interests = []
        trait_counts = defaultdict(float)

        for assessment in assessments:
            processed_traits = assessment.get("processed_traits", {})
            if isinstance(processed_traits, dict):
                for trait, score in processed_traits.items():
                    trait_counts[trait] += score

        for trait, weight in trait_counts.items():
            interests.append({
                "name": trait.replace("_", " ").title(),
                "weight": min(weight / 10, 1.0),  # Normalize to 0-1
            })

        return interests

    def _extract_youtube_interests(self, data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Extract interests from YouTube watch history.
        """
        nodes = []
        insights = data.get("processed_insights", {})
        raw_data = data.get("raw_data", {})

        # Extract from insights
        top_categories = insights.get("top_categories", [])
        for category in top_categories[:5]:
            nodes.append({
                "id": f"youtube_{category['name']}",
                "type": "interest",
                "name": category["name"],
                "weight": category.get("percentage", 50) / 100,
                "source": "youtube",
            })

        return nodes

    def _extract_spotify_interests(self, data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Extract interests from Spotify listening history.
        """
        nodes = []
        insights = data.get("processed_insights", {})

        # Extract genres
        top_genres = insights.get("top_genres", [])
        for genre in top_genres[:5]:
            nodes.append({
                "id": f"spotify_{genre['name']}",
                "type": "interest",
                "name": f"Music: {genre['name']}",
                "weight": genre.get("percentage", 50) / 100,
                "source": "spotify",
            })

        # Check for podcasts (indicates learning interests)
        if insights.get("podcast_listener", False):
            nodes.append({
                "id": "spotify_podcasts",
                "type": "behavior",
                "name": "Podcast Listener",
                "weight": 0.8,
                "source": "spotify",
            })

        return nodes

    def _build_edges(self, nodes: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Build edges between related nodes.
        """
        edges = []

        # Define relationships between interests
        relationships = {
            "Creative": ["Design", "Art", "Music", "Writing"],
            "Analytical": ["Data", "Logic", "Research", "Science"],
            "Leadership": ["Management", "Strategy", "Communication"],
            "Technical": ["Engineering", "Programming", "Systems"],
        }

        # Create a mapping of node names to IDs
        node_map = {n["name"].lower(): n["id"] for n in nodes}

        for category, related in relationships.items():
            category_nodes = [
                node_map[n["name"].lower()]
                for n in nodes
                if category.lower() in n["name"].lower()
            ]

            for cat_node in category_nodes:
                for rel in related:
                    rel_nodes = [
                        node_map[n["name"].lower()]
                        for n in nodes
                        if rel.lower() in n["name"].lower()
                    ]
                    for rel_node in rel_nodes:
                        if cat_node != rel_node:
                            edges.append({
                                "source": cat_node,
                                "target": rel_node,
                                "relationship": "related_to",
                                "weight": 0.5,
                            })

        return edges

    def _add_career_connections(self, nodes: List[Dict[str, Any]]) -> tuple:
        """
        Add career nodes and connect them to interests.
        """
        career_nodes = []
        career_edges = []

        # Define career-interest mappings
        career_mappings = {
            "Product Designer": ["Creative", "Design", "User", "Visual"],
            "Data Scientist": ["Analytical", "Data", "Research", "Logic"],
            "Software Engineer": ["Technical", "Programming", "Systems", "Logic"],
            "Product Manager": ["Leadership", "Strategy", "Communication", "Analytical"],
            "UX Researcher": ["Research", "User", "Analytical", "Communication"],
        }

        for career, interests in career_mappings.items():
            career_id = f"career_{career.lower().replace(' ', '_')}"
            career_nodes.append({
                "id": career_id,
                "type": "career",
                "name": career,
                "weight": 1.0,
            })

            # Connect to relevant interest nodes
            for node in nodes:
                node_name = node["name"].lower()
                for interest in interests:
                    if interest.lower() in node_name:
                        career_edges.append({
                            "source": node["id"],
                            "target": career_id,
                            "relationship": "leads_to",
                            "weight": node["weight"],
                        })

        return career_nodes, career_edges

    def generate_insights(self, graph_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate insights from the knowledge graph.
        """
        nodes = graph_data["nodes"]
        edges = graph_data["edges"]

        # Count node types
        node_types = defaultdict(int)
        for node in nodes:
            node_types[node["type"]] += 1

        # Calculate strongest interests
        interests = [n for n in nodes if n["type"] == "interest"]
        strongest_interests = sorted(interests, key=lambda x: x["weight"], reverse=True)[:5]

        # Calculate career affinities
        careers = [n for n in nodes if n["type"] == "career"]
        career_connections = defaultdict(float)

        for edge in edges:
            if edge["relationship"] == "leads_to":
                career_connections[edge["target"]] += edge["weight"]

        top_careers = sorted(
            career_connections.items(),
            key=lambda x: x[1],
            reverse=True
        )[:3]

        return {
            "total_nodes": len(nodes),
            "node_types": dict(node_types),
            "strongest_interests": [
                {"name": i["name"], "weight": i["weight"]}
                for i in strongest_interests
            ],
            "career_affinities": [
                {"career_id": c[0], "affinity": c[1]}
                for c in top_careers
            ],
            "data_richness": min(len(nodes) / 20, 1.0),  # 0-1 scale
        }
