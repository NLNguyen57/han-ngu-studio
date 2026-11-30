# Hán Ngữ Studio (`C:\tiengtrung`) — Project Rules

- First step when working in this repository: read `PROJECT_STATE.md` (`C:\tiengtrung\PROJECT_STATE.md`).
- **Stack:** Node.js v24 built-ins only (`node:http`, `node:sqlite`, `node:crypto`, native `fetch`) + vanilla ES modules in `public/`. Do NOT add external npm dependencies unless explicitly asked.
- **Dual Database Support:** Every schema change in `src/db.js` must support both Local SQLite (`node:sqlite`) and Turso Cloud HTTP (`src/dbAdapter.js`): inspect columns via `PRAGMA table_info(...)` before `ALTER TABLE`, use positional `?` placeholders, pass `null` (never `undefined`), and preserve all user tables (`users`, `user_vocab`, `user_grammar`, `study_sessions`, `recordings`, `news_articles`, `dictation_videos`, `user_video_dictation`, `access_logs`, `daily_traffic`, `invite_codes`).
- **5-Book Curriculum Mapping (`hsk_1_4b_v2`):**
  - `hsk_level: 1` -> HSK 1 (`hsk-course-1.pdf`, Bài 1–15)
  - `hsk_level: 2` -> HSK 2 (`hsk-course-2.pdf`, Bài 1–15)
  - `hsk_level: 3` -> HSK 3 (`hsk-course-3.pdf`, Bài 1–20)
  - `hsk_level: 4` -> HSK 4A (`hsk-course-4a.pdf`, Bài 1–10)
  - `hsk_level: 5` -> HSK 4B (`hsk-course-4b.pdf`, Bài 11–20)
  - Frontend views must use `BOOK_LEVELS` / `bookLabel()` from `public/js/app.js` (never label level 5 as "HSK 5").
- **Security & Admin Control:** Keep `GET /api/health` and authenticated `admin` APIs (`/api/admin/*`) exempt from API rate limiting; never commit `data/` or `*.db`.
- **Verification:** Run `node --check` on all `.js` files and test endpoints against `/api/health` (`http://localhost:3456`) after changes.
