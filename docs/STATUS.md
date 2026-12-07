# Release verification

| Area | Status | Evidence and limits |
|---|---|---|
| Production client | Implemented and tested | Strict TypeScript check, Vite build and service-worker generation pass. |
| Workspace routes | Implemented and tested | 19 guest routes reached a visible heading in Chromium. Route coverage is a smoke test. |
| Academy and progress | Implemented and tested for sampled flow | Incorrect and correct answers, duplicate reward prevention, reload persistence and dashboard counters checked at 1440 and 390 pixels. |
| Glass and motion | Implemented and tested | Overview uses a translucent background, eased reactive globe and layered page motion. Browser tests check scroll response and OS reduced-motion behavior. |
| Skill graph, mentor, terminal, network simulator, labs, missions, career, detective, reports and portfolio | Implemented but not fully tested | Route rendering is covered. Detailed exercises, exports, mobile device coverage and accessibility audit remain release checks. Mentor uses curriculum retrieval. |
| Threat intelligence | Implemented but not fully tested | Bundled official CISA KEV snapshot, cached refresh and optional NVD lookup. Remote services are subject to availability. |
| Authentication, synchronization, admin | Requires external configuration | Local SQL tests cover ownership, role boundaries, audit and deletion. Hosted email confirmation, recovery and two-account synchronization require an owner-controlled Supabase project. |
| Hosting and source publication | Requires external configuration | Cloudflare Pages configuration and owner instructions are included. Verify the final deployment URL, HTTPS headers, deployed assets and project ownership after deployment. |
| Extended features | Partially implemented | Local lessons include selected Hindi explanations. Full translation, a hosted generative model and complete curriculum coverage of every proposed subtopic are outside this release. |
| Optional features | Not implemented | Voice navigation, historical timeline and zero-gravity navigation. |

## Next release checks

1. Run the full defensive exercise suite and accessibility audit against the production build.
2. Apply the SQL migrations in the owner's project, verify the owner's UUID, assign the admin role and exercise the published library under a second learner account.
3. Verify production callback URLs, offline refresh and the Cloudflare response headers after provisioning.
4. Add owner-approved professional projects, contact information and any verified qualifications before using the portfolio for recruitment.

Additional release checks passed for simulated DNS/firewall/isolation decisions, virtual file creation and log filtering, and answer definitions for all labs and missions. The intelligence browser suite verified globe controls, catalog search and pagination, unavailable-feed fallback, refresh cooldown, four explanation sequences, SHA-256, signature tamper detection and authenticated encryption recovery. The production dependency audit reported zero known vulnerabilities at the time of the check.
