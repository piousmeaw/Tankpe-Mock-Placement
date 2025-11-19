# Tankpe Mock Placement (Demo)

This repository contains a minimal demo of the Tankpe Mock Placement system (React frontend + Node.js backend with SQLite).

## Structure
- `backend/` — Express API, SQLite DB, placement algorithm
- `frontend/` — Vite + React UI

## Quick start (Linux)

1. Start backend

```bash
cd backend
npm install
# seed sample data
npm run seed
# start server
npm start
```

Backend runs at `http://localhost:4000` by default.

2. Start frontend

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown by Vite (usually `http://localhost:5173`).

## Running Tests

From the `backend` directory:

```bash
npm test
```

This runs all tests in `placement.test.js` and `integration.test.js`.

- **Unit tests** (`placement.test.js`): Test the preference building logic
- **Integration tests** (`integration.test.js`): Test scenarios for the stable matching algorithm

Sample output:
```
PASS  placement.test.js
PASS  integration.test.js
Test Suites: 2 passed, 2 total
```

## Notes & Next steps

### Placement Algorithm
The system uses an **improved stable matching algorithm** (inspired by Gale-Shapley):

1. **Student Ranking**: Students are sorted by score (descending) — higher scorers get priority
2. **School Ranking**: Schools rank students by score (each school prefers higher-scoring students)
3. **Assignment Process**:
   - Each student (in score order) is assigned to their highest-ranked available school
   - If a school is full, the student can only displace a lower-scoring student already there
   - This prevents "blocking pairs" — no student-school pair would both prefer to switch

**Benefits**:
- Fair: Higher-scoring students get their preferred choices first
- Stable: No incentive for students or schools to renegotiate
- Efficient: Single-pass greedy approach with O(n*m) complexity

### Not Production-Ready
Before deploying, add:
- Authentication (JWT) and role-based access control
- Validation (scores in range, unique student IDs, etc.)
- Concurrency-safe placement (locks during algorithm execution)
- Audit logging for all placements
- Rate limiting on API endpoints
- Database backups and recovery procedures
- Error handling and monitoring



This project includes Dockerfiles and a `docker-compose.yml` to run the backend and frontend together.

From the repo root run:

```bash
# build and start both services
docker compose up --build
```

- Backend will be available at `http://localhost:4000` (API at `/api`).
- Frontend will be served at `http://localhost:5173` which proxies to the built static site served by nginx.

Data persistence for the backend SQLite DB is provided by a named Docker volume (`db_data`) mounted at `/app/data` inside the backend container. To stop and remove containers (but keep data):

```bash
docker compose down
```

To remove the data volume as well:

```bash
docker compose down -v
```

