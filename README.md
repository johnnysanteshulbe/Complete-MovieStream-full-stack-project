# MovieStream — WEBD 172 Final Project

A Netflix-inspired full-stack movie catalog built with React, Vite, Fetch, Express, Node.js, MongoDB, Mongoose, JWT, and bcryptjs.

## Features
- Register and log in with hashed passwords and JWT authentication.
- Browse movie records stored in MongoDB.
- Authenticated users can create, edit, and delete movie records.
- Express REST API with validation, protected routes, CORS, Helmet, and centralized error handling.
- Responsive dark streaming-service interface.

## Requirements
- Node.js 20 or newer (Node 22 LTS is recommended)
- npm
- MongoDB Atlas account or local MongoDB

## Setup

### 1. Backend
```bash
cd server
npm install
cp .env.example .env

## Setup

1. Run `npm install`.
2. Copy `.env.example` to `.env`.
3. Add a long value for `JWT_SECRET`.
   openssl rand -hex 64
4. Make sure MongoDB is running locally.
5. Run `npm start` or `npm run dev`.
```
Edit `server/.env` and set `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN`.

Start the API:
```bash
npm run dev
```
The API runs at `http://localhost:5000`.

Optional: load sample movies:
```bash
npm run seed
```

### 2. Frontend
Open a second terminal:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

Register an account, log in, then use **Manage titles** to add, edit, and delete movies.

## Environment variables

### server/.env
- `PORT`
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CLIENT_ORIGIN`
- `NODE_ENV`

### client/.env
- `VITE_API_URL`

Never commit `.env` files or secret values.

## API endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Protected | Current user |
| GET | `/api/movies` | Public | List movies |
| GET | `/api/movies/:id` | Public | Movie details |
| POST | `/api/movies` | Protected | Create movie |
| PUT | `/api/movies/:id` | Protected | Update movie |
| DELETE | `/api/movies/:id` | Protected | Delete movie |
| GET | `/api/health` | Public | API health check |

## Deployment
A typical deployment uses:
- MongoDB Atlas for the database.
- Render (or another Node-compatible host) for the Express API.
- Vercel or Netlify for the React client.

Set the server environment variables in the hosting dashboard. Set `CLIENT_ORIGIN` to the deployed frontend URL. Set the frontend `VITE_API_URL` to the deployed API URL (for example, `https://your-api.onrender.com/api`). Redeploy the frontend after changing its environment variable.

## Known limitations
- Movie records store poster image URLs; this project does not host video files or implement streaming playback.
- Authentication uses a bearer token stored in localStorage for this course project. For a production service, consider secure, HttpOnly cookies, refresh-token rotation, rate limiting, and additional monitoring.
- The first request on some free hosting plans may be slow while the service wakes up.

## Production URL
Add your deployed frontend URL here after deployment.
