# Eddie's Natural Language Search — Frontend (Next.js)

## Overview

This is the Next.js frontend for the NLS demo. It provides:

- Video upload UI
- Polling for processing status
- Video player
- Natural-language search UI with seekable results (very cool)

## Quick Start (dev)

1. Install:
   `npm install`

2. Create `.env.local`:
   `NEXT_PUBLIC_API_BASE=http://localhost:8000`

3. Run the dev server:
   `npm run dev`
4. Open in Browser:
   http://localhost:3000

## Overview / Assumptions

- FastAPI backend: running at http://localhost:8000 (same local as frontend dev server).

- Static assets already mounted at /static (Ex: video URL - `/static/uploads/<file>`)

- Enabled CORS on FastAPI to allow requests from http://localhost:3000.

### Endpoints used by Frontend:

- POST /upload — accepts multipart file upload, returns { upload_id, status }.

- GET /upload/{upload_id}/info — returns { upload_id, status, video_url }.

- POST /search — accepts { upload_id, query } and returns { results: [...] }.

## Future Work

- UI/UX Improvements
- Unit/Integration testing
