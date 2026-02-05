# PathOS - Career Guidance Platform

PathOS is an AI-powered career guidance platform that analyzes behavioral data to recommend personalized career paths and provide actionable roadmaps.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                    │
│  - Assessment UI (visual story quiz, microtasks)        │
│  - Simulation sandbox                                    │
│  - Roadmap dashboard                                     │
│  - Mentor matching interface                             │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                  API Layer (Next.js API Routes)          │
│  - OAuth callbacks (YouTube, Spotify, Gmail, etc.)      │
│  - User session management                               │
│  - Frontend data fetching                                │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│              The Brain (Python FastAPI)                  │
│  - Behavioral analysis engine                            │
│  - Knowledge graph management                            │
│  - Career recommendation ML                              │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                    Database (PostgreSQL)                 │
│  - User profiles & OAuth tokens                         │
│  - Behavioral data & microtask results                  │
│  - Roadmap progress                                      │
│  - Mentor relationships                                  │
└─────────────────────────────────────────────────────────┘
```

## Features

### 1. Assessment Engine
- **Visual Story Quiz**: Choose Your Own Adventure style scenarios
- **Microtasks**: Priority Organizer, Logic Puzzle, Pattern Spotter, Headline Writer
- **Behavioral Analysis**: Passive capture of decision patterns

### 2. The Brain
- Knowledge graph construction from multiple data sources
- Career matching algorithm
- Re-analysis triggers based on behavior changes

### 3. Simulations
- Aggregator for external platforms (The Forage, Coursera)
- Engagement tracking
- Feedback loop to The Brain

### 4. Roadmap & Mentors
- Personalized milestone-based roadmaps
- Tinder-style mentor matching
- Progress tracking

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL 14+
- Redis (optional, for caching)

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local with your credentials
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your credentials
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

### Database Setup

```bash
# Create database
createdb pathos

# The tables will be created automatically on first run
```

## Environment Variables

### Frontend (.env.local)
```
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
BACKEND_URL=http://localhost:8000
```

### Backend (.env)
```
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/pathos
SECRET_KEY=your-secret-key
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
SPOTIFY_CLIENT_ID=your-spotify-client-id
SPOTIFY_CLIENT_SECRET=your-spotify-client-secret
```

## API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Project Structure

```
PathOS/
├── frontend/                 # Next.js application
│   ├── src/
│   │   ├── app/             # App router pages
│   │   ├── components/      # React components
│   │   │   ├── assessment/  # Quiz & microtask components
│   │   │   └── ui/          # Reusable UI components
│   │   ├── data/            # Static data (quiz content)
│   │   ├── lib/             # Utilities
│   │   └── stores/          # Zustand stores
│   └── package.json
├── backend/                  # FastAPI application
│   ├── app/
│   │   ├── api/             # API routes
│   │   ├── core/            # Config & security
│   │   ├── db/              # Database models
│   │   └── services/        # Business logic
│   │       └── integrations/ # OAuth services
│   └── requirements.txt
└── README.md
```

## Development

### Adding a New Microtask
1. Create component in `frontend/src/components/assessment/microtasks/`
2. Add to `microtaskSequence` in `frontend/src/data/storyQuiz.ts`
3. Add analysis logic in `backend/app/services/trait_analyzer.py`

### Adding a New OAuth Integration
1. Add provider config in `frontend/src/app/api/auth/[...nextauth]/route.ts`
2. Create service in `backend/app/services/integrations/`
3. Add sync endpoint in `backend/app/api/integrations.py`

## License

MIT
