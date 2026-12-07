# Zero-Supabase Live RSVP Setup — Keller & Julia

1. Create a blank **Google Sheet** (e.g. `Keller & Julia — RSVPs`).
2. Click **Extensions → Apps Script**, delete the default code, and paste `rsvp-backend/Code.gs`.
3. Open **Project Settings** (gear icon) → **Script Properties → Add script property**:
   - `SALON_PASSWORD` → your chosen private password for `replies.html`
   - `NOTIFY_EMAIL` *(optional)* → email address for instant RSVP alerts (e.g. Ecaterina Events or the couple)
4. Click **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the Web App URL (`https://script.google.com/macros/s/.../exec`) and paste it into `const RSVP_API_URL = "...";` at the top of `main.js` and `replies.js`.
