# SAVRA — Async PPT Generation System

A scalable asynchronous PPT generation system built for Savra’s Full-Stack Engineering Assignment.

This project redesigns the existing synchronous PPT workflow into a queue-based architecture focused on:
- scalability
- reliability
- cost reduction
- better user experience

---

# Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Queue System | BullMQ |
| Queue/Cache Storage | Redis (Upstash) |
| Database | PostgreSQL + Prisma |
| AI Model | Gemini API |
| PPT Generation | pptxgenjs |

---

# Features Implemented

## Core Features

- Async PPT generation workflow
- Redis-backed BullMQ queue
- Background worker processing
- Gemini-powered slide generation
- PPT file generation
- PostgreSQL metadata persistence
- Request progress tracking
- Downloadable PPT output
- Retry handling with exponential backoff
- Frontend polling architecture

---

## Optimization Implemented

### Async Queue-Based Architecture

Instead of generating PPTs synchronously inside the API request lifecycle, requests are pushed into a BullMQ queue and processed by background workers.

This:
- prevents API blocking
- improves scalability
- improves reliability
- allows retries
- handles traffic spikes more gracefully

---

## Additional Optimizations

### Request-Level Caching

Repeated PPT requests reuse previously generated results to reduce:
- LLM calls
- generation time
- infrastructure cost

---

### Progress Tracking

Workers update progress state during:
- AI generation
- PPT rendering
- caching

Frontend polls status APIs to display live progress updates.

---

# System Flow

1. Teacher submits PPT request
2. Backend creates queue job
3. Job metadata stored in PostgreSQL
4. Worker consumes job asynchronously
5. Gemini generates slide content
6. PPT is generated using templates
7. PPT file stored locally
8. Frontend polls status endpoint
9. Teacher downloads generated PPT

---

# Folder Structure

```bash
├── architecture/
│   ├── design-doc.md
│   └── diagram.png
│
├── backend/
│
├── frontend/
│
├── DECISIONS.md 
└── README.md
```

---

# Local Setup

## Backend

```bash
cd backend
npm install
npm run dev
```

---

## Frontend

```bash
cd frontend
npm install
npm run dev
```

---

# API Endpoints

## Create PPT Job

```http
POST /api/ppt/generate
```

### Request Body

```json
{
  "topic": "Photosynthesis",
  "grade": 8,
  "slides": 5
}
```

---

## Get Job Status

```http
GET /api/ppt/status/:id
```

Returns:
- queue status
- progress %
- download URL

---

# What I Built

## Completed

- Async queue architecture
- BullMQ + Redis integration
- Worker-based PPT processing
- Gemini AI integration
- PPT generation pipeline
- Progress tracking
- PostgreSQL persistence
- PPT download system
- React frontend
- Tailwind UI
- Toast notifications
- Request caching
- Retry handling

---

# What I Skipped

## Semantic Caching Using Embeddings

Not implemented due to assignment time constraints and ongoing university endsem exams.

The current implementation uses deterministic request-level caching instead.

---

## Advanced PPT Design System

The focus of this assignment was backend architecture and scalability rather than highly customized slide visuals.

The current PPT generator uses simplified structured templates.

---

## WebSocket-Based Real-Time Updates

Polling was chosen for simplicity and reliability in the MVP implementation.

In production, WebSockets or Server-Sent Events could further improve real-time UX.

---

# Assumptions About Savra

The following assumptions were made:

- PPT generation is one of the highest-load AI workflows
- Most PPT requests follow structured educational formats
- Multiple teachers may generate similar presentations
- Reliability and infrastructure scalability are more important than complex slide styling
- Queue-based architectures are acceptable for asynchronous workflows

---

# Key Architectural Decisions

- Async queue-based processing over synchronous requests
- Redis + BullMQ for reliability and retry handling
- PostgreSQL for durable metadata storage
- Local file storage for MVP simplicity
- Template-first PPT generation
- Progress polling over WebSockets for implementation speed

More detailed reasoning is available in:
- `architecture/design-doc.md`
- `DECISIONS.md`

---

# Future Improvements

Potential production upgrades:

- Semantic caching using embeddings
- WebSocket-based live updates
- S3/GCS object storage
- Multi-model routing
- Distributed worker autoscaling
- Priority queues
- Cost-aware model selection
- Advanced slide design engine

---

# Conclusion

This project focuses on transforming PPT generation into a scalable asynchronous workflow capable of handling significantly higher usage while improving reliability and reducing infrastructure pressure.

The implementation prioritizes:
- production-oriented architecture
- infrastructure thinking
- reliability
- scalability

over purely visual complexity.