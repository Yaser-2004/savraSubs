# DECISIONS.md

# Key Engineering Decisions

This document explains the major architectural and implementation decisions made during the assignment and the reasoning behind them.

---

# 1. Why I Focused Primarily on Async Architecture

The assignment repeatedly emphasized:
- scalability
- reliability
- failure handling
- async vs sync tradeoffs

Because of this, I chose to focus on the asynchronous processing architecture instead of implementing many disconnected features. And I didn't get a lot of time too coz of my university endsem exams.

I prioritized:
- queue-based processing
- worker isolation
- retries
- progress tracking
- caching
- durable job metadata

over:
- advanced UI complexity
- highly customized PPT visuals
- multiple experimental optimizations

The goal was to build a system directionally aligned with how a production AI workflow platform would scale.

---

# 2. Why I Chose BullMQ + Redis

BullMQ was selected because:
- Redis-backed queues are production-proven
- retries and backoff are built-in
- queue management is simple
- worker concurrency is easy to scale
- progress tracking is supported

This architecture cleanly separates:
- request handling
- heavy AI processing

which prevents backend blocking during long-running operations.

Redis was also useful for:
- fast transient state
- queue buffering
- caching

---

# 3. Why I Chose an Async Queue Instead of Synchronous APIs

The original Savra flow generated PPTs synchronously.

This causes:
- blocked API threads
- poor scalability
- poor UX during failures
- retry storms during high load

The redesigned flow immediately returns a `jobId` and processes the PPT in the background.

Benefits:
- API remains responsive
- failures are isolated
- retries become manageable
- traffic spikes are buffered
- backend scales more predictably

This was the highest-impact improvement for the assignment.

---

# 4. Why I Used Polling Instead of WebSockets

Polling was intentionally chosen for the MVP.

Reasons:
- simpler implementation
- easier debugging
- fewer moving parts
- sufficient for long-running jobs

Since PPT generation takes several seconds, polling every 2 seconds is acceptable.

In production:
- WebSockets
- Server-Sent Events

could improve real-time UX further.

---

# 5. Why I Used PostgreSQL

PostgreSQL was used for durable metadata storage.

The queue itself should not be treated as permanent storage because completed jobs may eventually be removed from Redis.

PostgreSQL stores:
- job status
- PPT metadata
- request history
- timestamps

This allows:
- future analytics
- history tracking
- persistence across restarts

---

# 6. Why PPT Files Were Stored Outside the Database

Generated PPT files are stored locally in an `outputs/` folder instead of inside PostgreSQL.

Reasoning:
- databases are inefficient for large binary storage
- object/file storage scales better
- file serving is simpler
- aligns more closely with production architectures

In a real deployment, this would likely be replaced with:
- AWS S3
- Google Cloud Storage

---

# 7. Why I Added Caching

Repeated educational PPT requests are highly likely.

Examples:
- Grade 8 Photosynthesis
- Class 10 Algebra
- Water Cycle presentation

Caching prevents unnecessary regeneration.

Benefits:
- reduced LLM cost
- lower latency
- faster response times
- reduced infrastructure pressure

The current implementation uses deterministic request-level caching.

---

# 8. Why I Used Gemini API

Gemini was selected because:
- it integrates easily
- good free-tier accessibility
- strong enough for structured educational content
- fast enough for MVP prototyping

The architecture itself remains model-agnostic and could support:
- OpenAI
- Anthropic
- local models

with minimal changes.

---

# 9. Why I Chose Template-Based PPT Generation

The AI only generates:
- titles
- bullet points
- educational content

while slide layout remains template-driven.

This approach:
- reduces hallucinations
- lowers token usage
- improves consistency
- reduces rendering complexity

Generating full slide designs dynamically would be:
- expensive
- inconsistent
- harder to scale reliably

---

# 10. Why I Added Retry Handling

LLM APIs frequently experience:
- transient failures
- rate limits
- temporary outages

BullMQ retries with exponential backoff improve resilience without requiring users to resubmit requests manually.

This directly addresses the assignment’s reliability concerns.

---

# 11. Why I Did Not Implement Semantic Embedding Cache

The semantic cache challenge was intentionally skipped due to:
- limited assignment time window
- concurrent university endsem exams

Instead, I focused on stabilizing the core async architecture first.

The current caching layer still demonstrates:
- cache architecture
- cost-awareness
- repeated request optimization

---

# 12. Why the Frontend Was Kept Simple

The assignment heavily emphasized:
- infrastructure thinking
- scalability
- system design
- reliability

Because of this, I intentionally kept the frontend lightweight and focused on:
- async UX
- progress tracking
- job status visibility
- download workflow

instead of complex visual design systems.

---

# 13. Tradeoffs Made

| Decision | Tradeoff |
|---|---|
| Polling over WebSockets | simpler MVP, less real-time |
| Local file storage | simpler deployment, less scalable |
| Basic PPT styling | faster architecture focus |
| Single worker prototype | easier demonstration |
| Deterministic cache only | simpler implementation |

---

# 14. What I Would Improve Next

If given more time, I would implement:

- semantic embedding cache
- WebSocket updates
- S3-based storage
- autoscaling workers
- priority queues
- smarter model routing
- advanced PPT template engine
- distributed caching
- observability dashboards

---

# Final Note

The primary goal of this submission was not to build the most visually advanced PPT generator, but to demonstrate production-oriented thinking around:

- asynchronous workflows
- scalability
- infrastructure reliability
- AI workload orchestration
- cost reduction strategies

The implementation prioritizes architectural direction and operational thinking over feature breadth.