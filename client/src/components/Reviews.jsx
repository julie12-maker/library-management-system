import { useCallback, useEffect, useState } from 'react';
import { getToken } from '../auth.js';

const API_URL = import.meta.env.VITE_API_URL;

function Stars({ value }) {
  return (
    <span aria-label={`${value} out of 5`} className="stars">
      {'★'.repeat(value)}
      {'☆'.repeat(5 - value)}
    </span>
  );
}

export default function Reviews({ bookId }) {
  const [data, setData] = useState({ reviews: [], count: 0, average: 0 });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/books/${bookId}/reviews`);
      if (res.ok) setData(await res.json());
    } catch {
      // reviews are optional on the page
    }
  }, [bookId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/books/${bookId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ rating: Number(rating), comment: comment || undefined }),
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(Array.isArray(body.message) ? body.message.join(', ') : body.message);
      }
      setComment('');
      setRating(5);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="reviews">
      <h2>
        Reviews{' '}
        {data.count > 0 && (
          <small>
            <Stars value={Math.round(data.average)} /> {data.average} ({data.count})
          </small>
        )}
      </h2>

      {getToken() ? (
        <form className="form" onSubmit={handleSubmit}>
          <label>
            Rating
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} star{n > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </label>
          <label>
            Comment (optional)
            <input
              value={comment}
              maxLength={500}
              onChange={(e) => setComment(e.target.value)}
            />
          </label>
          {error && <p className="status error">{error}</p>}
          <button type="submit" className="primary-button" disabled={submitting}>
            {submitting ? 'Posting...' : 'Post review'}
          </button>
        </form>
      ) : (
        <p className="status">Log in to leave a review.</p>
      )}

      {data.reviews.length === 0 ? (
        <p className="status">No reviews yet.</p>
      ) : (
        <ul className="simple-list">
          {data.reviews.map((r) => (
            <li key={r.id}>
              <span>
                <Stars value={r.rating} /> <strong>{r.user.name}</strong>
                {r.comment && `: ${r.comment}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
