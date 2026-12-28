# Structural evidence from design through acceptance

## Set expectations before inspecting the interface

For each important scenario preserve its ID, role, reason, starting facts, allowed actions, expected visible result and a change that should break the result. Derive the expectations from the product brief or label them as hypotheses. Choose thresholds for this task. Browsing may end without a decision.

| Product concern | Scriptable observation | What remains open |
|---|---|---|
| Users can browse when there is nothing to resolve | Compare visible record IDs to a separate seeded set, including a zero-exception case | Real authorization and record completeness need checks at the data boundary |
| Users can inspect the evidence behind a recommendation | Count required facts visible together at the decision state. Compare summary and drill-down sets | Whether people notice or trust those facts |
| Users can resume their exploration | Compare scope, selected record and keyboard focus before and after return | Whether the navigation feels natural |
| A missing fact changes the next step | Remove one input, observe the displayed state, allowed actions and recovery route | Correctness of the business policy |
| Preview leaves a decision to the user | Compare before and after, observe writes and verify actual records separately | Late or external side effects beyond the observation window |

Measure a design tree or state diagram only for properties it exposes. Get bounds, hit tests and state changes from a rendered prototype. Record a missing source as unverified. Keep unscored observations and human research separate. A manually filled checklist cannot establish how an artifact behaved.

## Optional local HTML probe

[measure.cjs](../scripts/measure.cjs) runs with Node and a project installation of `playwright` or `playwright-core` supporting `ariaSnapshot`. Run from the project's directory with the script's path. It selects installed Playwright Chromium if present, otherwise Chrome. Set `BROWSER_CHANNEL` to choose a Chromium channel. Offline verification only needs Node. Use synthetic data and trusted local prototypes or isolated test builds with no live side effects. Limit saved text and screenshots to test data. Reuse an equivalent project test harness where available.

Store these inputs with the product. For example, given a fixture where all permits are valid, the following files describe a browse check.

**scenarios.json** holds the stable scenario and expectations.

```json
{
  "revision":"ledger-01", "role":"Manager", "goal":"Browse all permitted work",
  "source":"Seeded examples A and B with no exceptions",
  "viewports":[[1280,800],[390,844]],
  "scenarios":[{"id":"S1","name":"Browse without exceptions",
    "reason":"A manager can inspect work without intervening",
    "steps":[{"expect":{"browse.first":[true]}},
             {"click":"browse","expect":{"rows.text":["A","B"],"overflow":0}}]}],
  "open":["Observe first-time use with a manager."]
}
```

**surface.json** resolves the design or build and its CSS selectors.

```json
{"stage":"design","target":"ledger.html","bindings":{"browse":"#all","rows":"tbody .id"}}
```

**tasks.json** links scenarios to work. Use `-` instead of the task file for an early design without assignments.

```json
{"revision":"ledger-01","tasks":[{"name":"Table and filters","ids":["S1"]}]}
```

Run with a fresh directory for each attempt.

```text
node measure.cjs scenarios.json surface.json tasks.json design-run
node measure.cjs --verify scenarios.json design-run/results.json
```

- Each scenario starts in a fresh browser context with reduced motion and the surface's `locale` (default `zh-CN`). Viewport sizes change the window, with no physical device emulation. Every step observes, clicks one binding or selects an option via `"select":["binding","option label"]`. Use deterministic fixtures that settle within two animation frames after each step. Adapt the driver for async state or pre-seed the test surface, keeping the expected result independent.
- Each observation compares ordered arrays of rendered matches with exact expected values. Pair an empty array with an expected visible state in the same step. `text` uses normalized inner text, `pressed` reads aria-pressed, `focused` reads the active element. `width` and `height` give whole CSS pixels rounded down. For minimum sizes or ranges compute the comparison from `box` in the observation. `first` requires no page scroll, full bounds inside the viewport and a center hit. `actionable` additionally checks for a common control type and excludes disabled or inert controls. Confirm actual reachability by driving the control. Center checks cannot establish full visibility or visual salience.
- `clicks` counts successful scripted clicks. `overflow` measures excess page width in CSS pixels. `visibleControls` counts common controls passing the first-view test. Treat it as a scanning prompt, since two controls may represent one choice. `writes` counts requests other than GET, HEAD and OPTIONS so far in the scenario. Inspect actual business state for consequential actions.
- Keep `report.md`, `results.json`, per-step node geometry, accessibility tree and screenshots together. Exit 0 means measured expectations passed, 1 includes failed or incomplete scenarios, 2 indicates invalid inputs or evidence, or a run failure. `status` holds `pass`, `fail` or `unverified`. The command `--verify` checks a passing report. For a completed negative control, call `verifyPack(indexPath, spec, {allowFailures:true})` from Node and check that the intended assertion failed. Incomplete evidence cannot pass this check.
- Offline verification recomputes comparisons and checks file digests and run identity. An old report missing identity metadata needs a fresh run. This check cannot authenticate the author or establish the current state of the build. Preserve the original files and their line endings when archiving an evidence directory.

## Carry the checks forward

Link the brief revision, scenarios, counterexamples and proof folder. Map every in-scope ID to a task with the actual success condition and the overall verification owner. A matching ID alone proves only that a link exists.

For `development` and `acceptance`, change the surface file to point at the corresponding build. Use a fresh output directory each time with the same scenario file. Supply `baseline` pointing to the design results.json and `confirmation` referencing the actual product decision. Resolve relative targets and baseline paths from the surface file. A local HTTP target needs a `buildId`. For a single-file prototype the runner hashes the HTML. Use a local service with a revisioned build ID for a multi-file app. Reviewers verify the approval, test data, actual build identity and selector mapping. Never re-label design evidence as build evidence.

If a change affects the user outcome, revise the brief and its expectations, identify affected tasks and gather new evidence. Keep the former observations for comparison. For each failed or inconclusive check, report the stage, expected outcome, actual outcome or missing input, and where to correct it.
