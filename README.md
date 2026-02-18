# Show Linker

Show Linker is a small full-stack monorepo built with FastAPI, a vanilla JavaScript single-page app, and a SQLite database. The backend serves the API under `/api/` and also serves the frontend so deep links (for example `/login` or `/admin`) reload correctly.

## Stack

- Backend: FastAPI + SQLAlchemy + JWT auth
- Frontend: vanilla JS SPA (History API routing)
- Database: SQLite (stored at the repo root)

## Project layout

- `backend/app/` FastAPI application
- `frontend/` SPA assets (`index.html`, `app.js`, `styles.css`)
- `show_linker.db` SQLite database created at runtime

## Setup

1. Create a virtual environment and install dependencies:
   ```bash
   python -m venv env
   source env/bin/activate
   pip install -r requirements.txt
   ```
2. Copy and update environment variables:
   ```bash
   cp .env-example .env
   ```
3. Run the server from the repo root:
   ```bash
   uvicorn app.main:app --reload --port 8027 --app-dir backend
   ```

The server will seed an initial superadmin user:

- Username: `matthewtrump`
- Password: `Eagle123`
- Email: `matthew.trump@gmail.com`

## API overview

- `POST /api/auth/login` returns a JWT and user profile
- `POST /api/auth/logout` clears the client session
- `GET /api/me` returns the current user
- `GET /api/admin/users` lists users (admin only)
- `POST /api/admin/users` creates users (admin only)
- `PATCH /api/admin/users/{uuid}/level` updates level (superadmin only)

## Frontend behavior

- Routes: `/`, `/login`, `/admin`
- Navigation shows Home, Login/Logout, and Admin (for admin users)
- Form submit buttons stay disabled until required fields are filled
- Success and error messages clear on edit or reset; success messages auto-dismiss

## Notes

- Update `JWT_SECRET` in `.env` before deploying.
- Usernames must be alphanumeric and start with a letter or number; emails must be unique and valid.
- User levels: 1 (user), 2 (admin), 3 (superadmin).
