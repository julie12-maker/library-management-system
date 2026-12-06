import { useEffect, useState } from 'react';
import { getToken } from '../../auth.js';

const API_URL = import.meta.env.VITE_API_URL;

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_URL}/bookings`, {
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        setBookings(await res.json());
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  return (
    <main className="page">
      <h1>All Bookings</h1>
      {error && <p className="status error">{error}</p>}
      {bookings.length === 0 ? (
        <p className="status">No bookings.</p>
      ) : (
        <ul className="simple-list">
          {bookings.map((b) => (
            <li key={b.id}>
              <span>
                <strong>{b.space.name}</strong>:{' '}
                {new Date(b.startTime).toLocaleString()} to{' '}
                {new Date(b.endTime).toLocaleTimeString()} by {b.user.name} (
                {b.status})
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
