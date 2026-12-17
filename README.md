# Sweety: blood glucose tracker

A web app where a diabetes patient records up to 4 blood glucose readings a day and views daily and monthly reports.

Built with React (Vite), Node.js, Express and PostgreSQL.

## Features
- Sign up and log in, with passwords hashed using bcrypt
- Add, view, edit and delete your own readings
- Daily, month-to-date and previous month reports
- Line chart of readings over the month (bonus)
- Pagination on `GET /api/readings` (bonus)

## Run it
You need Node 20.6+ and PostgreSQL.

1. Create a database called `sweety` and run `server/schema.sql` on it.
2. Copy `server/.env.example` to `server/.env` and fill in your values.
3. In `server`: `npm install`, then `npm run dev`
4. In a second terminal, in `client`: `npm install`, then `npm run dev`
5. Open http://localhost:5173

## Tests
In `server`, run `npm test`.

## API
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in |
| GET, POST | /api/readings | List and add readings |
| PUT, DELETE | /api/readings/:id | Edit and delete a reading |
| GET | /api/reports/:type?date=YYYY-MM-DD | `daily`, `month-to-date` or `monthly` |

`GET /api/readings?page=1&limit=20` returns one page. Without these, it returns all readings, which the chart uses.

## Assumptions and decisions
- "Today" uses the browser's timezone, so the future-date rule matches the user's clock.
- With only 4 slots, a 5th reading always collides with a slot. The "4 per day" check runs first.
- The database also enforces one reading per slot and the 40 to 600 range.
- Passwords must be 8 to 72 characters.
- The login token lasts 7 days and is kept in localStorage for simplicity.
- "Monthly" means the whole month before the selected date.
- Edit and delete are on the daily report. Pick a date to change older readings.

## Not included
Docker, frontend tests, Redis caching, BullMQ jobs and the doctor role.