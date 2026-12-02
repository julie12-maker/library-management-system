import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        if (res.status === 404) throw new Error('Book not found');
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        setBook(await res.json());
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [id]);

  return (
    <main className="page">
      <Link to="/" className="back-link">← Back to catalog</Link>

      {loading && <p className="status">Loading book...</p>}
      {error && <p className="status error">{error}</p>}

      {book && !loading && !error && (
        <article className="book-detail">
          <h1>{book.title}</h1>
          <p><strong>Author:</strong> {book.author}</p>
          <p><strong>Genre:</strong> {book.genre?.name}</p>
          <p><strong>ISBN:</strong> {book.isbn}</p>
          <p>
            <strong>Availability:</strong> {book.availableCopies} of{' '}
            {book.totalCopies} copies available
          </p>
        </article>
      )}
    </main>
  );
}
