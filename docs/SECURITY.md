# Security and privacy

The deployed site accepts browser-side educational inputs. Fictional terminals and simulated network controls must remain independent of host shells, sockets and target discovery. The app never needs a service-role API key. Use only the browser-safe publishable key documented in deployment instructions.

PostgreSQL RLS protects hosted records. Student roles lack grants to mutate role assignments or audit events. Authenticated users can request account deletion through a narrow function deriving the target from auth.uid(). Foreign keys cascade private user records. Staff may change owner assignments only via a trusted database session. Audit records preserve action and resource IDs while deleted users' audit actor references are cleared.

The app uses Supabase's PKCE flow and bearer tokens. There is no custom cookie-authenticated write endpoint. Supabase enforces provider-side authentication rate limits; additional quotas and CAPTCHA can be configured in its dashboard. The browser does not establish a custom permissive CORS proxy. Public upstream responses depend on each source's CORS policy.

Production Pages headers restrict script sources, framing, object embedding and external connections. Inline styles support visualization and responsive controls. React escapes text in publications, quizzes, profiles and reports. An origin compromise could still read browser storage. Keep credentials, sensitive production evidence and real personal investigations out of training drafts. Browser data and exports require the user's own device controls.

Check dependencies with `npm audit`, review updates, rebuild, retest and commit the lockfile. Review changes against [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) and [OWASP Authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html). No external penetration test or certification has been performed.

## Policy regression test

Run this from the repository root in an isolated temporary directory. The test runs a PostgreSQL-compatible WASM engine with a mock auth schema and two identities. It exercises constraints, stored functions and RLS; a hosted Supabase staging smoke test is still needed for GoTrue email, JWT gateway configuration and provider settings.

```sh
test_dir=$(mktemp -d)
cp db/*.sql db/policy-test.mjs "$test_dir/"
npm install --prefix "$test_dir" @electric-sql/pglite@0.6.1
node "$test_dir/policy-test.mjs"
```
