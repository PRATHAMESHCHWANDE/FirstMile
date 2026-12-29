import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, RefreshCw, Trash2 } from 'lucide-react';
import Brand from '../components/Brand';
import {
  adminLogin,
  deleteInquiry,
  fetchInquiries,
  updateInquiryStatus,
} from '../services/api';

const TOKEN_STORAGE_KEY = 'fm_token';

export default function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_STORAGE_KEY) || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rows, setRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleAuthFailure = useCallback((err) => {
    if (err.status === 401) {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      setToken('');
      setRows([]);
    }
    setError(err.message || 'An error occurred.');
  }, []);

  const loadInquiries = useCallback(async () => {
    if (!token) return;
    setBusy(true);
    setError('');
    try {
      const data = await fetchInquiries(token, statusFilter);
      setRows(data.inquiries || []);
    } catch (err) {
      handleAuthFailure(err);
    } finally {
      setBusy(false);
    }
  }, [token, statusFilter, handleAuthFailure]);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  async function handleLogin(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await adminLogin(username, password);
      sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setPassword('');
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusChange(id, nextStatus) {
    setError('');
    try {
      await updateInquiryStatus(token, id, nextStatus);
      await loadInquiries();
    } catch (err) {
      handleAuthFailure(err);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this inquiry?')) return;
    setError('');
    try {
      await deleteInquiry(token, id);
      await loadInquiries();
    } catch (err) {
      handleAuthFailure(err);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken('');
    setRows([]);
    setError('');
  }

  return (
    <main className="admin">
      <Brand />
      <Link to="/">Back to website</Link>

      {!token ? (
        <form className="form login" onSubmit={handleLogin}>
          <h2>Admin sign in</h2>
          <label>
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </label>
          <button type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          {error && <p className="status-error">{error}</p>}
        </form>
      ) : (
        <>
          <div className="adminbar">
            <h2>Buyer enquiries</h2>
            <button type="button" onClick={handleLogout}>
              <LogOut size={16} /> Sign out
            </button>
          </div>

          <div className="admin-controls">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All enquiries</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="closed">Closed</option>
            </select>
            <button type="button" onClick={loadInquiries} disabled={busy}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>

          {error && <p className="status-error">{error}</p>}

          {rows.length === 0 && !busy ? (
            <p>No enquiries found.</p>
          ) : (
            rows.map((inquiry) => (
              <article className="row" key={inquiry.id}>
                <b>
                  {inquiry.name} · {inquiry.email}
                </b>
                <p>
                  {inquiry.company ? `${inquiry.company} · ` : ''}
                  {inquiry.country} · {inquiry.product}
                  {inquiry.quantity ? ` · ${inquiry.quantity}` : ''}
                </p>
                <p>{inquiry.message}</p>
                <select
                  value={inquiry.status}
                  onChange={(e) => handleStatusChange(inquiry.id, e.target.value)}
                  aria-label={`Status for ${inquiry.name}`}
                >
                  <option value="new">new</option>
                  <option value="contacted">contacted</option>
                  <option value="closed">closed</option>
                </select>
                <button type="button" onClick={() => handleDelete(inquiry.id)}>
                  <Trash2 size={16} /> Delete
                </button>
              </article>
            ))
          )}
        </>
      )}
    </main>
  );
}
