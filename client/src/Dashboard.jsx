import { useEffect, useState } from 'react';
import { api } from './api.js';
import ReadingForm, { SLOTS } from './ReadingForm.jsx';
import ReadingsChart from './ReadingsChart.jsx';

const REPORTS = { daily: 'Daily', 'month-to-date': 'Month to date', monthly: 'Previous month' };

export default function Dashboard({ session, onLogout }) {
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
  const [date, setDate] = useState(today);
  const [reports, setReports] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // change it to reload reports

  const call = (path, options) =>
    api(path, { ...options, token: session.token, onExpired: onLogout });

  useEffect(() => {
    let stale = false;
    setReports(null);
    setError('');
    Promise.all(Object.keys(REPORTS).map((type) => call(`/reports/${type}?date=${date}`)))
      .then((data) => !stale && setReports(data))
      .catch((err) => !stale && setError(err.message));
    return () => { stale = true; };
  }, [date, version]);

  async function save({ id, ...body }) {
    await call(id ? `/readings/${id}` : '/readings', { method: id ? 'PUT' : 'POST', body });
    setEditing(null);
    setDate(body.date);
    setVersion((v) => v + 1);
  }

  async function remove(id) {
    if (!window.confirm('Delete this reading?')) return;
    try {
      await call(`/readings/${id}`, { method: 'DELETE' });
      setEditing(null);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <header>
        <h1>Hello, {session.user.name}</h1>
        <button className="secondary" onClick={onLogout}>Log out</button>
      </header>

      <ReadingForm
        key={editing?.id ?? 'new'}
        initial={editing ?? { date, slot: 'fasting', value: '' }}
        today={today}
        onSave={save}
        onCancel={() => setEditing(null)}
      />

      <label>
        Show reports for
        <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
      </label>
      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
      {!reports && !error && <p>Loading…</p>}
      <ReadingsChart key={`${date}-${version}`} date={date} call={call} />

      {reports && Object.values(REPORTS).map((title, i) => {
        const r = reports[i];
        return (
          <section key={title}>
            <h2>{title}</h2>
            <p className="muted">{r.from === r.to ? r.from : `${r.from} to ${r.to}`}</p>
            {r.count === 0 ? (
              <p>No readings yet for this period.</p>
            ) : (
              <div className="stats">
                <div>Highest<strong>{r.highest}</strong></div>
                <div>Lowest<strong>{r.lowest}</strong></div>
                <div>Average<strong>{r.average.toFixed(1)}</strong></div>
                <div>Readings<strong>{r.count}</strong></div>
              </div>
            )}
            {r.readings?.length > 0 && (
              <ul>
                {r.readings.map((x) => (
                  <li key={x.id}>
                    <span>{SLOTS[x.slot]}</span>
                    <strong>{x.value} mg/dl</strong>
                    <button className="secondary" onClick={() => setEditing(x)}>Edit</button>
                    <button className="secondary" onClick={() => remove(x.id)}>Delete</button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </main>
  );
}