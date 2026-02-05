from typing import Dict, Any, List
import httpx
from collections import defaultdict

class YouTubeService:
    """
    Service for fetching and analyzing YouTube data.
    """

    BASE_URL = "https://www.googleapis.com/youtube/v3"

    def __init__(self, access_token: str):
        self.access_token = access_token

    async def fetch_data(self) -> Dict[str, Any]:
        """
        Fetch user's YouTube data including watch history and subscriptions.
        """
        data = {
            "subscriptions": [],
            "liked_videos": [],
            "playlists": [],
        }

        async with httpx.AsyncClient() as client:
            headers = {"Authorization": f"Bearer {self.access_token}"}

            # Fetch subscriptions
            try:
                response = await client.get(
                    f"{self.BASE_URL}/subscriptions",
                    headers=headers,
                    params={
                        "part": "snippet",
                        "mine": "true",
                        "maxResults": 50,
                    },
                )
                if response.status_code == 200:
                    data["subscriptions"] = response.json().get("items", [])
            except Exception as e:
                print(f"Error fetching subscriptions: {e}")

            # Fetch liked videos
            try:
                response = await client.get(
                    f"{self.BASE_URL}/videos",
                    headers=headers,
                    params={
                        "part": "snippet",
                        "myRating": "like",
                        "maxResults": 50,
                    },
                )
                if response.status_code == 200:
                    data["liked_videos"] = response.json().get("items", [])
            except Exception as e:
                print(f"Error fetching liked videos: {e}")

        return data

    def analyze(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Analyze YouTube data to extract interests and patterns.
        """
        insights = {
            "top_categories": [],
            "learning_interests": [],
            "entertainment_ratio": 0,
            "content_diversity": 0,
        }

        category_counts = defaultdict(int)
        learning_keywords = ["tutorial", "learn", "how to", "course", "guide", "education"]
        learning_count = 0
        total_count = 0

        # Analyze subscriptions
        for sub in data.get("subscriptions", []):
            snippet = sub.get("snippet", {})
            title = snippet.get("title", "").lower()
            description = snippet.get("description", "").lower()

            total_count += 1

            # Check for learning content
            if any(keyword in title or keyword in description for keyword in learning_keywords):
                learning_count += 1

            # Categorize
            category = self._categorize_channel(title, description)
            category_counts[category] += 1

        # Analyze liked videos
        for video in data.get("liked_videos", []):
            snippet = video.get("snippet", {})
            title = snippet.get("title", "").lower()

            total_count += 1

            if any(keyword in title for keyword in learning_keywords):
                learning_count += 1

            category = self._categorize_video(title, snippet.get("categoryId", ""))
            category_counts[category] += 1

        # Calculate metrics
        if total_count > 0:
            insights["entertainment_ratio"] = round((1 - learning_count / total_count) * 100, 1)

        # Sort categories
        sorted_categories = sorted(category_counts.items(), key=lambda x: x[1], reverse=True)
        insights["top_categories"] = [
            {"name": cat, "percentage": round((count / total_count) * 100, 1) if total_count > 0 else 0}
            for cat, count in sorted_categories[:5]
        ]

        # Extract learning interests
        insights["learning_interests"] = [
            cat["name"] for cat in insights["top_categories"][:3]
        ]

        # Calculate content diversity
        insights["content_diversity"] = min(len(category_counts) / 10, 1.0)

        return insights

    def _categorize_channel(self, title: str, description: str) -> str:
        """
        Categorize a YouTube channel based on title and description.
        """
        categories = {
            "Technology": ["tech", "programming", "coding", "software", "developer", "ai", "machine learning"],
            "Business": ["business", "entrepreneur", "startup", "finance", "investing", "marketing"],
            "Design": ["design", "ui", "ux", "creative", "art", "illustration"],
            "Education": ["education", "learn", "course", "tutorial", "university", "school"],
            "Science": ["science", "physics", "chemistry", "biology", "research"],
            "Entertainment": ["gaming", "vlog", "comedy", "entertainment", "music"],
            "Lifestyle": ["fitness", "health", "cooking", "travel", "lifestyle"],
        }

        combined = f"{title} {description}"
        for category, keywords in categories.items():
            if any(keyword in combined for keyword in keywords):
                return category

        return "Other"

    def _categorize_video(self, title: str, category_id: str) -> str:
        """
        Categorize a YouTube video.
        """
        # YouTube category IDs mapping
        category_map = {
            "1": "Entertainment",
            "2": "Entertainment",
            "10": "Music",
            "15": "Entertainment",
            "17": "Entertainment",
            "19": "Lifestyle",
            "20": "Entertainment",
            "22": "Entertainment",
            "23": "Entertainment",
            "24": "Entertainment",
            "25": "News",
            "26": "Lifestyle",
            "27": "Education",
            "28": "Science",
            "29": "Entertainment",
        }

        return category_map.get(category_id, self._categorize_channel(title, ""))
