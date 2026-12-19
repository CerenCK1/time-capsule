# TimeCapsule AI

**See how your mind grows.** A student answers one question twice, months apart. TimeCapsule AI shows which ideas changed and highlights the student's own words as evidence.

- **Team number** — Group 6
- **Team members** — [Egemen Özyürek](https://github.com/tegemenozyurek), [Umut Yılmaz](https://github.com/umutyilmaz7), Ceren Kaya
- **Live app URL** — [group6.gdgoncampusyu.com](http://group6.gdgoncampusyu.com)
- **Event** — GDG Agentic Hackathon, GDG on Campus Yaşar University

![Sign-in page with the opening capsule and one-click demo buttons](docs/ekranlar/giris.jpg)

## Screenshots

Students and answers are fictional. The reports were written by the real agent.

| Student dashboard | Locked capsule |
|---|---|
| ![Student dashboard with an opened capsule](docs/ekranlar/ogrenci-paneli.jpg) | ![Locked capsule with a countdown](docs/ekranlar/kilitli-kapsul.jpg) |
| **Answer form with a ready-made demo answer** | **Report with highlighted quotes** |
| ![Answer form filled in with a prepared answer](docs/ekranlar/hazir-cevap.jpg) | ![Report comparing the two answers](docs/ekranlar/rapor.jpg) |
| **How the agent prepared the report** | **Class summary for the teacher** |
| ![List of the agent's steps](docs/ekranlar/agent-adimlari.jpg) | ![Class averages and recurring misconceptions](docs/ekranlar/sinif-ozeti.jpg) |

![Teacher dashboard with three classes and scores waiting for review](docs/ekranlar/ogretmen-paneli.jpg)

<p align="center">
  <img src="docs/ekranlar/mobil-giris.jpg" width="30%" alt="Sign-in page on a phone">
  <img src="docs/ekranlar/mobil-panel.jpg" width="30%" alt="Student dashboard on a phone">
  <img src="docs/ekranlar/mobil-rapor.jpg" width="30%" alt="Report on a phone">
</p>

## Test / demo accounts

The interface is in Turkish. Use the one-click jury accounts on the sign-in page when available. No manual password entry is needed for these shortcuts.

| Role | Sign-in button | What to try on a seeded instance |
|---|---|---|
| Student | **Öğrenci olarak** | Open **İklim Değişikliği**. Once the capsule opens, submit a second explanation of global warming, watch the analysis steps and compare the two answers. |
| Teacher | **Öğretmen olarak** | Open **İklim Değişikliği** in **9-A**. Inspect participation, recurring misconceptions and individual reports. Compare Mert’s and Zeynep’s explanations of the ozone layer. Open a pending score to approve or correct it. |

Use a separate browser profile for each role. The student shortcut remembers its selection in that browser. The demo has three classes:

| Class | Subject | Join code | Capsules and what a jury student sees |
|---|---|---|---|
| 9-A | Geography | `IKLIM9` | İklim Değişikliği: ready for the second answer. Depremler: locked. |
| 10-B | Physics | `FIZIK10` | Serbest Düşme: missed, with three fictional reports for the teacher. |
| 11-A | Biology | `BIYO11` | Hücre Solunumu: waiting for the first answer. |

To skip typing, press **Hazır cevapla doldur** in the answer form. It fills in a prepared answer. You still send it yourself, and the agent analyzes it like any other answer.

A new student can join a class with its code. Only prepared accounts start with existing answers. A new member cannot submit a first answer after a capsule opens.

### Try the time jump and reset

With `DEMO_MODE=true`, open a locked capsule such as **Depremler** and select **Açılış gününe git**. This unlocks the second answer for that student only. A teacher can also use the same action on a locked student's row.

Wait for active analyses to finish before choosing **Baştan başla** on the dashboard.

- **Student reset** restores the prepared answers for that demo account and removes its later work in the demo classes.
- **Teacher reset** clears score corrections, review notes, approvals and suggestion decisions across all classes owned by that teacher. It keeps student responses and generated analyses.

## Problem and solution

A single grade can hide a persistent misconception, and comparing thirty pairs of answers by hand takes time. A teacher publishes a question, a learning outcome and a reopening date. Students answer again without seeing their first response, then receive an evidence-based comparison while the teacher sees where the class needs more practice.

## Status

These features are implemented in the repository. Demo controls require server configuration.

| Feature | State |
|---|---|
| Email/password and Google sign-in, Firebase token verification | Implemented |
| Class membership, capsule drafts, publishing and two timed submissions | Implemented |
| SQLite storage, analysis queue, retries and nine fictional student examples | Implemented |
| Live analysis steps, side-by-side answers, quote highlights and feedback | Implemented |
| Teacher dashboard, review list, class summary and student results | Implemented |
| Score approval, corrections and suggestion decisions | Implemented |
| Criterion chart, concept changes and analysis history | Implemented |
| Demo shortcuts, ready-made answers, early opening and reset | Implemented |
| Backup Gemini keys that take over when a key fails | Implemented |

## Agentic architecture

```mermaid
flowchart LR
  UI["React UI"] -->|sign in| FB["Firebase Authentication"]
  UI -->|ID token| API["Express API"]
  API --> DB[("SQLite")]
  API -->|second response| Q["Analysis queue"]
  Q --> AG["Agent loop"]
  AG <-->|choose tools| GM["Gemini"]
  AG --> T["Validated tools"]
  T <-->|structured assessment| GM
  T --> DB
```

**LLM provider and model** — Google Gemini via the Interactions API. The default is `gemini-helium`. The live app and the nine fictional reports use `gemini-3.1-flash-lite`, selected through `GEMINI_MODEL`.

### Multi-step flow and tools

1. The API saves the second answer and analysis record together. The queue starts the agent, which calls `get_capsule` and `get_responses`.
2. The agent uses `mark_unscorable` to assign zero for “I don’t know” and to leave off-topic responses unscored for teacher review. `extract_concepts` identifies concepts, relationships and supporting quotes.
3. `score_response` and `verify_score` independently assess conceptual knowledge, cause and effect, terminology and completeness. Neither sees the answer order. When scores differ by more than 15 points, the agent can call `resolve_dispute` for a third assessment or leave the decision to the teacher.
4. `compare_responses` computes changes. Only criteria with visible scores in both rounds contribute to the two averages. A change of at least 10 points in either direction counts as improvement or decline.
5. For a persistent misconception, `get_class_stats` supplies aggregate results from other completed reports for that capsule. The agent uses `suggest_follow_up` to propose an individual question or a class activity.
6. `save_analysis` checks that both answers have been assessed or marked unscorable, concepts extracted and a suggestion prepared. It commits the report in one transaction.

The server binds each tool to one analysis. Tools reject unexpected arguments, including student and capsule IDs. Code verifies quotes against the original answers and hides low-confidence scores from students until review. The model receives response text without account details or self-reported confidence. Each run keeps its own interaction history and records tool steps in SQLite.

## Tech stack and deployment

| Layer | Technology |
|---|---|
| Frontend | React, React Router, Vite, Tailwind CSS, Motion and Lucide |
| Backend | Node.js 22+, Express, Zod and the Google Gen AI SDK |
| Database | SQLite via better-sqlite3, stored on the application server |
| Authentication | Firebase Authentication and server-side ID token verification |
| Hosting | Team VM, nginx reverse proxy and systemd |
| Starter and development tools | create-vite React template, Claude Code, Codex and graphify |

## Run locally

Use Git, Node.js 22 or later and npm. From a fresh checkout:

```bash
git clone https://github.com/tegemenozyurek/time-capsule.git
cd time-capsule
npm ci
npm --prefix web ci
cp .env.example .env
cp web/.env.example web/.env
```

### Environment variables

Use the same Firebase project for both applications. Enable email/password and Google sign-in and authorize the development hostname.

| File | Variables | Purpose |
|---|---|---|
| `.env` | `FIREBASE_PROJECT_ID` | Verify Firebase tokens on the server. |
| `.env` | `GEMINI_API_KEY`, `GEMINI_BACKUP_KEYS`, `GEMINI_MODEL` | Run live analyses. Optional backup keys take over when the first one fails. Keep the keys on the server. |
| `.env` | `TEACHER_UIDS`, `DEMO_STUDENT_UIDS` | Comma-separated Firebase UIDs. Seeding requires at least one account per role, with no overlap. The first teacher owns the demo classes. |
| `.env` | `DB_PATH`, `PORT`, `HOST`, `NODE_ENV`, `DEMO_MODE` | SQLite path (default `data/app.db`), server settings and demo flag. Set `HOST=127.0.0.1` for local-only access. |
| `web/.env` | `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` | Firebase web app configuration. |
| `web/.env` | `VITE_DEMO_TEACHER`, `VITE_DEMO_STUDENTS` | Optional jury shortcuts. Use one `email:password` pair for the teacher and comma-separated pairs for students. |

All `VITE_*` values are public in the browser bundle. Use disposable jury accounts only. Keep real credentials and private accounts out of the bundle and Git.

### Seed and start

Create the Firebase accounts first, then put their UIDs in the backend configuration. The seed command creates three demo classes, four capsules and nine fictional students with paired answers. It preserves existing progress.

```bash
npm run seed
# Optional: run real Gemini analyses sequentially. Completed reports are skipped.
npm run seed -- --analyze
```

Run the seed analysis before starting the local server so both processes do not work on the same queue. It uses the configured Gemini quota. After a failed run, address the error and repeat the command.

Start the API and UI in separate terminals from the repository root.

```bash
npm run dev
```

```bash
npm run dev:web
```

Open [the local UI](http://localhost:5173). Vite forwards `/api` and `/health` to the backend. [API health](http://localhost:3000/health) reports database connectivity and whether an LLM client is configured. A true `llm` flag does not verify quota or model access.

| Command | Purpose |
|---|---|
| `npm test` | Run backend tests with in-memory databases and test doubles. No live Gemini key is required. |
| `npm --prefix web run lint` | Check frontend code. |
| `npm run build` | Build the UI into `web/dist`. |

## Project structure

```text
src/agent/    Gemini client, agent loop, tools, queue and example analyses
src/db/       SQLite schema, access checks, class statistics and demo data
src/domain/   Capsule timing, scoring, quote verification and report views
src/routes/   Express API endpoints
web/          React UI
test/         Node.js tests
deploy/       VM setup and deployment scripts
docs/         Product, architecture, API and agent documents in Turkish
```

Every `/api` route requires a Firebase ID token. The UI adds the bearer token through `apiFetch()`.

## Deployment

The deployment owner deploys from `main`. Keep server credentials outside the repository.

1. Copy `deploy/.env.example` to `deploy/.env`. Configure SSH access, the target directory and domain. Complete `web/.env` before building.
2. Run `./deploy/setup-server.sh` for initial setup and after service configuration changes.
3. Create a private `$APP_DIR/.env` on the server with permissions `600`. Preserve the service settings `HOST=127.0.0.1` and `DB_PATH=/var/lib/time-capsule/app.db`. The database must stay outside the synced application directory.
4. Run `./deploy/deploy.sh` locally. It builds the UI, syncs the application, installs production dependencies, restarts the service and checks `/health`.
5. To populate the server's demo database, run `DB_PATH=/var/lib/time-capsule/app.db npm run seed -- --analyze` from the server application directory with the required environment configured. Avoid concurrent analysis jobs during seeding.

## Known limitations

- This hackathon demo is for adults using fictional answers. Do not enter real student information. Free-text responses are sent to Gemini.
- The queue runs at most two analyses at once. Each run is limited to 14 turns and 120 seconds. API quotas and timeouts can interrupt analysis. Saved answers remain available for retry.
- Model judgments can vary. The report tracks change between two answers and cannot establish overall ability.
- The assigned hackathon URL uses HTTP. Use only disposable demo credentials. The jury shortcuts appear only when the demo accounts are configured at build time.

## Contributing

Choose a task from the [task plan](docs/gorevler/README.md), branch from the latest `main` and edit only the assigned files. Open a pull request with the task code in its title. Merge after checks and teammate review.

## Documentation

- [Project description](docs/proje-tanimi.md)
- [Architecture](docs/mimari.md)
- [Database and API](docs/veritabani-ve-api.md)
- [API examples](docs/api-ornekleri.md)
- [Agent design](docs/agent.md)
- [graphify](docs/graphify.md)
- [Hackathon participant guide](docs/katilimci-rehberi.md)
