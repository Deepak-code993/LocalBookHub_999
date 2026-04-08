# LocalBookHub (MongoDB Test Mode)

This project now includes a lightweight backend so you can test real MongoDB-backed operations before building a full production backend.

## What is connected

- Create listing (`sell` / `donate`)
- Fetch all books and single book
- Buy operation (`status` -> `sold`, sets `buyerName`)
- Shortlist toggle per user
- Seller details persisted in MongoDB
- `My Bought` page at `/bought`
- `My Shortlisted` page at `/shortlisted`
- Test reset endpoint to clear + reseed books

## Run locally

1. Make sure MongoDB is running (local or Atlas URI).
2. Copy `.env.example` to `.env` and update values if needed.
3. Install dependencies:
   `npm install`
4. Start backend:
   `npm run backend`
5. Start frontend (new terminal):
   `npm run dev`

Frontend calls backend via:
`VITE_API_URL` (default `http://localhost:4000/api`)

## Test reset endpoint

- Endpoint: `POST /api/admin/reset`
- If `ADMIN_RESET_TOKEN` is set in backend env, send header:
  `x-reset-token: <token>`
- Frontend reset button is available on `My Books`.
