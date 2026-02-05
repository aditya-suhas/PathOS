from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.api import auth, users, assessment, brain, careers, roadmap, mentors, integrations
from app.core.config import settings
from app.db.database import engine, Base

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Shutdown
    await engine.dispose()

app = FastAPI(
    title="PathOS API",
    description="Career guidance platform backend - The Brain",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(assessment.router, prefix="/assessment", tags=["Assessment"])
app.include_router(brain.router, prefix="/brain", tags=["The Brain"])
app.include_router(careers.router, prefix="/careers", tags=["Careers"])
app.include_router(roadmap.router, prefix="/roadmap", tags=["Roadmap"])
app.include_router(mentors.router, prefix="/mentors", tags=["Mentors"])
app.include_router(integrations.router, prefix="/integrations", tags=["Integrations"])

@app.get("/")
async def root():
    return {"message": "PathOS API - The Brain is running", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
