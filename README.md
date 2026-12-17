# Sweety: blood glucose tracker

Sweety lets a diabetes patient record up to 4 blood glucose readings a day and view daily and monthly reports.

**Tech stack:** React (Vite), Node.js, Express and PostgreSQL

## Features
- Sign up and log in, with passwords hashed using bcrypt
- Add, view, edit and delete your own readings
- Daily, month-to-date and previous month reports: highest, lowest, average and count
- Clear validation messages
- Bonus: monthly line chart and pagination on `GET /api/readings`

## Getting started
You need Node.js 20.6 or newer and PostgreSQL.

**1. Set up the database**

Create a database called `sweety` and run `server/schema.sql` on it.

**2. Start the server**

Copy `server/.env.example` to `server/.env` and fill in your values. Then:

```bash
cd server
npm install
npm run dev
```

**3. Start the client** (in a second terminal)

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## Demo user
In `server`, run `npm run seed` to create sample readings. It resets the demo user's readings each time.

- Email: `demo@sweety.test`
- Password: `demo12345`

This account is for local testing only.

## Tests
In `server`, run `npm test`.

## API
All reading and report routes need the header `Authorization: Bearer <token>`.

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET, POST | `/api/readings` | List and add readings |
| PUT, DELETE | `/api/readings/:id` | Edit and delete a reading |
| GET | `/api/reports/:type?date=YYYY-MM-DD` | `daily`, `month-to-date` or `monthly` report |

Use `?page=1&limit=20` on `GET /api/readings` for one page. Without it, all readings are returned.

## Notes

### Assumptions and decisions
- "Today" follows the browser's timezone, so the future-date rule matches the user's clock.
- A day has 4 slots with one reading each. The "4 per day" check runs before the duplicate slot check.
- The database also enforces one reading per slot and the 40 to 600 range.
- Passwords must be 8 to 72 characters.
- "Monthly" means the whole month before the selected date.
- Edit and delete are on the daily report. Pick a date to change older readings.
- The login token lasts 7 days and is kept in localStorage for simplicity.

### What I'd improve with more time
- Store the token in an httpOnly cookie and limit repeated login attempts.
- Add API tests against a test database, including access between users.
- Add frontend tests for the reading form.
- Add Docker Compose for one-command setup.
- Add page controls in the UI and load only the chart's month.

### Not included
Docker, frontend tests, Redis caching, BullMQ jobs and the doctor role.