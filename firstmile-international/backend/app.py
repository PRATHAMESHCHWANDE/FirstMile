import os
import re
import secrets
import sqlite3
from datetime import datetime, timedelta, timezone
from functools import wraps

from dotenv import load_dotenv
from flask import Flask, g, jsonify, request
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from werkzeug.security import check_password_hash

load_dotenv()

ALLOWED_PRODUCTS = frozenset({
    'Cotton T-Shirts',
    'Hotel Bedsheets & Bed Linen',
    'Cotton Terry Towels',
    'Cotton Polo Shirts',
})
VALID_STATUSES = frozenset({'new', 'contacted', 'closed'})
EMAIL_PATTERN = re.compile(r'[^@\s]+@[^@\s]+\.[^@\s]+')
TOKEN_TTL = timedelta(hours=8)

FIELD_LIMITS = {
    'name': 100,
    'company': 120,
    'email': 254,
    'country': 80,
    'product': 100,
    'quantity': 80,
    'message': 3000,
}
REQUIRED_FIELDS = ('name', 'email', 'country', 'product', 'message')

# In-memory token store (suitable for single-worker deployment; use shared storage for multi-worker)
TOKENS: dict[str, datetime] = {}


def clean_text(value, max_length: int) -> str:
    """Normalize and truncate user-provided text."""
    return str(value or '').strip()[:max_length]


def parse_origins(raw_origins: str) -> list[str]:
    """Parse comma-separated CORS origins and strip trailing slashes."""
    origins = [
        origin.strip().rstrip('/')
        for origin in raw_origins.split(',')
        if origin.strip()
    ]
    return origins or ['http://localhost:5173']


def prune_expired_tokens(now: datetime | None = None) -> None:
    """Remove expired session tokens from the in-memory store."""
    current = now or datetime.now(timezone.utc)
    expired = [token for token, expiry in TOKENS.items() if expiry < current]
    for token in expired:
        TOKENS.pop(token, None)


def init_db(db_path: str) -> None:
    """Initialize the SQLite database schema if it does not exist."""
    db_dir = os.path.dirname(os.path.abspath(db_path))
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)
    with sqlite3.connect(db_path) as conn:
        conn.execute(
            '''
            CREATE TABLE IF NOT EXISTS inquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                company TEXT,
                email TEXT NOT NULL,
                country TEXT NOT NULL,
                product TEXT NOT NULL,
                quantity TEXT,
                message TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'new',
                created_at TEXT NOT NULL
            )
            '''
        )


def create_app(test_config: dict | None = None) -> Flask:
    """Application factory for the Firstmile International API."""
    flask_app = Flask(__name__)
    flask_app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', '')
    flask_app.config['MAX_CONTENT_LENGTH'] = 32 * 1024
    flask_app.config['DATABASE_PATH'] = os.getenv('DATABASE_PATH', 'inquiries.db')

    if test_config:
        flask_app.config.update(test_config)

    origins = parse_origins(os.getenv('FRONTEND_ORIGIN', 'http://localhost:5173'))
    CORS(
        flask_app,
        resources={r'/api/*': {'origins': origins}},
        allow_headers=['Content-Type', 'Authorization'],
        methods=['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    )

    limiter = Limiter(get_remote_address, app=flask_app, default_limits=[])

    init_db(flask_app.config['DATABASE_PATH'])

    def get_db() -> sqlite3.Connection:
        if 'db' not in g:
            g.db = sqlite3.connect(flask_app.config['DATABASE_PATH'])
            g.db.row_factory = sqlite3.Row
        return g.db

    @flask_app.teardown_appcontext
    def close_db(_exception) -> None:
        db = g.pop('db', None)
        if db is not None:
            db.close()

    def require_auth(fn):
        @wraps(fn)
        def wrapped(*args, **kwargs):
            auth_header = request.headers.get('Authorization', '')
            token = auth_header[7:] if auth_header.startswith('Bearer ') else ''
            now = datetime.now(timezone.utc)
            expiry = TOKENS.get(token)
            if not expiry or expiry < now:
                TOKENS.pop(token, None)
                return jsonify(error='Please sign in again.'), 401
            return fn(*args, **kwargs)

        return wrapped

    @flask_app.errorhandler(413)
    def payload_too_large(_err):
        return jsonify(error='Request payload is too large.'), 413

    @flask_app.errorhandler(429)
    def rate_limit_exceeded(_err):
        return jsonify(error='Too many requests. Please try again later.'), 429

    @flask_app.errorhandler(500)
    def internal_error(_err):
        return jsonify(error='An unexpected server error occurred.'), 500

    @flask_app.get('/')
    def health():
        return jsonify(service='Firstmile International API', status='ok')

    @flask_app.post('/api/inquiries')
    @limiter.limit('5 per hour')
    def create_inquiry():
        data = request.get_json(silent=True) or {}
        # Honeypot field: silently accept bot submissions
        if clean_text(data.get('website'), 200):
            return jsonify(success=True), 201

        cleaned = {
            field: clean_text(data.get(field), limit)
            for field, limit in FIELD_LIMITS.items()
        }

        for field in REQUIRED_FIELDS:
            if not cleaned[field]:
                return jsonify(error=f'{field.capitalize()} is required.'), 400

        if not EMAIL_PATTERN.fullmatch(cleaned['email']):
            return jsonify(error='Enter a valid email address.'), 400

        if cleaned['product'] not in ALLOWED_PRODUCTS:
            return jsonify(error='Select a valid product.'), 400

        db = get_db()
        db.execute(
            '''
            INSERT INTO inquiries (name, company, email, country, product, quantity, message, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''',
            (
                cleaned['name'],
                cleaned['company'],
                cleaned['email'],
                cleaned['country'],
                cleaned['product'],
                cleaned['quantity'],
                cleaned['message'],
                datetime.now(timezone.utc).isoformat(),
            ),
        )
        db.commit()
        return jsonify(success=True), 201

    @flask_app.post('/api/admin/login')
    @limiter.limit('10 per hour')
    def admin_login():
        data = request.get_json(silent=True) or {}
        username = clean_text(data.get('username'), 100)
        password = str(data.get('password') or '')

        password_hash = os.getenv('ADMIN_PASSWORD_HASH', '')
        expected_user = os.getenv('ADMIN_USERNAME', 'admin')

        if not password_hash or username != expected_user or not check_password_hash(password_hash, password):
            return jsonify(error='Invalid username or password.'), 401

        now = datetime.now(timezone.utc)
        prune_expired_tokens(now)

        token = secrets.token_urlsafe(36)
        TOKENS[token] = now + TOKEN_TTL
        return jsonify(token=token, expires_in=int(TOKEN_TTL.total_seconds()))

    @flask_app.get('/api/admin/inquiries')
    @require_auth
    def list_inquiries():
        status_filter = request.args.get('status', 'all')
        if status_filter != 'all' and status_filter not in VALID_STATUSES:
            return jsonify(error='Invalid status'), 400

        db = get_db()
        if status_filter == 'all':
            cursor = db.execute('SELECT * FROM inquiries ORDER BY id DESC LIMIT 500')
        else:
            cursor = db.execute(
                'SELECT * FROM inquiries WHERE status = ? ORDER BY id DESC LIMIT 500',
                (status_filter,),
            )

        return jsonify(inquiries=[dict(row) for row in cursor.fetchall()])

    @flask_app.patch('/api/admin/inquiries/<int:inquiry_id>')
    @require_auth
    def update_inquiry_status(inquiry_id: int):
        data = request.get_json(silent=True) or {}
        new_status = clean_text(data.get('status'), 20)
        if new_status not in VALID_STATUSES:
            return jsonify(error='Invalid status'), 400

        db = get_db()
        cursor = db.execute(
            'UPDATE inquiries SET status = ? WHERE id = ?',
            (new_status, inquiry_id),
        )
        db.commit()
        if not cursor.rowcount:
            return jsonify(error='Not found'), 404
        return jsonify(success=True), 200

    @flask_app.delete('/api/admin/inquiries/<int:inquiry_id>')
    @require_auth
    def delete_inquiry(inquiry_id: int):
        db = get_db()
        cursor = db.execute('DELETE FROM inquiries WHERE id = ?', (inquiry_id,))
        db.commit()
        if not cursor.rowcount:
            return jsonify(error='Not found'), 404
        return jsonify(success=True), 200

    return flask_app


app = create_app()

if __name__ == '__main__':
    if not app.config['SECRET_KEY']:
        raise RuntimeError('Set SECRET_KEY in backend/.env')
    app.run(host='127.0.0.1', port=5000, debug=False)
