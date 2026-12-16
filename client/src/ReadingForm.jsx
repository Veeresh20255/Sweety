import { useState } from 'react';

export const SLOTS = {
  fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

export default function ReadingForm({ initial, today, onSave, onCancel }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  async function submit(e) {
    e.preventDefault();
    try {
      await onSave(form);
      setError('');
      setForm({ ...form, value: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h2>{initial.id ? 'Edit reading' : 'Add a reading'}</h2>
      <p><label>Date <input type="date" max={today} {...field('date')} /></label></p>
      <p>
        <label>Time slot{' '}
          <select {...field('slot')}>
            {Object.entries(SLOTS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
      </p>
      <p><label>Glucose (mg/dl) <input inputMode="numeric" {...field('value')} /></label></p>
      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
      <button>{initial.id ? 'Save changes' : 'Add reading'}</button>
      {initial.id && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}