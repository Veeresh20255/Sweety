import test from 'node:test';
import assert from 'node:assert/strict';
import { validateReading, checkDayLimits } from '../src/validation.js';
import { reportRange, summarize } from '../src/reports.js';
import { createApp } from '../src/app.js';

const today = '2026-10-15';
const reading = (extra) => ({ date: today, slot: 'fasting', value: 100, ...extra });

test('value and date rules', () => {
  assert.throws(() => validateReading(reading({ value: '' }), today), /Please enter/);
  assert.throws(() => validateReading(reading({ value: 39 }), today), /between 40 and 600/);
  assert.throws(() => validateReading(reading({ value: 601 }), today), /between 40 and 600/);
  assert.throws(() => validateReading(reading({ date: '2026-10-16' }), today), /future/);
  assert.equal(validateReading(reading({ value: '40' }), today).value, 40);
});

test('slot and daily limits', () => {
  assert.throws(() => checkDayLimits(['after_lunch'], 'after_lunch'), /already have/);
  const full = ['fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];
  assert.throws(() => checkDayLimits(full, 'fasting'), /only 4/);
});

test('report date ranges', () => {
  assert.deepEqual(reportRange('month-to-date', today), { from: '2026-10-01', to: today });
  assert.deepEqual(reportRange('monthly', today), { from: '2026-09-01', to: '2026-09-30' });
  assert.deepEqual(reportRange('monthly', '2027-01-31'), { from: '2026-12-01', to: '2026-12-31' });
});

test('average is rounded and empty data is handled', () => {
  assert.equal(summarize([100, 101, 101]).average, 100.7);
  assert.equal(summarize([]).count, 0);
});

test('readings require a login', async () => {
  const server = createApp({}, 'test-secret').listen(0);
  const res = await fetch(`http://localhost:${server.address().port}/api/readings`);
  server.close();
  assert.equal(res.status, 401);
});