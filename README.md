# Living Systems V6 — Signature Edition

An interactive engineering portfolio for Akshat Aswal. Native HTML, CSS, JavaScript modules, Canvas and SVG; no external npm dependencies. Updated V6.1 with eleven public projects, including TaskForge, AtlasDB, GateFlow and LedgerCore. Existing résumé, project artwork, sculpture, animated background, search and three engineering experiments retained.

## Start locally (Node.js 20+)

```sh
npm run dev
```

Open http://localhost:5173. No npm install required. `npm run check` runs automated tests, rebuilds `dist`, and runs the static audit. `npm run preview` serves the built version.

## V6 features

- Eleven project-specific accent palettes, atmospheric background tint and artwork reveals; artwork opens in a native modal.
- Interactive architecture explorer: inspect each of four components and execute an illustrative local trace with a success or failure scenario. These simulations do not call or mutate actual project backends.
- Recruiter mode: compact profile, skills, experience, education, all public projects and direct résumé/contact links. Motion pauses on entry; previous pause preference is restored on exit.
- Evidence-based conversational assistant, with local retrieval fallback and an optional server-side Groq integration. Answers link to curated public evidence. The generative model can still make errors; references are supporting records, not proof that every generated claim is correct.
- Public GitHub activity: user-initiated requests for the eleven listed repositories only. Public status and repository identity must match before display. Shows primary language, stars and last push time; caches successful/partial results in memory for five minutes. No token, private repo enumeration or fabricated counts. GitHub may rate-limit requests or a repository may be unavailable.
- Optional command terminal, command history and autocomplete, artwork zoom, keyboard navigation, progress indicator and scroll-reactive typography. Native pointer cursor remains accessible.
- Existing light/dark themes and global pause; reduced-motion preference respected by ambient motion, sculpture and added effects.

### Keyboard shortcuts

- `Ctrl/Cmd + K` — existing keyword search.
- `Ctrl/Cmd + Shift + L` — terminal (can also open via the footer).
- `Alt + Left/Right` — previous/next project, when not typing or using a dialog. Browser navigation shortcut is intentionally intercepted while in immersive mode.
- `Esc` — close modal or mobile navigation.
- Terminal: `help`, `whoami`, `skills`, `projects`, `open medislot`, `lab booking`, `resume`, `contact`, `recruiter`, `clear`, `exit`. Up/down recall commands; Tab completes unique command names. It is not an OS shell.

## Optional generative AI

Without credentials the conversational assistant uses local evidence lookup (clearly labeled). GitHub Pages is static and cannot run the Node API itself. To activate AI locally, set two server environment variables before `npm run dev`. Get a key from https://console.groq.com/keys and choose an available chat model at https://console.groq.com/docs/models. Example for Windows CMD:

```cmd
set GROQ_API_KEY=YOUR_OWN_KEY
set GROQ_MODEL=openai/gpt-oss-20b
npm run dev
```

PowerShell:

```powershell
$env:GROQ_API_KEY="YOUR_OWN_KEY"
$env:GROQ_MODEL="openai/gpt-oss-20b"
npm run dev
```

The default frontend config uses the local `/api/ask` endpoint on localhost and local evidence mode on static hosting. If using an external deployment, run `npm run api` as the web service start command (Node 20+, port supplied by `PORT`), set `GROQ_API_KEY`, `GROQ_MODEL`, `NODE_ENV=production` and `ALLOWED_ORIGINS=https://akshat3021.github.io` on the server, and set `assistantEndpoint` in `src/config.mjs` to the deployed HTTPS URL including `/api/ask`. Rebuild and deploy the static frontend. Never put the key in frontend code or commit it. API uses the documented Groq Chat Completions endpoint; model availability and account quotas can change. The local service works without credentials as an evidence API.

The API accepts bounded JSON, applies origin restrictions, timeouts, a per-instance global and per-IP rate limit, curated evidence retrieval and plain-text response rendering. CORS is not authentication; for a widely used public deployment, add host-level quotas, bot protection, budget limits and trusted-proxy-aware/distributed rate limiting. Provider failure falls back to evidence mode. Visitor questions are sent to Groq only if the endpoint is configured and AI enabled; no persistent chat storage is included. Do not enter private data. The assistant has no tools or access to private repositories.

## Deployment (GitHub Pages)

Copy this project into the existing portfolio repository, preserving its `.git` directory. Review the changes before committing. Do not copy an old `.env` file into the repository. Configure Pages to use GitHub Actions. The included workflow runs tests, builds and audits the site before deploying `dist/`. If using an external AI endpoint, configure the public URL first. No change has been made to the existing live repository.

## Structure

- `src/data.mjs` — public projects and skills; corrected BookMySlot stack and enriched Aegis/WindDesk evidence using the updated résumé.
- `src/engine.mjs` — original local algorithm demos.
- `src/sculpture.mjs`, `src/ambient.mjs` — existing graphics engines.
- `src/signature-data.mjs` — palettes, illustrative traces, grounded records, GitHub validation.
- `src/signature.mjs` — new UI interactions.
- `src/config.mjs` — public assistant endpoint only.
- `server/assistant.mjs`, `server/start.mjs` — optional API, outside static build.
- `scripts/` — build, local HTTP server, static audit.
- `assets/` — preserved thumbnails and updated résumé.
- `tests/` — automated unit and Chromium regression suites.

## Testing

```sh
npm run check
python -m pip install playwright
python tests/browser_smoke.py
python tests/sculpture_smoke.py
python tests/ambient_smoke.py
python tests/signature_smoke.py
```

Browser tests default to `/usr/bin/chromium`; `CHROMIUM_PATH` can override most suites. The sculpture test uses `/usr/bin/chromium`. Tests use an inline fixture assembled from built assets by default. Set `PORTFOLIO_URL=http://127.0.0.1:5173` to test a running server (the signature suite expects local evidence mode and will need the API available). External contact and GitHub responses in the browser tests are simulated, not actual deliveries or live counts. See TEST-REPORT.md for scope and outstanding checks.

## V6.1 — Navigation tooltips

Hover or use keyboard focus on the header utilities to reveal their action. Theme, motion, recruiter mode and mobile menu labels update with state. Search includes the platform shortcut. Tooltips dismiss on Escape, activation, blur or scrolling, stay inside viewport bounds, and respect reduced motion and the global animation pause. Touch controls retain their original tap behavior. No new dependencies. Run `python tests/tooltips_smoke.py` after building (requires Python Playwright and Chromium).
