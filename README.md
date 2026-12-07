# CYBERNEXUS 2326

An interactive cybersecurity learning workspace for studying defensive controls, interpreting synthetic evidence and documenting remediation. Project owner: Indal.

![Command Deck running in Chromium](docs/images/command-deck.png)

## Explore the project

- Start in **Cyber Academy**. Work through a scenario, check your answer and review the reasoning. Completing a lesson awards 50 XP once.
- Use **Virtual Lab**, **Network Simulator** and **Cyber Terminal** for deterministic practice. Simulated commands operate on a virtual filesystem and fictional network.
- Open **Threat Intelligence** to compare a simulated globe with sourced vulnerability records. The catalog includes source links and update dates.
- Use **Report Studio** to export assessment notes, and **Portfolio** to draft a recruiter-facing profile. Browser-local portfolio edits are private to that browser.
- Press **Ctrl+K** or **Cmd+K** to find lessons and switch modules. Settings include graphics quality, larger text and reduced motion.

## Run locally

Requires Node.js 24 and npm. From the project directory:

```sh
npm ci
npm run dev
```

Open the address printed by Vite. The default guest workspace runs without credentials. To test the production bundle:

```sh
npm test
npm run build
npm run preview
```

The database policy tests run locally using an in-memory PostgreSQL-compatible runtime. With the production preview running on port 3000, Python Playwright and Chromium can run the browser checks in a second terminal:

```sh
python3 tests/routes.py
python3 tests/preview.py
```

Set the environment variable `CHROMIUM_BIN` if Chromium is installed at another path.

## Architecture and ownership

React and TypeScript render the workspace. Three.js renders procedural geometry. The default guest mode stores data on the device. Optional Supabase authentication and row-level policies isolate cloud records and restrict publishing. The build output in `dist/` is suitable for Cloudflare Pages at the site root.

- [Architecture](docs/ARCHITECTURE.md)
- [Owner setup, verified identity and deployment](docs/DEPLOYMENT.md)
- [Verification and remaining work](docs/STATUS.md)
- [Security](docs/SECURITY.md) and [threat model](docs/THREAT_MODEL.md)
- [Contributing](docs/CONTRIBUTING.md) and [third-party notices](docs/THIRD_PARTY_NOTICES.md)
