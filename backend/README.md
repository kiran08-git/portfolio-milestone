# Growfolio Backend

Layered FastAPI service backed by Supabase Auth, PostgREST, and RLS policies.

## Structure

- `config.py` — Environment configuration (`SUPABASE_URL`, `SUPABASE_KEY`, `CLIENT_ORIGIN`)
- `database.py` — Supabase client factory and Bearer token authentication dependency
- `main.py` — FastAPI app entrypoint, CORS middleware, and router registration
- `src/routes/` — FastAPI `APIRouter` endpoint definitions
- `src/controllers/` — Request/response orchestration
- `src/service/` — Business logic and validation
- `src/repository/` — Supabase table & RPC queries
- `src/models/` — Pydantic request schemas
- `src/utils/` — Validators and profile attachment helpers
- `src/exceptions.py` — Global exception handlers

## Run locally

```bash
uvicorn main:app --app-dir backend --host 127.0.0.1 --port 3001
```
