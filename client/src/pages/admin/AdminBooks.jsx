import { useCallback, useEffect, useState } from 'react';
import { getToken } from '../../auth.js';

const API_URL = import.meta.env.VITE_API_URL;
const EMPTY = { title: '', author: '', isbn: '', totalCopies: 1, genreId: '' };

function headers() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };
}

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    const res = await fetch(`${API_URL}/books?limit=100`);
    if (res.ok) setBooks((await res.json()).data);
  }, []);

  useEffect(() => {
    load();
    fetch(`${API_URL}/genres`)
      .then((r) => r.json())
      .then(setGenres)
      .catch(() => setGenres([]));
  }, [load]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function send(url, method, body) {
    setError(null);
    setMessage(null);
    const res = await fetch(url, {
      method,
      headers: headers(),
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) {
      setError(Array.isArray(data.message) ? data.message.join(', ') : data.message);
      return false;
    }
    return true;
  }

  async function handleCreate(e) {
    e.preventDefault();
    const ok = await send(`${API_URL}/books`, 'POST', {
      ...form,
      totalCopies: Number(form.totalCopies),
      genreId: Number(form.genreId),
    });
    if (ok) {
      setMessage('Book added.');
      setForm(EMPTY);
      load();
    }
  }

  async function handleEditCopies(book) {
    const value = window.prompt(`New total copies for "${book.title}"`, book.totalCopies);
    if (value === null) return;
    const ok = await send(`${API_URL}/books/${book.id}`, 'PATCH', {
      totalCopies: Number(value),
    });
    if (ok) {
      setMessage('Book updated.');
      load();
    }
  }

  async function handleDelete(book) {
    if (!window.confirm(`Delete "${book.title}"?`)) return;
    const ok = await send(`${API_URL}/books/${book.id}`, 'DELETE');
    if (ok) {
      setMessage('Book deleted.');
      load();
    }
  }

  return (
    <main className="page">
      <h1>Manage Books</h1>
      {message && <div className="confirmation">{message}</div>}
      {error && <p className="status error">{error}</p>}

      <form className="form" onSubmit={handleCreate}>
        <label>
          Title
          <input name="title" value={form.title} onChange={handleChange} required />
        </label>
        <label>
          Author
          <input name="author" value={form.author} onChange={handleChange} required />
        </label>
        <label>
          ISBN
          <input name="isbn" value={form.isbn} onChange={handleChange} required />
        </label>
        <label>
          Total copies
          <input
            type="number"
            min="1"
            name="totalCopies"
            value={form.totalCopies}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Genre
          <select name="genreId" value={form.genreId} onChange={handleChange} required>
            <option value="">Select a genre</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="primary-button">Add book</button>
      </form>

      <h2>All books ({books.length})</h2>
      <ul className="simple-list">
        {books.map((b) => (
          <li key={b.id}>
            <span>
              <strong>{b.title}</strong> by {b.author}: {b.availableCopies} of{' '}
              {b.totalCopies} available
            </span>
            <span>
              <button type="button" className="nav-button" onClick={() => handleEditCopies(b)}>
                Edit copies
              </button>{' '}
              <button type="button" className="nav-button" onClick={() => handleDelete(b)}>
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
