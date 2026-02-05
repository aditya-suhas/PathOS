from typing import Dict, Any, List, Optional
from datetime import datetime, timedelta
import uuid

class RoadmapGenerator:
    """
    Generates personalized learning roadmaps for career paths.
    """

    MILESTONE_TEMPLATES = {
        "Product Designer": [
            {
                "phase": 1,
                "milestones": [
                    {
                        "title": "Design Fundamentals",
                        "description": "Learn core principles of visual design, typography, and color theory.",
                        "type": "course",
                        "duration_weeks": 4,
                        "resources": [
                            {"title": "Google UX Design Certificate", "type": "Course", "url": "https://coursera.org/google-ux"},
                            {"title": "Refactoring UI", "type": "Book", "url": "https://refactoringui.com"},
                        ],
                    },
                    {
                        "title": "Figma Mastery",
                        "description": "Become proficient in Figma for UI design, prototyping, and design systems.",
                        "type": "course",
                        "duration_weeks": 3,
                        "resources": [
                            {"title": "Figma Academy", "type": "Course", "url": "https://figma.com/learn"},
                        ],
                    },
                    {
                        "title": "UX Research Methods",
                        "description": "Learn user research techniques including interviews, surveys, and usability testing.",
                        "type": "course",
                        "duration_weeks": 4,
                        "resources": [
                            {"title": "UX Research & Strategy", "type": "Course", "url": "https://interaction-design.org"},
                        ],
                    },
                ],
            },
            {
                "phase": 2,
                "milestones": [
                    {
                        "title": "Portfolio Project 1",
                        "description": "Complete a full case study for a mobile app redesign.",
                        "type": "project",
                        "duration_weeks": 3,
                        "resources": [
                            {"title": "Case Study Template", "type": "Template", "url": "#"},
                        ],
                    },
                    {
                        "title": "Interaction Design",
                        "description": "Master micro-interactions, animations, and motion design principles.",
                        "type": "course",
                        "duration_weeks": 4,
                        "resources": [
                            {"title": "Motion Design Masterclass", "type": "Course", "url": "#"},
                        ],
                    },
                    {
                        "title": "Design Systems",
                        "description": "Learn to create and maintain scalable design systems.",
                        "type": "course",
                        "duration_weeks": 3,
                        "resources": [
                            {"title": "Building Design Systems", "type": "Course", "url": "#"},
                        ],
                    },
                ],
            },
            {
                "phase": 3,
                "milestones": [
                    {
                        "title": "Portfolio Project 2",
                        "description": "Create a comprehensive design system for a SaaS product.",
                        "type": "project",
                        "duration_weeks": 4,
                        "resources": [],
                    },
                    {
                        "title": "Freelance Experience",
                        "description": "Complete 3 paid freelance projects to build real-world experience.",
                        "type": "project",
                        "duration_weeks": 8,
                        "resources": [
                            {"title": "Toptal", "type": "Platform", "url": "https://toptal.com"},
                            {"title": "Dribbble Jobs", "type": "Platform", "url": "https://dribbble.com/jobs"},
                        ],
                    },
                ],
            },
            {
                "phase": 4,
                "milestones": [
                    {
                        "title": "Industry Networking",
                        "description": "Attend 5 design events and connect with 20+ designers.",
                        "type": "networking",
                        "duration_weeks": 4,
                        "resources": [
                            {"title": "Config by Figma", "type": "Event", "url": "https://config.figma.com"},
                        ],
                    },
                    {
                        "title": "Job Applications",
                        "description": "Apply to 20+ Product Designer positions at target companies.",
                        "type": "project",
                        "duration_weeks": 4,
                        "resources": [],
                    },
                ],
            },
        ],
        "Software Engineer": [
            {
                "phase": 1,
                "milestones": [
                    {
                        "title": "Programming Fundamentals",
                        "description": "Master a programming language (Python or JavaScript) and core CS concepts.",
                        "type": "course",
                        "duration_weeks": 6,
                        "resources": [
                            {"title": "CS50", "type": "Course", "url": "https://cs50.harvard.edu"},
                        ],
                    },
                    {
                        "title": "Data Structures & Algorithms",
                        "description": "Learn essential data structures and algorithms for technical interviews.",
                        "type": "course",
                        "duration_weeks": 6,
                        "resources": [
                            {"title": "LeetCode", "type": "Platform", "url": "https://leetcode.com"},
                        ],
                    },
                ],
            },
            {
                "phase": 2,
                "milestones": [
                    {
                        "title": "Web Development",
                        "description": "Build full-stack applications with modern frameworks.",
                        "type": "course",
                        "duration_weeks": 8,
                        "resources": [
                            {"title": "The Odin Project", "type": "Course", "url": "https://theodinproject.com"},
                        ],
                    },
                    {
                        "title": "Portfolio Projects",
                        "description": "Build 3 substantial projects showcasing different skills.",
                        "type": "project",
                        "duration_weeks": 6,
                        "resources": [],
                    },
                ],
            },
            {
                "phase": 3,
                "milestones": [
                    {
                        "title": "System Design",
                        "description": "Learn to design scalable distributed systems.",
                        "type": "course",
                        "duration_weeks": 4,
                        "resources": [
                            {"title": "System Design Primer", "type": "Resource", "url": "https://github.com/donnemartin/system-design-primer"},
                        ],
                    },
                    {
                        "title": "Open Source Contribution",
                        "description": "Contribute to 3 open source projects.",
                        "type": "project",
                        "duration_weeks": 6,
                        "resources": [
                            {"title": "Good First Issues", "type": "Platform", "url": "https://goodfirstissue.dev"},
                        ],
                    },
                ],
            },
            {
                "phase": 4,
                "milestones": [
                    {
                        "title": "Interview Preparation",
                        "description": "Practice coding interviews and behavioral questions.",
                        "type": "course",
                        "duration_weeks": 4,
                        "resources": [
                            {"title": "Pramp", "type": "Platform", "url": "https://pramp.com"},
                        ],
                    },
                    {
                        "title": "Job Search",
                        "description": "Apply to positions and complete interview processes.",
                        "type": "project",
                        "duration_weeks": 6,
                        "resources": [],
                    },
                ],
            },
        ],
    }

    def generate(
        self,
        career: Dict[str, Any],
        preferences: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Generate a personalized roadmap for the given career.
        """
        career_title = career.get("title", "")
        templates = self.MILESTONE_TEMPLATES.get(career_title, [])

        if not templates:
            # Generate generic roadmap
            templates = self._generate_generic_roadmap(career)

        milestones = []
        current_date = datetime.now()

        for phase_data in templates:
            phase = phase_data["phase"]
            for milestone_template in phase_data["milestones"]:
                milestone = {
                    "id": str(uuid.uuid4()),
                    "title": milestone_template["title"],
                    "description": milestone_template["description"],
                    "phase": phase,
                    "type": milestone_template["type"],
                    "resources": milestone_template.get("resources", []),
                    "target_date": (
                        current_date + timedelta(weeks=milestone_template.get("duration_weeks", 4))
                    ).isoformat(),
                }
                milestones.append(milestone)
                current_date += timedelta(weeks=milestone_template.get("duration_weeks", 4))

        # Adjust based on preferences
        if preferences:
            milestones = self._apply_preferences(milestones, preferences)

        # Calculate estimated completion
        estimated_completion = current_date

        return {
            "milestones": milestones,
            "estimated_completion": estimated_completion,
            "total_phases": len(templates),
        }

    def _generate_generic_roadmap(self, career: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Generate a generic roadmap when no template exists.
        """
        required_skills = career.get("required_skills", [])

        phases = []

        # Phase 1: Foundation
        phase1_milestones = []
        for i, skill in enumerate(required_skills[:3]):
            phase1_milestones.append({
                "title": f"Learn {skill}",
                "description": f"Build foundational knowledge in {skill}.",
                "type": "course",
                "duration_weeks": 4,
                "resources": [],
            })

        if phase1_milestones:
            phases.append({"phase": 1, "milestones": phase1_milestones})

        # Phase 2: Application
        phases.append({
            "phase": 2,
            "milestones": [
                {
                    "title": "Build Portfolio Project",
                    "description": "Apply your skills to build a substantial project.",
                    "type": "project",
                    "duration_weeks": 6,
                    "resources": [],
                },
            ],
        })

        # Phase 3: Experience
        phases.append({
            "phase": 3,
            "milestones": [
                {
                    "title": "Gain Real-World Experience",
                    "description": "Work on freelance projects or internships.",
                    "type": "project",
                    "duration_weeks": 8,
                    "resources": [],
                },
            ],
        })

        # Phase 4: Launch
        phases.append({
            "phase": 4,
            "milestones": [
                {
                    "title": "Job Search",
                    "description": "Apply to positions and network in the industry.",
                    "type": "project",
                    "duration_weeks": 4,
                    "resources": [],
                },
            ],
        })

        return phases

    def _apply_preferences(
        self,
        milestones: List[Dict[str, Any]],
        preferences: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """
        Adjust roadmap based on user preferences.
        """
        # Adjust timeline based on pace preference
        pace = preferences.get("pace", "moderate")  # fast, moderate, slow

        pace_multipliers = {
            "fast": 0.7,
            "moderate": 1.0,
            "slow": 1.3,
        }

        multiplier = pace_multipliers.get(pace, 1.0)

        current_date = datetime.now()
        for milestone in milestones:
            # Recalculate dates
            target_date = datetime.fromisoformat(milestone["target_date"].replace("Z", ""))
            original_duration = (target_date - current_date).days
            new_duration = int(original_duration * multiplier)
            milestone["target_date"] = (current_date + timedelta(days=new_duration)).isoformat()
            current_date = current_date + timedelta(days=new_duration)

        return milestones
