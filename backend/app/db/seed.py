"""
Seed data for PathOS database.
Run with: python -m app.db.seed
"""

import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.database import AsyncSessionLocal
from app.db.models import CareerProfile

CAREERS = [
    {
        "title": "Product Designer",
        "description": "Design user experiences that delight and solve problems. Product Designers work at the intersection of user needs, business goals, and technical feasibility.",
        "category": "Design",
        "required_traits": [
            {"trait": "creative", "weight": 1.0},
            {"trait": "empathetic", "weight": 0.9},
            {"trait": "problem_solver", "weight": 0.8},
            {"trait": "communicative", "weight": 0.7},
        ],
        "required_skills": ["UI Design", "UX Research", "Prototyping", "Design Systems", "Figma"],
        "salary_range": {"min": 80000, "max": 180000, "currency": "USD"},
        "growth_outlook": "Strong - 13% growth expected over next decade",
        "resources": [
            {"title": "Google UX Design Certificate", "url": "https://coursera.org/google-ux"},
            {"title": "Refactoring UI", "url": "https://refactoringui.com"},
        ],
    },
    {
        "title": "Data Scientist",
        "description": "Extract insights from data to drive business decisions. Data Scientists combine statistics, programming, and domain expertise to solve complex problems.",
        "category": "Data & Analytics",
        "required_traits": [
            {"trait": "analytical", "weight": 1.0},
            {"trait": "detail_oriented", "weight": 0.9},
            {"trait": "problem_solver", "weight": 0.8},
            {"trait": "systematic", "weight": 0.7},
        ],
        "required_skills": ["Python", "Machine Learning", "Statistics", "SQL", "Data Visualization"],
        "salary_range": {"min": 100000, "max": 200000, "currency": "USD"},
        "growth_outlook": "Very Strong - 35% growth expected over next decade",
        "resources": [
            {"title": "Coursera Data Science Specialization", "url": "https://coursera.org/data-science"},
        ],
    },
    {
        "title": "Software Engineer",
        "description": "Build and maintain software systems and applications. Software Engineers write code that powers products used by millions.",
        "category": "Engineering",
        "required_traits": [
            {"trait": "analytical", "weight": 1.0},
            {"trait": "problem_solver", "weight": 0.9},
            {"trait": "detail_oriented", "weight": 0.8},
            {"trait": "systematic", "weight": 0.8},
        ],
        "required_skills": ["Programming", "Data Structures", "System Design", "Git", "Testing"],
        "salary_range": {"min": 90000, "max": 250000, "currency": "USD"},
        "growth_outlook": "Strong - 22% growth expected over next decade",
        "resources": [
            {"title": "The Odin Project", "url": "https://theodinproject.com"},
            {"title": "CS50", "url": "https://cs50.harvard.edu"},
        ],
    },
    {
        "title": "Product Manager",
        "description": "Lead product strategy and coordinate cross-functional teams. Product Managers define what to build and why, working with engineering, design, and business teams.",
        "category": "Product",
        "required_traits": [
            {"trait": "leadership", "weight": 1.0},
            {"trait": "communicative", "weight": 0.9},
            {"trait": "visionary", "weight": 0.8},
            {"trait": "analytical", "weight": 0.7},
        ],
        "required_skills": ["Product Strategy", "User Research", "Roadmapping", "Data Analysis", "Communication"],
        "salary_range": {"min": 100000, "max": 220000, "currency": "USD"},
        "growth_outlook": "Strong - 10% growth expected over next decade",
        "resources": [
            {"title": "Product School", "url": "https://productschool.com"},
        ],
    },
    {
        "title": "UX Researcher",
        "description": "Understand user needs through research and testing. UX Researchers conduct studies to inform product decisions and validate designs.",
        "category": "Design",
        "required_traits": [
            {"trait": "empathetic", "weight": 1.0},
            {"trait": "analytical", "weight": 0.9},
            {"trait": "communicative", "weight": 0.8},
            {"trait": "detail_oriented", "weight": 0.7},
        ],
        "required_skills": ["User Interviews", "Usability Testing", "Survey Design", "Data Analysis", "Presentation"],
        "salary_range": {"min": 80000, "max": 160000, "currency": "USD"},
        "growth_outlook": "Strong - 15% growth expected over next decade",
        "resources": [
            {"title": "Just Enough Research", "url": "https://abookapart.com"},
        ],
    },
    {
        "title": "Marketing Strategist",
        "description": "Develop and execute marketing campaigns that resonate. Marketing Strategists combine creativity with data to reach and engage target audiences.",
        "category": "Marketing",
        "required_traits": [
            {"trait": "creative", "weight": 1.0},
            {"trait": "communicative", "weight": 0.9},
            {"trait": "visionary", "weight": 0.8},
            {"trait": "analytical", "weight": 0.7},
        ],
        "required_skills": ["Content Strategy", "SEO", "Analytics", "Brand Management", "Social Media"],
        "salary_range": {"min": 70000, "max": 150000, "currency": "USD"},
        "growth_outlook": "Moderate - 10% growth expected over next decade",
        "resources": [
            {"title": "HubSpot Marketing Certification", "url": "https://academy.hubspot.com"},
        ],
    },
    {
        "title": "Entrepreneur",
        "description": "Build and grow your own ventures from the ground up. Entrepreneurs identify opportunities and create value through new products or services.",
        "category": "Business",
        "required_traits": [
            {"trait": "risk_taker", "weight": 1.0},
            {"trait": "visionary", "weight": 0.9},
            {"trait": "leadership", "weight": 0.8},
            {"trait": "adaptable", "weight": 0.8},
        ],
        "required_skills": ["Business Strategy", "Fundraising", "Leadership", "Sales", "Networking"],
        "salary_range": {"min": 0, "max": 1000000, "currency": "USD"},
        "growth_outlook": "Variable - depends on venture success",
        "resources": [
            {"title": "Y Combinator Startup School", "url": "https://startupschool.org"},
        ],
    },
    {
        "title": "Management Consultant",
        "description": "Advise organizations on strategy and operations. Management Consultants solve complex business problems for clients across industries.",
        "category": "Consulting",
        "required_traits": [
            {"trait": "analytical", "weight": 1.0},
            {"trait": "communicative", "weight": 0.9},
            {"trait": "problem_solver", "weight": 0.8},
            {"trait": "leadership", "weight": 0.7},
        ],
        "required_skills": ["Problem Solving", "Data Analysis", "Presentation", "Client Management", "Research"],
        "salary_range": {"min": 90000, "max": 200000, "currency": "USD"},
        "growth_outlook": "Moderate - 11% growth expected over next decade",
        "resources": [
            {"title": "Case Interview Prep", "url": "https://caseinterview.com"},
        ],
    },
]

async def seed_careers(db: AsyncSession):
    """Seed career profiles into the database."""
    for career_data in CAREERS:
        career = CareerProfile(**career_data)
        db.add(career)

    await db.commit()
    print(f"Seeded {len(CAREERS)} career profiles")

async def main():
    async with AsyncSessionLocal() as session:
        await seed_careers(session)

if __name__ == "__main__":
    asyncio.run(main())
