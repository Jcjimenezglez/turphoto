# Batch Processing Async Jobs

## Goal

Move large photo batches from long blocking HTTP requests to durable background jobs that can survive provider delays, browser refreshes, and partial failures.

## Current Limits

- The UI currently sends one `/api/enhance` request per photo.
- Each request waits for generation and QA before returning.
- Large batches amplify provider contention and timeout risk.
- Per-photo state is now persisted in `photo_sets.photos_json`, but there is still no true job queue or resumable worker.

## Target Architecture

```mermaid
flowchart TD
  User[UserClicksMakePro] --> CreateSet[CreateOrUpdatePhotoSet]
  CreateSet --> Enqueue[EnqueuePhotoJobs]
  Enqueue --> Jobs[(photo_jobs)]
  Jobs --> Worker[BackgroundWorker]
  Worker --> Fal[FalGeneration]
  Fal --> Qa[PhotoQA]
  Qa --> UpdateSet[UpdatePhotoSetStatus]
  UpdateSet --> Poll[ClientPollingStatus]
  Poll --> Grid[ProgressivePhotoGrid]
```

## Recommended Data Model

Add a dedicated `photo_jobs` table with fields like:

- `id`
- `photo_set_id`
- `photo_index`
- `original_url`
- `status`
- `attempt`
- `fal_request_id`
- `provider_status`
- `progress`
- `enhanced_url`
- `qa_json`
- `error`
- `created_at`
- `started_at`
- `completed_at`

Suggested statuses:

- `queued`
- `processing`
- `qa_pending`
- `done`
- `needs_review`
- `error`

## Recommended API Shape

### Enqueue

- `POST /api/enhance/jobs`
- Input: `photoSetId`, `photoIndexes`, `background`, `lighting`, `style`
- Output: created job ids and initial statuses

### Poll

- `GET /api/enhance/jobs?photoSetId=...`
- Output: current per-photo job state for the grid

### Single Job

- `GET /api/enhance/jobs/[id]`
- Output: one job with provider state, QA, attempts, and any final image URL

## Worker Responsibilities

- Submit generation to fal
- Store provider request id immediately
- Poll provider status or receive webhook callback
- Save completed image URL as soon as it exists
- Run QA after generation completes
- Decide `done`, `needs_review`, or `error`
- Update both `photo_jobs` and `photo_sets.photos_json`

## UX Behavior

- The grid should show `queued`, `processing`, `done`, `needs_review`, and `error`
- Completed photos should render immediately even if the rest of the batch is still running
- Refreshing the page should restore in-flight work from `photo_sets` or `photo_jobs`
- Retry actions should create a new attempt for only the selected photo, not the whole batch

## Migration Path

1. Keep the current progressive UI and persisted `photo_sets` state.
2. Add `photo_jobs` plus polling endpoints.
3. Change `Make Pro` from direct generation to enqueue-only.
4. Add a worker or webhook-driven completion flow.
5. Remove long synchronous `/api/enhance` usage for large batches.
