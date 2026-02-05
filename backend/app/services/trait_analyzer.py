from typing import List, Dict, Any
from collections import defaultdict

class TraitAnalyzer:
    """
    Analyzes assessment responses to extract personality traits.
    """

    TRAIT_DESCRIPTIONS = {
        "creative": "You have a natural ability to think outside the box and generate innovative ideas.",
        "analytical": "You excel at breaking down complex problems and finding logical solutions.",
        "leadership": "You naturally take charge and inspire others to achieve shared goals.",
        "empathetic": "You deeply understand others' emotions and perspectives.",
        "visionary": "You can see the big picture and imagine future possibilities.",
        "detail_oriented": "You notice the small things that others miss.",
        "communicative": "You express ideas clearly and listen actively.",
        "problem_solver": "You enjoy tackling challenges and finding solutions.",
        "collaborative": "You work well with others and value teamwork.",
        "independent": "You thrive when working autonomously on your own terms.",
        "risk_taker": "You're comfortable with uncertainty and willing to take calculated risks.",
        "systematic": "You approach problems methodically and value structure.",
        "intuitive": "You trust your instincts and make decisions based on gut feeling.",
        "perfectionist": "You have high standards and strive for excellence.",
        "adaptable": "You adjust easily to new situations and embrace change.",
    }

    CAREER_DATABASE = [
        {
            "title": "Product Designer",
            "traits": ["creative", "empathetic", "problem_solver", "communicative"],
            "description": "Design user experiences that delight and solve problems.",
        },
        {
            "title": "Data Scientist",
            "traits": ["analytical", "detail_oriented", "problem_solver", "systematic"],
            "description": "Extract insights from data to drive business decisions.",
        },
        {
            "title": "Product Manager",
            "traits": ["leadership", "communicative", "visionary", "analytical"],
            "description": "Lead product strategy and coordinate cross-functional teams.",
        },
        {
            "title": "UX Researcher",
            "traits": ["empathetic", "analytical", "communicative", "detail_oriented"],
            "description": "Understand user needs through research and testing.",
        },
        {
            "title": "Software Engineer",
            "traits": ["analytical", "problem_solver", "detail_oriented", "systematic"],
            "description": "Build and maintain software systems and applications.",
        },
        {
            "title": "Marketing Strategist",
            "traits": ["creative", "communicative", "visionary", "analytical"],
            "description": "Develop and execute marketing campaigns that resonate.",
        },
        {
            "title": "Entrepreneur",
            "traits": ["risk_taker", "visionary", "leadership", "adaptable"],
            "description": "Build and grow your own ventures from the ground up.",
        },
        {
            "title": "Management Consultant",
            "traits": ["analytical", "communicative", "problem_solver", "leadership"],
            "description": "Advise organizations on strategy and operations.",
        },
    ]

    def analyze(
        self,
        story_responses: List[Dict[str, Any]],
        microtask_results: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Analyze all assessment data to extract traits and match careers.
        """
        trait_counts = defaultdict(float)

        # Analyze story responses
        story_traits = self._analyze_story_responses(story_responses)
        for trait, weight in story_traits.items():
            trait_counts[trait] += weight

        # Analyze microtask results
        microtask_traits = self._analyze_microtasks(microtask_results)
        for task_type, traits in microtask_traits.items():
            for trait, weight in traits.items():
                trait_counts[trait] += weight

        # Normalize to percentages
        max_count = max(trait_counts.values()) if trait_counts else 1
        trait_scores = {
            trait: round((count / max_count) * 100)
            for trait, count in trait_counts.items()
        }

        # Get top traits
        sorted_traits = sorted(trait_scores.items(), key=lambda x: x[1], reverse=True)
        top_traits = [
            {
                "trait": trait.replace("_", " ").title(),
                "score": score,
                "description": self.TRAIT_DESCRIPTIONS.get(trait, f"You demonstrate strong {trait} tendencies."),
            }
            for trait, score in sorted_traits[:5]
        ]

        # Match careers
        career_matches = self._match_careers(trait_scores)

        # Analyze behavioral patterns
        behavioral_insights = self._analyze_behavioral_patterns(story_responses, microtask_results)

        return {
            "trait_scores": trait_scores,
            "top_traits": top_traits,
            "career_matches": career_matches,
            "story_traits": story_traits,
            "microtask_traits": microtask_traits,
            "behavioral_insights": behavioral_insights,
        }

    def _analyze_story_responses(self, responses: List[Dict[str, Any]]) -> Dict[str, float]:
        """
        Extract traits from story quiz responses.
        """
        trait_counts = defaultdict(float)

        for response in responses:
            traits = response.get("traits", [])
            for trait in traits:
                normalized_trait = trait.lower().replace("-", "_").replace(" ", "_")
                trait_counts[normalized_trait] += 1.0

        return dict(trait_counts)

    def _analyze_microtasks(self, results: List[Dict[str, Any]]) -> Dict[str, Dict[str, float]]:
        """
        Analyze microtask performance to infer traits.
        """
        microtask_traits = {}

        for result in results:
            task_type = result.get("type", "")
            task_result = result.get("result", {})

            if task_type == "priority-organizer":
                traits = self._analyze_priority_organizer(task_result)
            elif task_type == "logic-puzzle":
                traits = self._analyze_logic_puzzle(task_result)
            elif task_type == "pattern-spotter":
                traits = self._analyze_pattern_spotter(task_result)
            elif task_type == "headline-writer":
                traits = self._analyze_headline_writer(task_result)
            else:
                traits = {}

            microtask_traits[f"microtask_{task_type}"] = traits

        return microtask_traits

    def _analyze_priority_organizer(self, result: Dict[str, Any]) -> Dict[str, float]:
        """
        Analyze priority organizer results.
        """
        traits = {}
        signals = result.get("signals", [])
        time_spent = result.get("timeSpent", 0)

        # Quick decisions suggest decisiveness
        if time_spent < 60000:  # Less than 60 seconds
            traits["decisive"] = 1.5
        else:
            traits["thorough"] = 1.0

        # Few reorders suggest confidence
        reorder_count = sum(1 for s in signals if s.get("action") == "reorder")
        if reorder_count < 5:
            traits["confident"] = 1.0
        else:
            traits["perfectionist"] = 1.0

        traits["organized"] = 1.0
        return traits

    def _analyze_logic_puzzle(self, result: Dict[str, Any]) -> Dict[str, float]:
        """
        Analyze logic puzzle results.
        """
        traits = {}
        correct_count = result.get("correctCount", 0)
        time_spent = result.get("timeSpent", 0)

        if correct_count >= 3:
            traits["analytical"] = 2.0
            traits["logical"] = 1.5

        if correct_count == 4:
            traits["detail_oriented"] = 1.0

        # Quick solving suggests pattern recognition
        avg_time_per_question = time_spent / 4 if time_spent > 0 else 0
        if avg_time_per_question < 20000:  # Less than 20 seconds per question
            traits["intuitive"] = 1.0

        return traits

    def _analyze_pattern_spotter(self, result: Dict[str, Any]) -> Dict[str, float]:
        """
        Analyze pattern spotter results.
        """
        traits = {}
        accuracy = result.get("accuracy", 0)
        found_count = result.get("foundCount", 0)

        if accuracy >= 70:
            traits["detail_oriented"] = 2.0
            traits["focused"] = 1.5

        if found_count >= 3:
            traits["observant"] = 1.0

        if accuracy >= 90:
            traits["perfectionist"] = 1.0

        return traits

    def _analyze_headline_writer(self, result: Dict[str, Any]) -> Dict[str, float]:
        """
        Analyze headline writer results.
        """
        traits = {}
        headlines = result.get("headlines", {})
        avg_length = result.get("averageLength", 0)
        signals = result.get("signals", [])

        # Longer headlines suggest creativity and thoroughness
        if avg_length >= 40:
            traits["creative"] = 2.0
            traits["expressive"] = 1.5
        elif avg_length >= 25:
            traits["creative"] = 1.0

        # Count revisions (deletes)
        delete_count = sum(1 for s in signals if s.get("action") == "delete")
        if delete_count > 10:
            traits["perfectionist"] = 1.0
        else:
            traits["confident"] = 0.5

        traits["communicative"] = 1.0
        return traits

    def _match_careers(self, trait_scores: Dict[str, float]) -> List[Dict[str, Any]]:
        """
        Match user traits to career profiles.
        """
        matches = []

        for career in self.CAREER_DATABASE:
            required_traits = career["traits"]
            match_score = 0
            matched_traits = []

            for trait in required_traits:
                if trait in trait_scores:
                    match_score += trait_scores[trait]
                    matched_traits.append(trait.replace("_", " ").title())

            # Normalize to percentage
            max_possible = len(required_traits) * 100
            match_percentage = min(round((match_score / max_possible) * 100) + 20, 95)

            matches.append({
                "title": career["title"],
                "matchPercentage": match_percentage,
                "description": career["description"],
                "traits": matched_traits[:3],
            })

        # Sort by match percentage
        matches.sort(key=lambda x: x["matchPercentage"], reverse=True)
        return matches[:3]

    def _analyze_behavioral_patterns(
        self,
        story_responses: List[Dict[str, Any]],
        microtask_results: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """
        Extract behavioral insights from response patterns.
        """
        insights = {
            "decision_speed": "moderate",
            "revision_tendency": "low",
            "attention_to_detail": "moderate",
            "creativity_expression": "moderate",
        }

        # Analyze timing patterns from microtasks
        total_time = 0
        for result in microtask_results:
            total_time += result.get("result", {}).get("timeSpent", 0)

        if total_time < 300000:  # Less than 5 minutes total
            insights["decision_speed"] = "fast"
        elif total_time > 480000:  # More than 8 minutes
            insights["decision_speed"] = "deliberate"

        return insights
