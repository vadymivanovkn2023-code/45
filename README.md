# Cinema Atlas

A lightweight but visually rich movie guide website.

Stack:
- Frontend: JavaScript + React (Vite)
- Backend: Node.js + Express
- Database: PostgreSQL

## 1. Start PostgreSQL

Use Docker (recommended):

```bash
docker compose up -d
```

This starts PostgreSQL with a preloaded `movies` table and sample data from `backend/src/sql/init.sql`.

## 2. Configure environment variables

Backend:

```bash
cp backend/.env.example backend/.env
```

Frontend:

```bash
cp frontend/.env.example frontend/.env
```

## 3. Install dependencies

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

## 4. Run app in development

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:4000
- Health endpoint: http://localhost:4000/api/health

## 5. Useful scripts

```bash
npm run dev:backend
npm run dev:frontend
npm run build
npm run start
```

## API endpoints

- `GET /api/health`
- `GET /api/movies?q=search&genre=Drama`
- `GET /api/movies/:id`
