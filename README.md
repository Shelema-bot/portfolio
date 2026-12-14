# Shelema Ageri — Portfolio

A dynamic full-stack developer portfolio with a secure admin panel for content management.

**Live URL:** https://shelema-ageri-portfolio-versio-1.vercel.app

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, Framer Motion, deployed on Vercel |
| Backend | Node.js, Express, deployed on Render |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT in httpOnly cookies, bcrypt |
| Images | Cloudinary |
| Validation | Zod |

## Local Development

### Prerequisites
- Node.js 18+
- MongoDB Atlas cluster (free tier works)
- Cloudinary account (free tier)

### Frontend

```bash
# In the project root
npm install
# Create .env.local (copy from .env.example)
echo "VITE_API_URL=http://localhost:5000" > .env.local
npm run dev
```

### Backend

```bash
cd server
npm install
# Copy and fill in environment variables
cp .env.example .env
# Edit .env with your values (see Environment Variables below)
npm run dev
```

## Environment Variables

### Root `.env.local` (frontend)

| Variable | Description | Example |
|----------|-------------|--------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000` |

### `server/.env` (backend)

| Variable | Description | Example |
|----------|-------------|--------|
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret for signing JWTs (32+ chars) | `your-secret-here` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `dxxxxxx` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `xxxxx` |
| `ADMIN_EMAIL` | Seed script admin email | `admin@example.com` |
| `ADMIN_PASSWORD` | Seed script admin password (8+ chars) | `StrongPass123` |
| `FRONTEND_URL` | Allowed CORS origin | `https://your-site.vercel.app` |
| `PORT` | Server port | `5000` |

## Seed the Database

Creates the admin account and populates sample data:

```bash
cd server
node scripts/seed.js
```

Admin credentials are read from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`.

## Deployment

### Frontend → Vercel

1. Connect your GitHub repo to Vercel
2. Framework: Vite (auto-detected)
3. Add environment variable `VITE_API_URL` = your Render backend URL
4. Deploy

### Backend → Render

1. Create a new **Web Service** on Render
2. Connect your GitHub repo
3. Root directory: `server`
4. Build command: `npm install`
5. Start command: `node index.js`
6. Add all `server/.env` variables in the Render dashboard
7. Deploy

### Database → MongoDB Atlas

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Add a database user and whitelist Render's IPs (or allow all: `0.0.0.0/0` for simplicity)
3. Copy the connection string into `MONGODB_URI`

## Admin Panel

Visit `/admin/login` and sign in with the credentials set in your seed script env vars.

Features:
- Dashboard with stats (projects, skills, unread messages)
- Full CRUD for Projects, Skills, Experience/Education
- Profile editor with Cloudinary image upload
- Contact message inbox (read/delete)

## Running Tests

```bash
npm run test
```

## Project Structure

```
portfolio/
├── src/              # React frontend
│   ├── Components/   # Shared UI components
│   ├── Pages/        # Route pages (including Admin/)
│   ├── context/      # React context providers
│   └── hooks/        # API hooks
├── server/           # Express backend
│   ├── models/       # Mongoose models
│   ├── routes/       # API routes
│   ├── middleware/   # Auth, rate limiting, validation
│   └── scripts/      # Seed script
└── public/           # Static assets
```
