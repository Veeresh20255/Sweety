export const SLOTS = {
  fasting: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function isDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

export function todayIn(timeZone) {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function validateReading({ date, slot, value } = {}, today) {
  const fail = (message) => { throw new HttpError(400, message); };

  if (value === undefined || value === null || String(value).trim() === '') {
    fail('Please enter a glucose value.');
  }
  const n = Number(value);
  if (!Number.isInteger(n)) fail('Value must be a whole number.');
  if (n < 40 || n > 600) fail('Value must be between 40 and 600 mg/dl.');
  if (!isDate(date)) fail('Please choose a valid date.');
  if (date > today) fail('Date cannot be in the future.');
  if (!Object.hasOwn(SLOTS, slot)) fail('Please choose a time slot.');

  return { date, slot, value: n };
}

export function checkDayLimits(takenSlots, slot) {
  if (takenSlots.length >= 4) {
    throw new HttpError(409, 'You can add only 4 readings per day.');
  }
  if (takenSlots.includes(slot)) {
    const article = slot === 'fasting' ? 'a' : 'an';
    throw new HttpError(409, `You already have ${article} ${SLOTS[slot]} reading for this date.`);
  }
}