import { useCallback, useEffect, useState } from 'react';
import { getToken } from '../auth.js';

const API_URL = import.meta.env.VITE_API_URL;
const EMPTY_FORM = { spaceId: '', date: '', startTime: '', endTime: '' };
const today = new Date().toISOString().split('T')[0];

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
  };
}

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadBookings = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/bookings/mine`, {
        headers: authHeaders(),
      });
      if (res.ok) setBookings(await res.json());
    } catch {
      // optional list
    }
  }, []);

  useEffect(() => {
    async function loadSpaces() {
      try {
        const res = await fetch(`${API_URL}/bookings/spaces`, {
          headers: authHeaders(),
        });
        if (res.ok) setSpaces(await res.json());
      } catch {
        setError('Could not load spaces.');
      }
    }
    loadSpaces();
    loadBookings();
  }, [loadBookings]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (form.endTime <= form.startTime) {
      setError('End time must be after start time.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          spaceId: Number(form.spaceId),
          startTime: new Date(`${form.date}T${form.startTime}`).toISOString(),
          endTime: new Date(`${form.date}T${form.endTime}`).toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          Array.isArray(data.message) ? data.message.join(', ') : data.message,
        );
      }
      setMessage(`Booked ${data.space.name} on ${form.date}.`);
      setForm(EMPTY_FORM);
      loadBookings();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page auth-page">
      <h1>Book a Space</h1>

      {message && <div className="confirmation">{message}</div>}

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Space
          <select
            name="spaceId"
            value={form.spaceId}
            onChange={handleChange}
            required
          >
            <option value="">Select a space</option>
            {spaces.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (capacity {s.capacity})
              </option>
            ))}
          </select>
        </label>

        <label>
          Date
          <input
            type="date"
            name="date"
            min={today}
            value={form.date}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Start time
          <input
            type="time"
            name="startTime"
            value={form.startTime}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          End time
          <input
            type="time"
            name="endTime"
            value={form.endTime}
            onChange={handleChange}
            required
          />
        </label>

        {error && <p className="status error">{error}</p>}

        <button type="submit" className="primary-button" disabled={submitting}>
          {submitting ? 'Booking...' : 'Book space'}
        </button>
      </form>

      <h2>My bookings</h2>
      {bookings.length === 0 ? (
        <p className="status">No bookings yet.</p>
      ) : (
        <ul className="simple-list">
          {bookings.map((b) => (
            <li key={b.id}>
              <span>
                {b.space.name}: {new Date(b.startTime).toLocaleString()} to{' '}
                {new Date(b.endTime).toLocaleTimeString()} ({b.status})
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
