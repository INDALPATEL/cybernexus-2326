# Threat model

Assets include personal learning records, email identities, authored publications, report drafts, release assets and the integrity of official advisory information.

| Threat and trust boundary | Controls in this release | Residual risk or verification |
|---|---|---|
| Learner attempts cross-account reads or writes against the database API | Owner-bound RLS plus explicit grants; auth-user foreign keys | Run db/policy-test.mjs after migrations, then stage with two Supabase sessions. |
| Learner tries to self-assign administrator privileges | Role lookups behind server policy; no client grants to change role table | Protect owner inbox and dashboard access; review grants after every migration. |
| Malicious publication or report text | React text rendering, length validation, CSP, non-framable pages | Reassess any future rich-text or file-upload feature. |
| Shared device exposes learner history | Separate guest and signed-user application namespaces | Local storage is accessible to the device owner; sign out and use separate OS/browser profiles. |
| Untrusted educational input reaches host or network | Virtual terminal and deterministic simulations use browser data structures | Review new commands and transports before release. |
| Public advisory endpoint unavailable or altered | Fixed HTTPS source, response validation, cached fallback, visible timestamps | Check official vendor guidance before using a record operationally. |
| Falsified XP submitted by a user | Completion records are private, unique per owner/activity, numeric values bounded | XP is self-reported educational progress. Third-party credentialing requires server-side validation. |
| Unbounded database or API usage | Limited fields, bounded text, pagination and free-plan persistence fallback | Monitor service quotas; authenticated-user abuse could exhaust free capacity. |
| Build secret exposure | Only public Supabase values in Vite variables; secretless static guest mode | Inspect repository history and compiled bundles before adding integrations. |
| Destructive operation or stale sync | Explicit deletion confirmation, server derives account identity, database cascades, namespace isolation | Export needed reports before deletion; browser copies on other devices require local removal. |
