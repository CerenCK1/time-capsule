# TimeCapsule AI

**See how your mind grows.** A student answers the same question twice, months apart. An AI agent compares the two answers and shows what changed, backed by quotes from the student's own sentences.

- **Team number:** Group 6
- **Team members:** Egemen, Umut, Ceren <!-- TODO: add full names before submission -->
- **Live app:** http://group6.gdgoncampusyu.com
- **Event:** GDG Agentic Hackathon, GDG on Campus Yaşar University

## Status

The project is being built during the hackathon. This table is updated before submission.

| Part | State |
|---|---|
| Sign-in and sign-up (email/password, Google), API token verification | Implemented |
| `GET /health` and `GET /api/me` | Implemented |
| Database, classes, capsules and responses | Planned |
| Agent analysis and progress report | Planned |
| Teacher review, class summary and demo mode | Planned |

The sections below describe the intended design. Work is split in the [task plan](docs/gorevler/README.md).

## Test / demo accounts

Not available yet. One teacher account and several student accounts for the jury will be listed here before submission, along with one-click demo sign-in buttons.

## Problem and solution

A grade shows what a student knew on exam day. It does not show how their thinking changed, or which misconception is still there months later. Comparing thirty pairs of answers against the same criteria by hand is not practical for a teacher.

1. A teacher publishes a question with an expected learning outcome and an opening date.
2. The student writes a first answer, which is then locked.
3. On the opening date the student answers again without seeing the first answer.
4. The agent compares both answers and prepares a report: new concepts, changed explanations and persistent misconceptions.
5. The teacher reviews any score the agent was unsure about and decides on its suggested follow-up.

Students are compared only with their own earlier answer, never ranked against each other.

## Agentic architecture

```mermaid
flowchart LR
  UI["React UI"] --> API["Express API"]
  UI -->|sign in| FB["Firebase Auth"]
  API --> DB[("SQLite")]
  API --> AG["Agent"]
  AG <-->|next step?| GM["Gemini"]
  AG --> T["Tools"]
  T --> GM
  T --> DB
```

The model chooses the next step. Code calculates the numbers and enforces the rules.

**Decisions the agent makes**

- Can this answer be scored, or is it "I don't know" or off topic?
- When two independent scorings disagree, should it score again or leave the decision to the teacher?
- Should it suggest a follow-up question for one student or a review activity for the whole class?

Two students' reports can therefore follow different paths, and each report lists the steps the agent took.

**Multi-step flow**

1. The student submits the second answer. The API saves it and queues an analysis.
2. The agent reads the capsule and both answers, then extracts concepts.
3. It scores each answer without knowing which came first, then verifies with a second independent scoring.
4. Code computes score differences and concept changes.
5. The agent checks class data when a misconception persists, and leaves one suggestion for the teacher.
6. It writes feedback and saves the report.

**Tools:** `get_capsule`, `get_responses`, `mark_unscorable`, `extract_concepts`, `score_response`, `verify_score`, `resolve_dispute`, `compare_responses`, `get_class_stats`, `suggest_follow_up`, `save_analysis`

**LLM provider / model:** Google Gemini, `gemini-helium`

**Guardrails:** every quote must appear in the student's answer, tools never accept student or capsule IDs, and low-confidence scores stay hidden from the student until the teacher reviews them. See [agent design](docs/agent.md).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, with React Router and Recharts planned |
| Backend | Node.js 22, Express |
| Database | SQLite, on the team's own server (planned) |
| Authentication | Firebase Authentication only. No Firestore, Hosting or Analytics. |
| Deployment | nginx and systemd on the team's VM |
| Starters and tools | `create-vite` React template, Claude Code, graphify |

## Run locally

Requires Git and Node.js 22 or later.

```bash
git clone https://github.com/tegemenozyurek/time-capsule.git
cd time-capsule
npm install
npm --prefix web install
cp .env.example .env
cp web/.env.example web/.env
```

Set `FIREBASE_PROJECT_ID` in `.env`, and fill in the Firebase web config in `web/.env`. Then start both servers in separate terminals:

```bash
npm run dev       # API: http://localhost:3000
```

```bash
npm run dev:web   # UI: http://localhost:5173
```

During development, the UI server forwards `/api` requests to the backend. To check the API, open http://localhost:3000/health.

| Command | Purpose |
|---|---|
| `npm test` | Run the backend tests |
| `npm run build` | Build the UI into `web/dist` |
| `npm --prefix web run lint` | Lint the UI |

### Environment variables

| Variable | Purpose |
|---|---|
| `PORT`, `HOST`, `NODE_ENV` | Server port, listen address and environment |
| `FIREBASE_PROJECT_ID` | Verifies ID tokens. No service account key is needed. |
| `DB_PATH` | SQLite file (planned) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Gemini access for the agent (planned) |
| `DEMO_MODE`, `TEACHER_UIDS`, `DEMO_STUDENT_UIDS` | Demo mode and seed accounts (planned) |
| `VITE_FIREBASE_*` in `web/.env` | Firebase web config, read when the UI is built |

Never commit `.env` files. When you add a variable, update the matching `.env.example`.

## Project structure

```text
src/      Express app and Firebase token verification
web/      React UI
test/     Backend tests (node:test)
deploy/   Server setup and deploy scripts
docs/     Product, architecture, API and agent documents (Turkish)
```

Every `/api` route requires an `Authorization: Bearer <Firebase ID token>` header. In the UI, `apiFetch()` adds it.

## Contributing

1. Pick your task in the [task plan](docs/gorevler/README.md) and edit only the files it lists.
2. Branch from an up-to-date `main`, for example `feature/e4-hesap-ve-sinif`.
3. Open a pull request to `main` with the task code in its title, for example `[E4] Account and class API`.
4. Merge once CI passes and a teammate has looked at it.

## Deployment

Only deploy from `main`. Server credentials are shared privately and never stored in the repository.

1. Run `cp deploy/.env.example deploy/.env` and fill in the values. Your SSH key must be authorized on the server, and `web/.env` must be complete because the UI is built on your machine.
2. Run `./deploy/setup-server.sh` for the first setup, and again whenever the service configuration changes.
3. Create `$APP_DIR/.env` on the server by hand with the secrets, and protect it with `chmod 600`. Do not copy `.env.example` as is: its `HOST=0.0.0.0` would expose the app without nginx.
4. Deploy:

   ```bash
   ./deploy/deploy.sh
   ```

The script builds the UI, syncs the code, restarts the service and checks `/health`. The service is configured to keep its database in `/var/lib/time-capsule`, outside the synced folder.

The school Wi-Fi blocks SSH and the server's domain, so use a mobile hotspot.

## Known limitations

- The features marked as planned above are not available yet.
- The demo is meant for adults using fictional student data. The Gemini API terms do not allow apps aimed at users under 18, so real high school use would need a different provider.
- Scores show relative change between two answers. They are not an absolute measure of ability.
- The live site uses HTTP, which the hackathon rules allow.

## Documentation

The detailed documents are in Turkish.

- [Task plan](docs/gorevler/README.md)
- [Project description](docs/proje-tanimi.md)
- [Architecture](docs/mimari.md)
- [Database and API](docs/veritabani-ve-api.md)
- [Agent](docs/agent.md)
- [graphify](docs/graphify.md)
- [Hackathon participant guide](docs/katilimci-rehberi.md)
