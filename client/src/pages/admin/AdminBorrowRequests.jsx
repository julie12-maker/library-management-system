import { useCallback, useEffect, useState } from 'react';
import { getToken } from '../../auth.js';

const API_URL = import.meta.env.VITE_API_URL;

export default function AdminBorrowRequests() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/borrow-requests`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setRequests(await res.json());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id, status) {
    setError(null);
    const res = await fetch(`${API_URL}/borrow-requests/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.message);
      return;
    }
    load();
  }

  return (
    <main className="page">
      <h1>Borrow Requests</h1>
      {error && <p className="status error">{error}</p>}
      {requests.length === 0 ? (
        <p className="status">No borrow requests.</p>
      ) : (
        <ul className="simple-list">
          {requests.map((r) => (
            <li key={r.id}>
              <span>
                <strong>{r.book.title}</strong> for {r.user.name} (
                {r.user.email}): {r.status}
                {r.fineAmount > 0 && `, fine ${r.fineAmount}`}
              </span>
              <span>
                {r.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      className="nav-button"
                      onClick={() => setStatus(r.id, 'APPROVED')}
                    >
                      Approve
                    </button>{' '}
                    <button
                      type="button"
                      className="nav-button"
                      onClick={() => setStatus(r.id, 'REJECTED')}
                    >
                      Reject
                    </button>
                  </>
                )}
                {r.status === 'APPROVED' && (
                  <button
                    type="button"
                    className="nav-button"
                    onClick={() => setStatus(r.id, 'RETURNED')}
                  >
                    Mark returned
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
