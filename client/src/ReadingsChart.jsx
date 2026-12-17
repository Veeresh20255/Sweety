import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { SLOTS } from './ReadingForm.jsx';

const COLORS = { fasting: '#5b2a91', after_breakfast: '#d97706', after_lunch: '#0f766e', after_dinner: '#be185d' };

export default function ReadingsChart({ date, call }) {
  const [readings, setReadings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    call('/readings').then(setReadings).catch((err) => setError(err.message));
  }, []);

  // one row per day, for example { day: '16', fasting: 110, after_lunch: 140 }
  const days = {};
  readings
    .filter((r) => r.date.startsWith(date.slice(0, 7)) && r.date <= date)
    .forEach((r) => {
      days[r.date] ??= { day: r.date.slice(8) };
      days[r.date][r.slot] = r.value;
    });
  const data = Object.keys(days).sort().map((key) => days[key]);

  return (
    <section>
      <h2>Readings this month (mg/dl)</h2>
      {error && <p role="alert">{error}</p>}
      {!error && data.length === 0 ? (
        <p>No readings to chart yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data}>
            <XAxis dataKey="day" />
            <YAxis width={40} />
            <Tooltip />
            <Legend />
            {Object.entries(SLOTS).map(([slot, label]) => (
              <Line key={slot} dataKey={slot} name={label} stroke={COLORS[slot]} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}