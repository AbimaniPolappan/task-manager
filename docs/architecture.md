# Architecture & Design

## Data Model

### Users

- `users(id, name, email, password_hash, created_at)`
- `email` has a unique index for fast login lookups.

### Projects

- `projects(id, name, description, owner_id, updated_at, version)`
- Indexes:
  - `owner_id` – list projects for a user
  - `updated_at` – sort by recent changes (useful for dashboards)
- `version` used for optimistic locking.

### Tasks

- `tasks(id, title, description, status, project_id, assignee_id, updated_at, version)`
- Indexes:
  - `project_id` – list tasks per project
  - `assignee_id` – list tasks for a user
- `status` is an enum: `todo`, `in_progress`, `done`.
- `version` used for optimistic locking.

## Authentication

- JWT-based auth using `Authorization: Bearer <token>`.
- Token contains `sub` (user id) and `email`.
- Secret comes from `JWT_SECRET`.
- All project and task routes are guarded by `auth` middleware.

## API Design

### Projects

- `GET /api/projects`
  - Lists projects owned by the current user.
- `POST /api/projects`
  - Creates project owned by current user.
- `PUT /api/projects/:id`
  - Owner-only update.
  - Requires `If-Match` header or `version` in body for optimistic locking.

### Tasks

- `GET /api/projects/:id/tasks`
  - Owner-only listing.
- `POST /api/projects/:id/tasks`
  - Owner-only creation.
- `PUT /api/tasks/:id/status`
  - Owner or assignee can update `status`.
  - Requires optimistic locking through `version`.

### Validation & Errors

- `400 Bad Request` – missing or invalid payload fields.
- `401 Unauthorized` – missing / invalid token.
- `403 Forbidden` – user has no permission on resource.
- `404 Not Found` – resource does not exist or not owned by user.
- `409 Conflict` – version mismatch (concurrent updates).
- `428 Precondition Required` – missing version/If-Match.

## Auto-Save Strategy

Frontend:

- Debounce user input (e.g., 500–800ms).
- Always send current `version` with updates.
- Optimistically update UI first; if 409, revert and refetch.

Backend:

- `version` column on `projects` and `tasks`.
- Update queries:

  ```sql
  UPDATE projects
  SET name = ?, description = ?, version = version + 1
  WHERE id = ? AND owner_id = ? AND version = ?;
  ```

- If `affectedRows = 0`, detect conflict and respond with:

  ```json
  { "message": "Version conflict, reload data" }
  ```

## Concurrency & Race Conditions

- Use **optimistic locking** with `version`.
- This avoids row-level locking and is sufficient for small-team tools.
- ETag/If-Match semantics:
  - `version` works similarly to an ETag.
  - Client sends `If-Match: <version>` header.
  - Server refuses update if version mismatch.

## AWS Deployment Plan

### High-Level

- **ECS Fargate**:
  - Deploy Node.js container built from `Dockerfile`.
  - Behind an Application Load Balancer (ALB).
- **RDS MySQL**:
  - Managed MySQL for relational data.
  - Use security groups to only allow access from ECS tasks.
- **S3**:
  - Future scope for attachments/files.
  - Store logs or exports.
- **CloudFront**:
  - Cache any static assets or frontend SPA (if present).

### Networking & Scaling

- VPC with public subnets (ALB) and private subnets (ECS tasks, RDS).
- ECS Service auto-scaling based on CPU/Memory or custom metrics (e.g., response time).
- Use multiple AZs for high availability.

### Monitoring & Observability

- **CloudWatch Logs**:
  - Capture application logs from ECS tasks.
- **CloudWatch Metrics**:
  - CPU, memory, 5xx rate, latency.
- **Alarms**:
  - Alert on high 5xx rate, high latency, or failing health checks.

### Deployment & Rollback

- Build Docker image in CI and push to ECR.
- Use ECS rolling update or CodeDeploy blue/green deployment.
- Rollback strategy:
  - If new deployment increases 5xx or fails health checks, automatically revert to previous task definition.
  - Keep last N task definitions to enable manual rollback.

## Security Considerations

- Store secrets (DB password, JWT secret) in:
  - AWS Secrets Manager or SSM Parameter Store.
- Enforce TLS termination at ALB.
- Use the principle of least privilege for IAM roles.
