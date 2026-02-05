from typing import Dict, Any, List
import httpx
from collections import defaultdict

class SpotifyService:
    """
    Service for fetching and analyzing Spotify data.
    """

    BASE_URL = "https://api.spotify.com/v1"

    def __init__(self, access_token: str):
        self.access_token = access_token

    async def fetch_data(self) -> Dict[str, Any]:
        """
        Fetch user's Spotify data including top artists, tracks, and recently played.
        """
        data = {
            "top_artists": [],
            "top_tracks": [],
            "recently_played": [],
            "saved_shows": [],  # Podcasts
        }

        async with httpx.AsyncClient() as client:
            headers = {"Authorization": f"Bearer {self.access_token}"}

            # Fetch top artists
            try:
                response = await client.get(
                    f"{self.BASE_URL}/me/top/artists",
                    headers=headers,
                    params={"limit": 50, "time_range": "medium_term"},
                )
                if response.status_code == 200:
                    data["top_artists"] = response.json().get("items", [])
            except Exception as e:
                print(f"Error fetching top artists: {e}")

            # Fetch top tracks
            try:
                response = await client.get(
                    f"{self.BASE_URL}/me/top/tracks",
                    headers=headers,
                    params={"limit": 50, "time_range": "medium_term"},
                )
                if response.status_code == 200:
                    data["top_tracks"] = response.json().get("items", [])
            except Exception as e:
                print(f"Error fetching top tracks: {e}")

            # Fetch recently played
            try:
                response = await client.get(
                    f"{self.BASE_URL}/me/player/recently-played",
                    headers=headers,
                    params={"limit": 50},
                )
                if response.status_code == 200:
                    data["recently_played"] = response.json().get("items", [])
            except Exception as e:
                print(f"Error fetching recently played: {e}")

            # Fetch saved podcasts
            try:
                response = await client.get(
                    f"{self.BASE_URL}/me/shows",
                    headers=headers,
                    params={"limit": 50},
                )
                if response.status_code == 200:
                    data["saved_shows"] = response.json().get("items", [])
            except Exception as e:
                print(f"Error fetching saved shows: {e}")

        return data

    def analyze(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze Spotify data to extract interests and patterns.
        """
        insights = {
            "top_genres": [],
            "mood_profile": {},
            "podcast_listener": False,
            "podcast_interests": [],
            "listening_diversity": 0,
            "energy_level": 0,
        }

        genre_counts = defaultdict(int)
        total_genres = 0

        # Analyze top artists for genres
        for artist in data.get("top_artists", []):
            genres = artist.get("genres", [])
            for genre in genres:
                genre_counts[self._normalize_genre(genre)] += 1
                total_genres += 1

        # Calculate top genres
        sorted_genres = sorted(genre_counts.items(), key=lambda x: x[1], reverse=True)
        insights["top_genres"] = [
            {"name": genre, "percentage": round((count / total_genres) * 100, 1) if total_genres > 0 else 0}
            for genre, count in sorted_genres[:5]
        ]

        # Analyze podcasts
        saved_shows = data.get("saved_shows", [])
        if saved_shows:
            insights["podcast_listener"] = True
            insights["podcast_interests"] = self._categorize_podcasts(saved_shows)

        # Calculate listening diversity
        unique_genres = len(genre_counts)
        insights["listening_diversity"] = min(unique_genres / 20, 1.0)

        # Analyze mood profile based on genres
        insights["mood_profile"] = self._analyze_mood(genre_counts)

        return insights

    def _normalize_genre(self, genre: str) -> str:
        """
        Normalize genre names for consistency.
        """
        genre_mappings = {
            "pop": "Pop",
            "rock": "Rock",
            "hip hop": "Hip Hop",
            "rap": "Hip Hop",
            "r&b": "R&B",
            "electronic": "Electronic",
            "edm": "Electronic",
            "house": "Electronic",
            "techno": "Electronic",
            "classical": "Classical",
            "jazz": "Jazz",
            "indie": "Indie",
            "alternative": "Alternative",
            "country": "Country",
            "folk": "Folk",
            "metal": "Metal",
            "punk": "Punk",
            "latin": "Latin",
            "reggae": "Reggae",
            "soul": "Soul",
            "blues": "Blues",
        }

        genre_lower = genre.lower()
        for key, value in genre_mappings.items():
            if key in genre_lower:
                return value

        return genre.title()

    def _categorize_podcasts(self, shows: List[Dict[str, Any]]) -> List[str]:
        """
        Categorize podcast interests.
        """
        categories = defaultdict(int)

        category_keywords = {
            "Technology": ["tech", "coding", "programming", "software", "ai", "startup"],
            "Business": ["business", "entrepreneur", "finance", "investing", "marketing"],
            "Education": ["learn", "education", "history", "science", "knowledge"],
            "News": ["news", "politics", "current events", "daily"],
            "Entertainment": ["comedy", "entertainment", "pop culture"],
            "Self Improvement": ["self help", "motivation", "productivity", "mindset"],
            "True Crime": ["crime", "mystery", "investigation"],
            "Health": ["health", "wellness", "fitness", "mental health"],
        }

        for show_item in shows:
            show = show_item.get("show", {})
            name = show.get("name", "").lower()
            description = show.get("description", "").lower()
            combined = f"{name} {description}"

            for category, keywords in category_keywords.items():
                if any(keyword in combined for keyword in keywords):
                    categories[category] += 1
                    break

        sorted_categories = sorted(categories.items(), key=lambda x: x[1], reverse=True)
        return [cat for cat, _ in sorted_categories[:3]]

    def _analyze_mood(self, genre_counts: Dict[str, int]) -> Dict[str, float]:
        """
        Analyze mood profile based on genre preferences.
        """
        mood_mappings = {
            "energetic": ["Electronic", "Hip Hop", "Rock", "Metal", "Punk"],
            "calm": ["Classical", "Jazz", "Folk", "Ambient"],
            "melancholic": ["Blues", "Soul", "Indie", "Alternative"],
            "upbeat": ["Pop", "Latin", "Reggae", "Funk"],
        }

        mood_scores = defaultdict(float)
        total = sum(genre_counts.values())

        for mood, genres in mood_mappings.items():
            for genre in genres:
                if genre in genre_counts:
                    mood_scores[mood] += genre_counts[genre] / total if total > 0 else 0

        # Normalize
        max_score = max(mood_scores.values()) if mood_scores else 1
        return {mood: round(score / max_score, 2) for mood, score in mood_scores.items()}
