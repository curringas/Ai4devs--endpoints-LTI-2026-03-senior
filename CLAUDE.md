# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Documentation

| Document | Description |
|----------|-------------|
| [docs/prd.md](docs/prd.md) | Product requirements, user roles, features and API status |
| [docs/architecture.md](docs/architecture.md) | Clean Architecture layers, request flow, design decisions |
| [docs/data-model.md](docs/data-model.md) | ER diagram (Mermaid), entity descriptions, migration history |
| [docs/folder-structure.md](docs/folder-structure.md) | Annotated full directory tree |
| [docs/testing.md](docs/testing.md) | Test setup, file locations, examples and coverage recommendations |

## Project Overview

LTI (Talent Tracking System) is a full-stack ATS (Applicant Tracking System). Backend: Express + TypeScript + Prisma. Frontend: React + Bootstrap. Database: PostgreSQL via Docker.

## Development Setup

```sh
# Start the database
docker-compose up -d

# Backend (from backend/)
npm install
npx prisma generate
npx prisma migrate dev
ts-node prisma/seed.ts     # seed sample data
npm run dev                 # dev server with hot reload on :3010
npm run build && npm start  # production

# Frontend (from frontend/)
npm install
npm start                   # dev server on :3000
```

## Commands

```sh
# Backend
cd backend
npm run dev        # ts-node-dev with hot reload
npm run build      # tsc compile to dist/
npm test           # jest (ts-jest, testEnvironment: node)
npm run prisma:generate  # regenerate Prisma client after schema changes

# Frontend
cd frontend
npm start          # CRA dev server
npm run build      # production build
```

### Running a single backend test
```sh
cd backend && npx jest path/to/test.ts --testNamePattern "test name"
```

## Architecture

### Backend — Clean Architecture / DDD

```
backend/src/
  domain/models/        # Domain entities with Active Record pattern (save(), findOne())
  application/services/ # Use cases: candidateService.ts orchestrates domain models
  application/validator.ts  # Input validation logic
  presentation/controllers/ # HTTP handlers, thin wrappers over services
  routes/               # Express router definitions
  index.ts              # App bootstrap: Express, Prisma middleware, CORS, routes
```

**Key pattern:** Domain models (e.g., `Candidate`, `Education`, `Resume`) own their own persistence via `save()` / `findOne()` methods that call Prisma directly. The service layer (`application/services/candidateService.ts`) orchestrates multiple model saves in sequence.

The `PrismaClient` instance is created once in `index.ts` and attached to `req.prisma` via middleware — controllers and services have access to it through the request object.

### Frontend

```
frontend/src/
  components/   # React components: AddCandidateForm, FileUploader, RecruiterDashboard
  services/     # candidateService.js: API calls to backend
```

Uses React Bootstrap for UI, React Router v6, react-datepicker. Mix of `.js` and `.tsx` files — new components can use either.

### Database Schema

Core entities and their relationships:
- **Candidate** → has many Education, WorkExperience, Resume, Application
- **Position** → belongs to Company, has InterviewFlow, has many Applications
- **Application** → links Candidate + Position, tracks currentInterviewStep, has many Interviews
- **InterviewFlow** → has ordered InterviewSteps (each with an InterviewType)
- **Interview** → links Application + InterviewStep + Employee (interviewer)

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/candidates` | Create candidate with educations, workExperiences, cv |
| GET | `/candidates/:id` | Get candidate by ID |
| POST | `/upload` | Upload CV file (PDF/DOCX only, multipart/form-data) |

Full OpenAPI spec: `backend/api-spec.yaml`

## Environment

The `.env` file at the project root sets DB credentials used by both `docker-compose.yml` and Prisma (`DATABASE_URL`). The backend reads it via `dotenv`. The `backend/prisma/schema.prisma` datasource URL must match `.env`.
