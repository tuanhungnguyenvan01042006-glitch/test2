# EZ-STORY — Fullstack couple app

Traditional fullstack project, split into two independent parts:

| Folder      | Stack                                        | Dev URL                 |
| ----------- | -------------------------------------------- | ----------------------- |
| `backend/`  | Node.js, Express, PostgreSQL (pg), JWT, Multer | http://localhost:4000   |
| `frontend/` | React 18, Vite, React Router                  | http://localhost:5173   |

## 1. Database

```bash
createdb ezstory
cp backend/.env.example backend/.env   # then edit DATABASE_URL + JWT_SECRET
```

## 2. Backend

```bash
cd backend
npm install
npm run db:init   # applies src/db/schema.sql
npm run dev       # http://localhost:4000
```

## 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev       # http://localhost:5173
```

## API overview

| Method | Endpoint                        | Auth              |
| ------ | ------------------------------- | ----------------- |
| POST   | `/api/auth/register`            | public            |
| POST   | `/api/auth/login`               | public            |
| GET    | `/api/auth/me`                  | JWT               |
| PUT    | `/api/profile`                  | JWT               |
| POST   | `/api/profile/avatar`           | JWT (multipart)   |
| GET    | `/api/couple/search?q=`         | JWT               |
| POST   | `/api/couple/requests`          | JWT               |
| GET    | `/api/couple/requests/received` | JWT               |
| GET    | `/api/couple/requests/sent`     | JWT               |
| PATCH  | `/api/couple/requests/:id`      | JWT               |
| POST   | `/api/couple/break-up`          | JWT + couple      |
| GET/POST/PUT/DELETE | `/api/todos`       | JWT + couple      |
| GET/POST/PUT/DELETE | `/api/memories`    | JWT + couple      |

Authorization model: `requireAuth` verifies the JWT, `requireCouple` loads the
caller's active couple, and every couple-scoped query filters on `couple_id`,
so one couple can never read another couple's data.

Uploaded images are stored on disk in `backend/uploads/` and served at
`http://localhost:4000/uploads/<path>`.

> The Lovable preview only renders the setup guide — this app is meant to be run
> locally with the two servers above.
