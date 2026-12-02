# V6 — Test and audit report

## Observed results

- Node automated tests: 36/36 passed (19 original plus 17 new). Includes exhaustive 969 seating count configurations, calculations, search, all seven success/failure architecture traces, invalid input, public-repository validation, provider error fallback, mock AI integration, API input restrictions and rate limits.
- Chromium original smoke suite: passed seven project views, filters, three experiments, search, themes, mobile navigation, contact success/error with intercepted responses, image loading and viewport overflow checks at 320, 390, 768, 1024 and 1440 px.
- Sculpture smoke suite: passed frame changes, pause stability, five forms and theme repaint.
- Ambient smoke suite: passed changing/nonblank frames, five scene changes, global pause/resume, theme repaint, reduced-motion changes and mobile resolution cap.
- Signature smoke suite: passed 14 success/failure traces, component inspection, seven project palette selections, image zoom, local evidence chat including unknown question and clearing, terminal history and project navigation, recruiter mode, mock GitHub public metadata, semantic checks and five responsive viewport widths. No uncaught JavaScript errors in these suites.
- Local HTTP service: root document served; `/api/ask` returned grounded evidence without credentials; direct request for server implementation returned HTTP 404.
- Build audit: 24 files; 1,051,937 bytes uncompressed total; 62,872 bytes JS and 36,920 bytes CSS before any HTTP compression. Under the 1.5 MB total, 100 KB JS and 65 KB CSS budgets.
- SEO checks: language, title, description, canonical, Open Graph image, Person JSON-LD and exactly one H1 present.
- Accessibility checks: skip link, image alt attributes, keyboard/modal behavior, reduced motion, five viewport widths. Selected solid foreground/background contrast ratios: dark body 17.55:1, dark secondary 8.72:1, dark button 10.36:1; light body 15.27:1, light secondary 5.57:1, light button 7.36:1. These do not certify all rendered combinations or WCAG conformance.
- Résumé SHA-256 matches both V5 and the updated résumé original: `1b09ae3014e56b861e6afc7e4e863389d0d0c7ddf300cc994a3e56647e10bd03`.
- Seven public project artwork files preserved. Excluded private project not present in built textual assets. No real AI API key stored in build.

## Fixes during development

- Corrected stale BookMySlot MongoDB description to PostgreSQL and updated its architecture using the existing résumé evidence.
- Separated active-project root attribute from project button selectors, fixing ambiguous browser selectors.
- Fixed evidence resolution for education vs experience records sharing a section link; recruiter links to immersive sections restore immersive mode; focus moves to the active mode.

## Limitations and pre-deployment checklist

- Chromium smoke tests used the inline production fixture (built HTML, styles, JS and embedded images) rather than a real navigation to the hosted production URL. HTTP serving and API were checked separately. Rerun in actual hosting environment.
- GitHub requests in the browser test were intercepted; actual public metadata availability and external URLs were not live verified here. The implementation checks repository identity and public visibility at runtime, omits failures and displays actual returned data rather than fake statistics. It shows last push, primary language and stars, not a full commit history or contributions heatmap.
- Real Groq model response, API quota and production CORS remain to verify after configuration. AI mode is optional and needs your own API key and model. It is not a guarantee against hallucinations. Without an API, local evidence mode works.
- Contact form responses were mocked; real email delivery not tested. No messages sent during tests.
- Lighthouse, Core Web Vitals on real devices, full automated accessibility scan, screen-reader testing, Safari/Firefox and production network performance were not measured. Static size/contrast/semantic checks are not substitutes for these tests.
- No live repository deployment performed. Project visuals are presentation artwork, not exact interface screenshots; flow traces are illustrative simulations, not live backend execution.

## V6.1 tooltip regression (December 2, 2026)

- `npm run check`: 36/36 tests, build and static audit passed.
- `python tests/tooltips_smoke.py`: passed in Chromium inline production fixture. Verified changing motion/theme/recruiter/menu labels, hover, keyboard focus, Escape dismissal, reduced-motion styling and viewport clamping at 320, 390, 768, 1024 and 1440 px. No uncaught JavaScript errors observed.
- The previous V6 browser suite results are historical; only the targeted tooltip browser suite was rerun for this revision. Physical touch devices and live deployment not tested.
