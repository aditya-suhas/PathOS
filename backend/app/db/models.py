from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
import uuid
import enum

from app.db.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class UserRole(str, enum.Enum):
    USER = "user"
    MENTOR = "mentor"
    ADMIN = "admin"

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=True)  # Nullable for OAuth users
    name = Column(String, nullable=False)
    avatar_url = Column(String, nullable=True)
    role = Column(String, default=UserRole.USER)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    oauth_accounts = relationship("OAuthAccount", back_populates="user", cascade="all, delete-orphan")
    assessment_results = relationship("AssessmentResult", back_populates="user", cascade="all, delete-orphan")
    behavioral_data = relationship("BehavioralData", back_populates="user", cascade="all, delete-orphan")
    career_recommendations = relationship("CareerRecommendation", back_populates="user", cascade="all, delete-orphan")
    roadmap = relationship("UserRoadmap", back_populates="user", uselist=False, cascade="all, delete-orphan")
    mentor_relationships = relationship("MentorRelationship", back_populates="mentee", foreign_keys="MentorRelationship.mentee_id")

class OAuthAccount(Base):
    __tablename__ = "oauth_accounts"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    provider = Column(String, nullable=False)  # google, spotify, etc.
    provider_account_id = Column(String, nullable=False)
    access_token = Column(Text, nullable=True)
    refresh_token = Column(Text, nullable=True)
    expires_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="oauth_accounts")

class AssessmentResult(Base):
    __tablename__ = "assessment_results"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    assessment_type = Column(String, nullable=False)  # story_quiz, microtask, etc.
    raw_data = Column(JSON, nullable=False)  # Store all responses
    processed_traits = Column(JSON, nullable=True)  # Calculated traits
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="assessment_results")

class BehavioralData(Base):
    __tablename__ = "behavioral_data"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    source = Column(String, nullable=False)  # youtube, spotify, assessment, etc.
    data_type = Column(String, nullable=False)  # watch_history, listening_history, etc.
    raw_data = Column(JSON, nullable=False)
    processed_insights = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="behavioral_data")

class CareerProfile(Base):
    __tablename__ = "career_profiles"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String, nullable=False)
    required_traits = Column(JSON, nullable=False)  # List of traits with weights
    required_skills = Column(JSON, nullable=False)
    salary_range = Column(JSON, nullable=True)  # {min, max, currency}
    growth_outlook = Column(String, nullable=True)
    related_careers = Column(JSON, nullable=True)  # List of related career IDs
    resources = Column(JSON, nullable=True)  # Learning resources
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class CareerRecommendation(Base):
    __tablename__ = "career_recommendations"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    career_id = Column(String, ForeignKey("career_profiles.id"), nullable=False)
    match_score = Column(Float, nullable=False)
    reasoning = Column(JSON, nullable=True)  # Explanation of match
    confidence = Column(Float, nullable=True)
    rank = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="career_recommendations")
    career = relationship("CareerProfile")

class UserRoadmap(Base):
    __tablename__ = "user_roadmaps"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    target_career_id = Column(String, ForeignKey("career_profiles.id"), nullable=False)
    milestones = Column(JSON, nullable=False)  # List of milestone objects
    current_phase = Column(Integer, default=1)
    progress_percentage = Column(Float, default=0.0)
    estimated_completion = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="roadmap")
    target_career = relationship("CareerProfile")

class MilestoneProgress(Base):
    __tablename__ = "milestone_progress"

    id = Column(String, primary_key=True, default=generate_uuid)
    roadmap_id = Column(String, ForeignKey("user_roadmaps.id"), nullable=False)
    milestone_id = Column(String, nullable=False)
    status = Column(String, default="pending")  # pending, in_progress, completed
    started_at = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)

class MentorProfile(Base):
    __tablename__ = "mentor_profiles"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    company = Column(String, nullable=False)
    bio = Column(Text, nullable=False)
    years_experience = Column(Integer, nullable=False)
    expertise = Column(JSON, nullable=False)  # List of expertise areas
    availability = Column(JSON, nullable=True)  # Available time slots
    response_time = Column(String, nullable=True)
    rating = Column(Float, default=0.0)
    review_count = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")

class MentorRelationship(Base):
    __tablename__ = "mentor_relationships"

    id = Column(String, primary_key=True, default=generate_uuid)
    mentor_id = Column(String, ForeignKey("mentor_profiles.id"), nullable=False)
    mentee_id = Column(String, ForeignKey("users.id"), nullable=False)
    status = Column(String, default="pending")  # pending, active, completed, declined
    match_score = Column(Float, nullable=True)
    started_at = Column(DateTime(timezone=True), nullable=True)
    ended_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    mentor = relationship("MentorProfile")
    mentee = relationship("User", back_populates="mentor_relationships")

class SimulationEngagement(Base):
    __tablename__ = "simulation_engagements"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    simulation_id = Column(String, nullable=False)
    provider = Column(String, nullable=False)  # forage, coursera, internal
    status = Column(String, default="started")  # started, in_progress, completed, dropped
    time_spent = Column(Integer, default=0)  # in seconds
    completion_percentage = Column(Float, default=0.0)
    behavioral_signals = Column(JSON, nullable=True)  # Engagement patterns
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

class KnowledgeGraph(Base):
    __tablename__ = "knowledge_graphs"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    nodes = Column(JSON, nullable=False)  # Interest/skill nodes
    edges = Column(JSON, nullable=False)  # Relationships between nodes
    last_updated = Column(DateTime(timezone=True), server_default=func.now())
    version = Column(Integer, default=1)
