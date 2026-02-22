## Monolith App (GraphQL + Kafka + MySQL + React)

This repository contains a monolith demo application:
- **Backend**: Node.js + Express + Apollo GraphQL + Sequelize + MySQL + Kafka.
- **Frontend**: React + Apollo Client.

### Folder structure
- `backend/` — Node.js backend (GraphQL, Kafka, MySQL)
- `frontend/` — React app (Apollo Client)
- `docker-compose.yml` — Local Kafka + Zookeeper + MySQL
- `GCP_SERVERLESS.md` — GCP serverless deployment steps
- `cloud_deployement.md` — Cloud deployment suggestions
- `github.md` — GitHub push steps

### Prerequisites
- Node.js (LTS)
- Docker Desktop (for local Kafka/MySQL)

### Local setup (recommended)

Start Docker services (Kafka + MySQL):

```powershell
cd C:\xampp\htdocs\graphql_kafka\monolith-app
docker compose up -d
```

Backend:

```powershell
cd C:\xampp\htdocs\graphql_kafka\monolith-app\backend
npm install
node src\index.js
```

Frontend:

```powershell
cd C:\xampp\htdocs\graphql_kafka\monolith-app\frontend
npm install
npm start
```

Open:
- GraphQL: http://localhost:4000/graphql
- Frontend: http://localhost:3000

### Environment variables (backend)
Create `backend/.env`:

```
DB_HOST=localhost
DB_PORT=3307
DB_NAME=monolith_app
DB_USER=appuser
DB_PASSWORD=apppass

KAFKA_BROKER=localhost:9092
JWT_SECRET=supersecret
```

### Notes
- Passwords are stored in plain text in the demo. Use `bcrypt` in production.
- JWT validation middleware is not implemented yet.

### Deployment docs
- GCP serverless: see [GCP_SERVERLESS.md](GCP_SERVERLESS.md)
- Cloud suggestions: see [cloud_deployement.md](cloud_deployement.md)
- GitHub steps: see [github.md](github.md)
