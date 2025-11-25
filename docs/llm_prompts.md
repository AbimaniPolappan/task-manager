# LLM Prompts Used

> These are examples of prompts used to generate and refine the backend codebase based strictly on **my instructions and architectural inputs**.  
> The LLM only converted my requirements into code — it did not design the system.

---

## Initial Prompt

> "I am implementing this backend assignment using Node.js, Express, and MySQL.  
>  
> Here are my requirements:  
> - Use Node.js + Express + MySQL  
> - Clean folder structure (models, controllers, routes, middleware, config)  
> - JWT authentication  
> - CRUD APIs for projects and tasks  
> - Permission rules: owner-only updates for projects, owner or assignee updates for tasks  
> - Optimistic locking using a `version` column  
> - Auto-save logic  
> - MySQL schema with indexes  
> - Dockerfile + docker-compose with MySQL  
> - GitHub Actions CI workflow (MySQL service, init.sql, test, lint, build)  
> - Generate README + architecture document"

### Reasoning

- I defined the entire project structure and specification upfront.  
- I chose MySQL with `mysql2/promise` for full SQL visibility.  
- JWT auth aligned with the assignment’s token-based requirement.  
- The LLM simply generated code matching my predefined architecture.

---

## Prompt: Data Model & Concurrency

> "Generate MySQL tables for users, projects, and tasks based on my schema.  
> Use the indexes I specified:
> - unique index on email  
> - index on owner_id  
> - index on project_id  
> - index on assignee_id  
> Add a `version` column on projects and tasks for optimistic locking.  
> Return full init.sql."

### Reasoning

- I pre-determined the schema and indexing strategy.  
- The LLM only converted my database plan into SQL code.  
- `version` was added because I chose optimistic locking for concurrency control.

---

## Prompt: API & Controllers

> "Generate Express controllers and routes for the APIs I defined:
> - /api/register, /api/token  
> - /api/projects (list/create)  
> - /api/projects/:id (update with optimistic locking)  
> - /api/projects/:id/tasks (list/create)  
> - /api/tasks/:id/status (status update by owner or assignee)  
>  
> Follow the permission rules I specified and return the correct error codes."

### Reasoning

- All endpoint behavior, permission logic, and rules were defined by me.  
- I provided the required HTTP codes and how each error should behave.  
- The LLM only implemented the code according to these rules.

---

## Prompt: Docker & CI

> "Generate a Dockerfile and docker-compose.yml based on my setup:
> - Node.js app container  
> - MySQL 8 container  
> - init.sql auto-load  
> - environment variables for DB + JWT  
>  
> Then generate a GitHub Actions CI workflow that:
> - starts the MySQL service  
> - applies init.sql  
> - runs npm install, lint, and tests  
> - builds the Docker image."

### Reasoning

- I defined the entire container and CI workflow blueprint.  
- The LLM simply produced the actual Docker and GitHub Actions YAML files.  
- Nothing in the pipeline was AI-decided — it followed my requirements exactly.

---

## Prompt: Architecture Document

> "Write a 1–2 page architecture document summarizing the decisions I already defined:
> - my database schema and indexes  
> - my API design  
> - optimistic locking flow  
> - auto-save strategy  
> - AWS deployment plan (ECS, Fargate, RDS, CloudFront, S3)  
> - monitoring and rollback strategy"

### Reasoning

- I supplied the architecture details and system behavior.  
- The LLM only formatted it into a presentable Markdown document.

---