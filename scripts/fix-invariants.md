# Fix invariants inventory

This is an inventory of every distinct bug-fix rule in git history at `3752c3e`, written so each rule can become a property test. Full entries are in `fix-invariants.json`. Each entry has the invariant, the input that used to break it, the enforcing files, the existing test, and a suggested generator and assertion.

## Counts

| | Count |
|---|---|
| Distinct invariants | 51 |
| Covered by an existing test | 9 |
| Partially covered | 7 |
| No test | 35 |
| Property-testable | 41 |
| Visual, lint, or snapshot only | 10 |
| Checked against the repo by the probe | 24, all holding today |

"Partially covered" means a test touches the rule but skips the case the fix was for. For example, `tests/paths.test.ts` never asserts that `/contact` routes to the contact view, which 5383eda fixed.

## Top five untested

1. **FX-02 flash only after the warning step.** The photosensitivity pause in `updatePos` makes a jump to max stop at max-1, where the warning shows. Session restore skips `updatePos`, and `parseSavedPitch` accepts max. So a reload in a tab left at max starts flashing with no warning. This is inferred from `src/App.tsx`, not reproduced in a browser. It is the one open gap the audit found.
2. **FX-35 build meta escaping.** `applyPageMeta` in `vite.config.ts` must escape `&`, `"` and `<`, and must not expand `$&` or `$1`. Every clip description contains `"`, so a regression breaks the meta on all nine clip pages. The probe confirms that today's strings round-trip. The adversarial property needs `applyPageMeta` exported.
3. **FX-24 unique event rows.** Duplicate rows came back three times (5d03faf, ac4ee9c, df4dff6), and 92 rows landed in one PR. A duplicate `year-name` key lights two rows at once and breaks React keys.
4. **FX-16 arrow keys respect focused controls.** The clips key handler changed three times (fe1ea30 capture listener, 5398c60, 0f2b8dc revert). Nothing pins the rule that focused inputs, `<video>`, modifiers, and the open menu keep their keys.
5. **FX-29 meta CSP matches header CSP.** The CSP is copied by hand into `index.html` and `public/_headers`, and four commits edited it. Only `frame-ancestors` may differ.

Next in line are FX-19 (the Events pin and hover state machine, a good fit for a model-based test) and FX-15 (the clip URL tracks the visible clip).

## Groups

- Pure logic and security in `src/` with tests: FX-01, 03, 04, 05, 06, 07, 08, 11, 21. Most are example tests that become properties by widening the inputs.
- Pure logic that needs a small extraction before testing: FX-02, 14, 16, 19.
- Data checks over `EVENT_YEARS`, `CHAT_EMOTES` and `public/`: FX-12, 13, 23, 24, 25, 26, 28, 32, 41.
- Config and build output checked from `index.html`, `_headers`, the workflow and `dist/`: FX-29, 30, 31, 33, 34, 35, 36, 37, 38, 39.
- Browser-level behavior: FX-10, 15, 17, 18, 20, 22, 42.
- Script idempotency, for pytest with hypothesis: FX-40.
- Visual, lint, or snapshot only: FX-27, 43 to 51.

## Rerun

```bash
node .audit/probe-fix-invariants.mjs   # checks 24 rules against src, public and dist; writes probe-results.json
node .audit/check-fix-invariants.mjs   # validates the JSON's commits, paths, test names, probe results and counts
```

The probe reads `dist/` for FX-33 to FX-36, so run `npm run build` first if `src/` changed. Excluded commits, with the reason for each, are listed under `excluded_commits` in the JSON. They cover 404 layout churn, a revert pair, deliberate feature removals, copy rewrites, docs, and merges.
