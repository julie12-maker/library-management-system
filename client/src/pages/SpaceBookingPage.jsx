import { useState } from 'react';

const SPACES = [
  'Study Room A',
  'Study Room B',
  'Group Discussion Room',
  'Computer Lab',
  'Quiet Reading Hall',
];

const today = new Date().toISOString().split('T')[0];
const EMPTY_FORM = { space: '', date: '', startTime: '', endTime: '' };

export default function SpaceBookingPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [confirmation, setConfirmation] = useState(null);


  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (form.endTime <= form.startTime) {
      setError('End time must be after start time.');
      return;
    }

    setConfirmation(form);
    setForm(EMPTY_FORM);
  }

  return (
    <main className="page auth-page">
      <h1>Book a Space</h1>

      {confirmation && (
        <div className="confirmation">
          <p>
            <strong>Request received.</strong> {confirmation.space} on{' '}
            {confirmation.date}, {confirmation.startTime} to{' '}
            {confirmation.endTime}.
          </p>
        </div>
      )}

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Space
          <select name="space" value={form.space} onChange={handleChange} required>
            <option value="">Select a space</option>
            {SPACES.map((s) => (
              <option key={s} value={s}>
                {s}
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

        <button type="submit" className="primary-button">
          Book space
        </button>
      </form>
    </main>
  );
}
