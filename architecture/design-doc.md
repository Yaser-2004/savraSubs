# Savra PPT Generation System Redesign

## Overview

This project redesigns Savra’s PPT generation workflow to improve:
- Reliability
- Scalability
- Cost efficiency
- User experience

The primary focus of this implementation is converting the existing synchronous PPT generation pipeline into an asynchronous, queue-based architecture capable of handling high concurrent load more gracefully.

The prototype demonstrates:
- Async background processing
- Redis-backed job queues
- Retry handling
- Progress tracking
- Request caching
- Persistent metadata storage
- PPT generation pipeline orchestration

---

# 1. Current System Problems

Savra’s existing synchronous workflow introduces several bottlenecks:

| Problem | Impact |
|---|---|
| Teachers wait during generation | Poor UX |
| LLM requests block backend threads | Reduced scalability |
| Gemini 503 failures affect user directly | Reliability issues |
| Fallback models reduce output quality | Inconsistent experience |
| Repeated requests regenerate same PPT | Increased LLM cost |
| Generation spikes overload infrastructure | Scaling concerns |

The existing architecture tightly couples:
- user request
- AI generation
- PPT rendering
- response delivery

into a single blocking request cycle.

---

# 2. Proposed Architecture

## High-Level Architecture

Frontend (React + Vite)\
↓\
Express API Server\
↓\
BullMQ Queue (Redis)\
↓\
Worker Process\
↓\
Gemini API\
↓\
PPT Generation Service\
↓\
PPT Storage\
↓\
Status Polling + Download

Additional Infrastructure:
- PostgreSQL → persistent metadata
- Redis → queue + transient cache
- Local storage in (`outputs/`) → generated PPT files

---

# 3. System Flow

## Step 1 — PPT Request Submission

Teacher submits:
- topic
- grade
- number of slides

The frontend sends a request to:

`POST /api/ppt/generate`

The API:
1. Stores job metadata in PostgreSQL
2. Pushes a job into BullMQ
3. Returns a `jobId` immediately

This makes the API non-blocking.

### Why this matters

The teacher no longer waits for:
- AI generation
- PPT rendering
- retries

inside the original request cycle.

---

## Step 2 — Background Processing

A BullMQ worker consumes queued jobs asynchronously.

The worker:
1. Checks cache
2. Calls Gemini API
3. Generates slide content
4. Creates PPT file
5. Stores result
6. Updates job progress

---

## Step 3 — Frontend Polling

Frontend periodically polls:

`GET /api/ppt/status/:id`

to fetch:
- current status
- progress %
- final download URL

This provides real-time updates without blocking the initial request.

---

# 4. Async Queue Architecture

## Why Async Processing Was Chosen

The async queue system is the most important architectural change in this redesign.

### Benefits

| Benefit | Impact |
|---|---|
| Non-blocking APIs | Better scalability |
| Background retries | Improved reliability |
| Worker isolation | Failures don't crash API |
| Independent scaling | Workers scale separately |
| Better UX | Teacher can continue working |
| Request buffering | Handles traffic spikes |

---

# 5. Redis + BullMQ

Redis is used for:
- job queues
- transient processing state
- fast retrieval
- queue persistence

BullMQ provides:
- retries
- delayed processing
- queue management
- progress tracking
- failure recovery

---

# 6. PostgreSQL Usage

PostgreSQL stores durable metadata:

| Field | Purpose |
|---|---|
| topic | request metadata |
| grade | educational level |
| slides | generation size |
| status | job state |
| pptPath | generated file |
| createdAt | analytics/history |

Generated PPT files are intentionally stored outside the database to avoid large binary storage overhead.

---

# 7. Cost Reduction Strategy

## A. Request-Level Caching

A caching layer prevents repeated generation for identical requests.

Example:
- “Grade 8 Photosynthesis 5 slides”
- repeated multiple times

can reuse previous output.

### Benefits

- Reduces repeated LLM calls
- Improves response time
- Lowers generation cost

---

## B. Async Processing Reduces Retry Storms

In synchronous systems:
- users refresh
- duplicate requests occur
- infrastructure load spikes

Async job queues reduce duplicate generation pressure.

---

## C. Template-Based PPT Rendering

The AI only generates:
- slide content
- bullet points
- titles

The layout itself is deterministic and template-driven.

This significantly reduces:
- token usage
- generation complexity
- hallucinations

---

# 8. Reliability Strategy

## A. Retry Handling

BullMQ retry configuration:
- exponential backoff
- automatic retries
- failure isolation

This improves resilience against:
- Gemini 503s
- transient network failures

---

## B. Queue Isolation

The API server and worker process are separated.

Therefore:
- API remains responsive
- failed jobs do not block new requests

---

## C. Progress Tracking

Workers update progress percentages:
- queued (10%)
- processing (50%)
- rendering (90%)
- completed (100%)

This improves user feedback during long-running jobs.

---

# 9. Scaling Strategy

## Current Prototype

The prototype is designed for:
- moderate concurrent usage
- demonstration of architectural direction

---

## Scaling to 10K Users

### Infrastructure Scaling Plan

| Component | Scaling Strategy |
|---|---|
| API Server | Horizontal scaling |
| Workers | Multiple worker replicas |
| Redis | Managed Redis cluster |
| PostgreSQL | Managed scalable DB |
| PPT Storage | Object storage (S3/GCS) |

---

## Expected Bottlenecks

### A. LLM Latency
Most expensive and slowest operation.

Mitigation:
- caching
- retries
- worker concurrency
- model routing

---

### B. Queue Growth
Traffic spikes may increase queue depth.

Mitigation:
- autoscaling workers
- prioritization strategies
- batching

---

# 10. Failure Handling

## Scenarios Covered

| Failure | Handling |
|---|---|
| Gemini API failure | automatic retries |
| Temporary Redis disconnect | reconnect strategy |
| PPT generation failure | isolated worker failure |
| Queue backlog | async buffering |
| Duplicate requests | cache reuse |

---

# 11. Frontend UX Strategy

The frontend communicates:
- queued state
- processing state
- progress updates
- completion notifications

This improves perceived responsiveness.

Teachers are informed that generation occurs in the background and the system remains usable during processing.

---

# 12. Future Improvements

Potential production enhancements:

- Semantic caching using embeddings
- WebSocket-based real-time updates
- Distributed Redis caching
- Multiple LLM routing strategy
- Cost-aware model selection
- Priority queues for premium users
- S3-based file storage
- Analytics dashboards

---

# 13. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite + Tailwind |
| Backend | Node.js + Express |
| Queue | BullMQ |
| Cache/Queue Storage | Redis (Upstash) |
| Database | PostgreSQL + Prisma |
| LLM | Gemini API |
| PPT Generation | pptxgenjs |

---

# 14. Conclusion

The redesigned architecture focuses on the highest-leverage improvement:
transitioning from synchronous AI generation to a scalable asynchronous workflow.

The prototype prioritizes:
- reliability
- scalability
- infrastructure thinking
- production-oriented architecture

over advanced UI complexity or visual slide design.

The implemented system demonstrates how Savra can reduce infrastructure pressure while improving user experience as platform usage scales significantly.