from typing import List, Dict, Any, Tuple
import random

class MentorMatcher:
    """
    Matches mentees with appropriate mentors based on career goals and preferences.
    """

    def match(
        self,
        user_id: str,
        mentors: List[Tuple[Dict[str, Any], str]]  # (mentor_profile, user_name)
    ) -> List[Dict[str, Any]]:
        """
        Match user with mentors and return ranked recommendations.
        """
        matches = []

        for mentor_data, mentor_name in mentors:
            match_score = self._calculate_match_score(user_id, mentor_data)
            match_reasons = self._generate_match_reasons(mentor_data)

            matches.append({
                "id": mentor_data.get("id", ""),
                "name": mentor_name,
                "title": mentor_data.get("title", ""),
                "company": mentor_data.get("company", ""),
                "bio": mentor_data.get("bio", ""),
                "years_experience": mentor_data.get("years_experience", 0),
                "expertise": mentor_data.get("expertise", []),
                "availability": mentor_data.get("availability"),
                "response_time": mentor_data.get("response_time"),
                "rating": mentor_data.get("rating", 0),
                "review_count": mentor_data.get("review_count", 0),
                "match_score": match_score,
                "match_reasons": match_reasons,
            })

        # Sort by match score
        matches.sort(key=lambda x: x["match_score"], reverse=True)
        return matches

    def _calculate_match_score(self, user_id: str, mentor: Dict[str, Any]) -> float:
        """
        Calculate how well a mentor matches the user's needs.
        """
        base_score = 70

        # Boost for experience
        years = mentor.get("years_experience", 0)
        if years >= 10:
            base_score += 10
        elif years >= 5:
            base_score += 5

        # Boost for rating
        rating = mentor.get("rating", 0)
        if rating >= 4.8:
            base_score += 10
        elif rating >= 4.5:
            base_score += 5

        # Boost for expertise breadth
        expertise_count = len(mentor.get("expertise", []))
        base_score += min(expertise_count * 2, 10)

        # Add some randomness for variety
        base_score += random.randint(-5, 5)

        return min(max(base_score, 50), 99)

    def _generate_match_reasons(self, mentor: Dict[str, Any]) -> List[str]:
        """
        Generate human-readable reasons for the match.
        """
        reasons = []

        years = mentor.get("years_experience", 0)
        if years >= 10:
            reasons.append(f"{years}+ years of industry experience")
        elif years >= 5:
            reasons.append(f"{years} years of practical experience")

        expertise = mentor.get("expertise", [])
        if expertise:
            reasons.append(f"Expertise in {', '.join(expertise[:2])}")

        rating = mentor.get("rating", 0)
        if rating >= 4.5:
            reasons.append(f"Highly rated ({rating}/5.0)")

        company = mentor.get("company", "")
        if company:
            reasons.append(f"Experience at {company}")

        response_time = mentor.get("response_time", "")
        if response_time and "24" in response_time:
            reasons.append("Quick responder")

        return reasons[:3]  # Return top 3 reasons
