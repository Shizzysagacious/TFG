# TFG — TikTok for Games 🎮

A TikTok-style game discovery platform. Scroll through games, like & share your favorites, connect with friends, and track high scores.

## Monorepo Structure

```
tfg/
├── backend/       # Django + DRF (PythonAnywhere ready)
├── frontend/      # React + Vite + TypeScript + Phosphor Icons
└── README.md
```

## Quick Start

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py makemigrations accounts games
python manage.py migrate

# Seed 50 demo games
python manage.py shell < seed_data.py

# Create admin user (optional)
python manage.py createsuperuser

# Start server
python manage.py runserver
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (proxies /api to Django on :8000)
npm run dev
```

Then open **http://localhost:5173** in your browser.

## Features

- **Auth**: JWT sign up / sign in with auto-refresh
- **Home Feed**: TikTok-style vertical scroll with "Most Liked" and "Best" tabs
- **Like & Share**: Like games to influence the algorithm, share with friends
- **Friends**: Search users, add friends, see their stats and high scores
- **Profile**: View/edit your bio, see your gaming stats, logout

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Create account |
| POST | `/api/auth/login/` | Get JWT tokens |
| POST | `/api/auth/token/refresh/` | Refresh access token |
| GET/PATCH | `/api/auth/profile/` | Your profile |
| GET | `/api/auth/users/<id>/` | Public profile |
| GET | `/api/auth/users/search/?q=` | Search users |
| GET | `/api/auth/friends/` | Your friends list |
| POST | `/api/auth/friends/<id>/add/` | Add friend |
| POST | `/api/auth/friends/<id>/remove/` | Remove friend |
| GET | `/api/games/feed/?tab=most_liked\|best` | Game feed |
| GET | `/api/games/<id>/` | Game detail |
| POST | `/api/games/<id>/like/` | Toggle like |
| POST | `/api/games/<id>/share/` | Increment share |
| POST | `/api/games/<id>/play/` | Record play |

## Deploying to PythonAnywhere

1. Upload the `backend/` folder
2. Set up a virtualenv and install `requirements.txt`
3. Configure WSGI to point to `tfg_backend.wsgi:application`
4. Set `DJANGO_DEBUG=False` and a real `DJANGO_SECRET_KEY`
5. Build the frontend (`npm run build`) and serve the `dist/` as static files
