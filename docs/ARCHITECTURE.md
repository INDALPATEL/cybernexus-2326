# Architecture

React and TypeScript render a static Vite application. Hash routes work on static hosts and on refresh. The shell owns navigation, command search and graphics preferences. Feature folders own their data, state transitions and views. The first visit can run a skippable introduction. Three.js scenes load on demand and release GPU resources on unmount.

## Data boundaries

- The browser store uses a namespace for the guest or the authenticated user UUID. Completions are keyed by stable activity IDs. Dashboard XP is derived from those records; repeated completion is idempotent.
- The educational terminal interprets a finite command set against a fictional filesystem. Network devices, case files and mission evidence are browser-side training data.
- Official advisory records carry their own source and dates. The browser reads the bundled snapshot and refreshes over HTTPS; upstream unavailable states remain visible. The separate globe traffic is synthetic.
- The local mentor retrieves explanations and recommendations from curriculum content. The app requires no model server, API key or usage-based billing.
- Supabase Auth is optional. Its publishable key identifies the project. A signed access token establishes the user, and PostgreSQL row-level policies decide which records the token can access. Client role checks provide navigation feedback.
- Private completion synchronization downloads a paginated union of personal activity and upserts unique keys. Failed requests leave local work accessible. Preferences, report drafts and portfolio edits use browser-local storage. On shared devices use separate browser profiles, and clear site data when appropriate.
- Admin publications are plain-text supplemental course material. Drafts are restricted by PostgreSQL, and a trigger audits create, update and delete. Core curriculum, mission validators and simulator logic remain versioned in source.

## SQL layout

`db/001_foundation.sql` defines normalized course, module, lesson, quiz, skill, lab, mission and achievement tables. User-owned rows cover progress, attempts, reports, preferences, planner and bookmarks. A separate table isolates owner role assignments. `db/002_seed.sql` adds representative records for migration verification. The static release reads its full curriculum from the source tree. The normalized schema provides expansion points; only profile, role checks, completions, publications and audit currently use hosted queries.

## Extending

Give new activities immutable IDs; add content, validation, reward values, references and accessible text alternatives together. Implement cross-user data features through a new migration with explicit grants, ownership checks, indexes and nonowner policy tests. Avoid placing executable lesson content in owner publication bodies.
