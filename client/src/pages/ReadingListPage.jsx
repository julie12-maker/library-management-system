import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { getToken } from '../auth.js';

const API_URL = import.meta.env.VITE_API_URL;

export default function ReadingListPage() {
  const { list, dispatch } = useReadingList();
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadRequests = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/borrow-requests/mine`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setRequests(await res.json());
    } catch {
      // the list is optional; ignore network errors here
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  async function submitRequests() {
    setError(null);
    setMessage(null);
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ bookIds: list.map((b) => b.id) }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          Array.isArray(data.message) ? data.message.join(', ') : data.message,
        );
      }
      dispatch({ type: 'CLEAR_LIST' });
      setMessage(`Submitted ${data.length} borrow request(s).`);
      loadRequests();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page">
      <h1>My Reading List</h1>

      {message && <div className="confirmation">{message}</div>}
      {error && <p className="status error">{error}</p>}

      {list.length === 0 ? (
        <p className="status">
          Your reading list is empty. <Link to="/">Browse the catalog</Link>.
        </p>
      ) : (
        <>
          <ul className="simple-list">
            {list.map((book) => (
              <li key={book.id}>
                <span>
                  <Link to={`/books/${book.id}`}>{book.title}</Link> by{' '}
                  {book.author}
                </span>
                <button
                  type="button"
                  className="nav-button"
                  onClick={() =>
                    dispatch({ type: 'REMOVE_BOOK', payload: book.id })
                  }
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="primary-button"
            onClick={submitRequests}
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Request to borrow all'}
          </button>
        </>
      )}

      <h2>My borrow requests</h2>
      {requests.length === 0 ? (
        <p className="status">No borrow requests yet.</p>
      ) : (
        <ul className="simple-list">
          {requests.map((r) => (
            <li key={r.id}>
              <span>
                {r.book.title}: <strong>{r.status}</strong>
                {r.dueDate && ` (due ${new Date(r.dueDate).toLocaleDateString()})`}
                {r.fineAmount > 0 && ` Fine: ${r.fineAmount}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
