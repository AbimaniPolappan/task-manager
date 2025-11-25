# Project Management Backend (Node.js + MySQL)

Backend service for a lightweight project management tool:
- Users can register and login (JWT)
- Users own projects
- Tasks belong to projects and can be assigned to teammates
- Owners and assignees can update task status

> Assignment adapted from SD2 Backend Interview Assignment. Original spec was for Python/Django; this implementation uses Node.js, Express, and MySQL.

## Tech Stack

- Node.js, Express
- MySQL (`mysql2/promise`)
- JWT auth (`jsonwebtoken`)
- Password hashing (`bcryptjs`)
- Jest + Supertest for tests
- Docker + docker-compose
- GitHub Actions CI

## Setup

### Local (without Docker)

```bash
cp .env.example .env
# edit DB connection if needed

# Create MySQL database pm_db manually, then:
mysql -u root -p pm_db < db/init.sql

npm install
npm run dev
```

API runs at `http://localhost:3000`.

### With Docker

```bash
docker-compose up --build
```

API will be available at `http://localhost:3000`.

---

## API Overview

### Auth

- `POST /api/register`  
  Body: `{ "name": "...", "email": "...", "password": "..." }`  
  Responses: `201 Created` or `409 Conflict`

- `POST /api/token`  
  Body: `{ "email": "...", "password": "..." }`  
  Response: `200 OK` with `{ "access": "<jwt>" }`

### Projects

> All require `Authorization: Bearer <token>`

- `GET /api/projects` – list projects owned by current user.
- `POST /api/projects` – create new project  
  Body: `{ "name": "...", "description": "..." }`

- `PUT /api/projects/:id` – update project (owner only)  
  - Optimistic locking with `If-Match` header or `version` in body.
  - Body: `{ "name": "...", "description": "...", "version": <int> }`  

  Responses:
  - `200 OK` – success
  - `404 Not Found` – not owned
  - `409 Conflict` – version mismatch

### Tasks

- `GET /api/projects/:id/tasks` – list tasks under an owned project
- `POST /api/projects/:id/tasks` – create task under owned project  
  Body: `{ "title": "...", "description": "...", "status": "todo", "assigneeId": 2 }`

- `PUT /api/tasks/:id/status` – update task status  
  - Only project owner **or** assignee.
  - Body: `{ "status": "in_progress", "version": <int> }` or `If-Match` header.

Responses:
- `403 Forbidden` – unauthorized user
- `409 Conflict` – version mismatch

---

## Auto-Save Design

Auto-save is handled at **API design level**:

- Frontend debounces user edits (e.g., 500–800ms).
- Frontend sends minimal payload (only changed fields) + `version`.
- Backend uses optimistic locking (`version` column on project and task rows).
- On conflict (HTTP `409`), frontend refreshes data and optionally shows a banner.

See `docs/architecture.md` for more details.

---

## Concurrency & Race Conditions

- Both `projects` and `tasks` tables include a `version` column.
- Updates require the client to send the current version via `If-Match` or body.
- Update queries use `WHERE version = ?` to enforce optimistic locking.
- If `affectedRows === 0`, we return **`409 Conflict`**.

---

## Tests

Run:

```bash
npm test
```

- `tests/auth.test.js` – basic registration and token sanity checks.
- `tests/project.test.js` – basic project creation and listing.

---

## CI

- GitHub Actions workflow: `.github/workflows/ci.yml`
- Jobs:
  - Start MySQL service
  - Apply `db/init.sql`
  - `npm install`
  - `npm run lint`
  - `npm test`
  - Build Docker image

---

## Architecture & Deployment

See `docs/architecture.md` for:

- Schema & indexing decisions
- API design
- AWS deployment plan (ECS Fargate + RDS + S3 + CloudFront)
- Monitoring, logging, rollback strategy
- Auto-save & concurrency handling

See `docs/llm_prompts.md` for the LLM prompts used to generate and refine this code.
