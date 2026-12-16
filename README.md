# Sweety: blood glucose tracker

## Run it
1. Create a database called `sweety` and run `server/schema.sql` on it.
2. Create `server/.env`:

       DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/sweety
       JWT_SECRET=a-long-random-string
       PORT=4000

3. In `server`: `npm install`, then `npm run dev`
4. In a second terminal, in `client`: `npm install`, then `npm run dev`
5. Open http://localhost:5173

## Tests
In `server`, run `npm test`.

## Assumptions and decisions
- "Today" uses the browser's timezone, so the future-date rule matches the user's clock.
- With only 4 slots, a 5th reading always collides with a slot. The "4 per day" check runs first.
- The database also enforces one reading per slot and the 40 to 600 range.
- Passwords are hashed with bcrypt and must be 8 to 72 characters.
- The login token lasts 7 days and is kept in localStorage for simplicity.
- "Monthly" means the whole month before the selected date.
- Edit and delete are on the daily report. Pick a date to change older readings.

## Not included
The optional bonus tasks.