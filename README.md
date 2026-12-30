# Citation Checker

Research analysts who brief operations teams need to spot conflicting figures before repeating them. Check proposed figures against a synthetic source library, inspect each citation and download a Markdown briefing. The separate Citation checker tab still checks pasted answers, direct quotes and source passages.

## Try the briefing

With Node 24.22.1, run `node scripts/demo.mjs` from this folder. No installation or credentials are needed for the terminal demo.

> **Juniper Line · May 2026**
> **Conflict · low confidence** — The proposed average delay is 8 minutes.
> [B-02] Transit Office reports 8 minutes. [F-21] Rider Panel reports 11 minutes. Reconcile the reports before quoting a figure.

For the interface, keep Supabase variables unset, run `npm ci --ignore-scripts` and then `npm run dev` on an available local port. Change inspections from 32 to 29 to see the decision change. Overtime stays unknown because the only matching figure comes from April. Reset restores the original figures. Download the briefing before leaving the tab.

## How it works

1. [The library](src/lib/library.ts) contains separate proposals and observations. Each observation is a complete, single-fact source with a unique ID, publisher and channel.
2. [Discovery and checking](src/lib/briefing.ts) collect bulletins and field reports independently. Subject, period, metric and unit must all match. Equal values support the proposal. A different unanimous value contradicts it. Disagreement takes precedence, even when one source backs the proposal.
3. The reader and Markdown output retain both sides. High confidence requires agreeing observations from two distinct publisher names. Single-publisher decisions are medium. Disagreement and missing evidence are low. These are evidence rules, not calibrated probabilities.
4. [The JSON example](checked-claim.json) is reproducible with `node scripts/demo.mjs --json`. Consumers should require schema checked-claim/v1, inspect verdict and confidence and retain the citations. The example is synthetic.

The existing [citation pipeline](src/lib/pipeline.ts) retains replay fixtures, heuristic fallback, optional Jev verification and trust scoring. Briefing decisions use no language model. Model cost and model latency per briefing are inapplicable. Live checker cost and latency were not measured. Replay timings and illustrative costs cannot predict live performance.

## Evaluation

Run `node scripts/evaluate.mjs` with Node 24.22.1. The [12 labelled cases](scripts/cases.mjs) are separate from the interactive demo. Git object revisions for the engine and cases were 87c80d5 and 3a74f1a. The comparison approximates an analyst stopping at the first relevant source. It uses the same decision rules with a restricted library. Targets were higher accuracy, all four conflicts flagged, zero false support and at most one other error.

| Measured on synthetic cases | First report | Both channels |
|---|---:|---:|
| Supported proposals | 7/12 | 5/12 |
| Proposals with citations | 11/12 | 11/12 |
| Contradictory evidence detected | 4/6 | 6/6 |
| Mixed reports identified | 0/4 | 4/4 |
| Correct decisions | 8/12 | 12/12 |
| High confidence accuracy | No cases | 4/4 |
| Medium confidence accuracy | 7/11 | 3/3 |
| Low confidence accuracy | 1/1 | 5/5 |

Contradiction recall includes both mixed and unanimously opposing evidence. First-report errors involved arrivals, visits, tickets and batches. Two were false support. Both channels cited all 11 answerable proposals with no decision errors. Boat trips had only stale evidence. Correct abstention counts toward accuracy and leaves a citation gap. The small structured set does not measure real-world accuracy, linguistic inference, publisher independence or source credibility. Different units, aliases and rounded values require human reconciliation.

## Checks and operations

Run `npm test`, `node scripts/security.mjs`, `npm run typecheck`, `npm run lint` and `npm run build`. The security script applies the migrations to disposable in-memory PostgreSQL with a simulated identity function. It checks guest and cross-owner denials, owner access and rejection of remote fetches before redirects. No live deployment is tested.

- Use a separate browser profile per local user. Guest history belongs to that profile. Node history uses a private working directory or CITATION_CHECK_STORE. Avoid shared stores. Briefing edits stay in memory.
- Remote URL retrieval is disabled. Paste source text instead. Keep VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY unset for offline operation. Configured checker functions may transmit inputs and incur charges. Never put privileged keys in browser configuration.
- Before enabling remote persistence, require all migrations in order and an authenticated session supplied by the host. There is no sign-in screen. Guests use local history. Existing ownerless database records remain inaccessible to application roles. Do not assign them by guesswork.
- To extend the demo, add matching facts and uniquely identified reports, then add independent labelled cases. On invalid data, correct the library and rerun the tests. On save failure, export the report and verify the session before retrying. Multi-table saves can be partial.
- To roll back, restore a known good application build with remote access disabled. Keep database isolation in place. Recover data only from an authorized backup.

This release extends the existing Citation Checker application. All briefing observations and examples are original synthetic data.
