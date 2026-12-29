# Firstmile International

React + Vite frontend and Python Flask API for a textile export company.

## Run locally
1. Backend: `cd backend`, create a virtual environment, install `pip install -r requirements.txt`, copy `.env.example` to `.env`, set secrets, then run `python app.py`.
2. Frontend: `cd frontend`, run `npm install`, copy `.env.example` to `.env`, then `npm run dev`.
3. Open http://localhost:5173. Admin: http://localhost:5173/admin.

Generate an admin password hash:
`python -c "from werkzeug.security import generate_password_hash; print(generate_password_hash('YOUR_STRONG_PASSWORD'))"`

Set the result as ADMIN_PASSWORD_HASH in backend/.env. Set a long random SECRET_KEY.
Before launch: set real contact details and WhatsApp number, add approved product images and catalogue.pdf, configure HTTPS and production hosting. SQLite is suitable for a small initial deployment; use PostgreSQL and shared token storage for multiple production workers. Never commit .env.
