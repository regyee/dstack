# Checking a product handoff

Use the [brief](product-brief-template.md) as the source of intent. Compare each scenario and constraint with assignments, then compare each delivered behavior with the same expected result. Carry any unresolved business or human checks separately. This works manually, including when the skills are installed separately.

## Optional local checks

[check-handoff.cjs](../scripts/check-handoff.cjs) uses Node 20+ and local JSON. Draft and plan checks only need this skill. Browser comparison also uses the installed sibling `dstack-usability/scripts/measure.cjs` to verify raw evidence offline. If it is absent, inspect the original evidence with the project's harness and record that method. Never present missing evidence as a pass.

Use these inputs in the product workspace. Keep sensitive material out of shared samples.

**scenarios.json** carries product intent and expectations. Give each requirement an ID and at least one scenario. If no separate constraints apply, declare an empty array. Each scenario has a reason, an observable outcome, a counterexample and the applicable rule IDs.

```json
{
  "revision":"ledger-01", "role":"Supervisor", "goal":"Inspect permitted records",
  "constraints":[{"id":"R1","rule":"Browsing remains available with no alerts."}],
  "scenarios":[{
    "id":"S1","name":"Browse","reason":"Routine checks include ordinary records.",
    "outcome":"A and B remain visible with zero alerts.",
    "counterexample":"The count is two but the list is empty.",
    "constraints":["R1"]
  }],
  "open":["Observe an unaided first visit."]
}
```

For the HTML probe include the same file's `source`, `viewports` and each scenario's `steps` before collecting evidence. A check limited to counters cannot establish a visible outcome. At least one expected node must be present in each measured scenario. Keep CSS bindings in a separate surface file. Comparable builds may change the bindings without changing what people must be able to accomplish.

**tasks.json** carries the same revision. Each task names an owner, lists the scenarios it helps implement and includes the applicable constraints and original outcome for each ID. Put engineering detail in the task description. The exact outcome copy prevents silent weakening when the task goes to another worker.

```json
{
  "revision":"ledger-01",
  "tasks":[{"name":"Ledger","owner":"List team","ids":["S1"],"constraints":["R1"],
    "criteria":{"S1":"A and B remain visible with zero alerts."}}]
}
```

### Before dispatch

1. Run `node check-handoff.cjs draft scenarios.json tasks.json`. Review each missing or changed condition and the list of uncovered rule IDs. Draft checks are a rehearsal. The result confers no authority to implement.
2. Present the brief with its revision, artifact and decision boundaries. On actual user confirmation add `confirmation` at the top level of tasks.json. Set `revision` to the confirmed revision, `reference` to the decision record and `specHash` to the digest printed for the confirmed scenario file. For browser comparisons add `designArtifact` from the confirmed design results index. The digest uses the parsed JSON including key order. The checker can detect drift but cannot authenticate the decision. Check the source yourself.
3. Run `node check-handoff.cjs plan scenarios.json tasks.json`. Review both the result and whether the actual work preserves the user's rights and meaning. Send the relevant scenario, constraints, evidence pointers and open checks with each assignment.

### Compare observed stages

Supply design, development and acceptance results in that order, stopping at the requested stage. For each new surface, point the browser probe to the original design results with `baseline` and set the surface's `confirmation` string to the decision reference. Use the same confirmed tasks file for both engineering runs. Run on an isolated current build and collect into a fresh directory, even if the exact same build progresses to acceptance.

```text
node check-handoff.cjs development scenarios.json tasks.json current.html design/results.json development/results.json
node check-handoff.cjs acceptance scenarios.json tasks.json candidate.html design/results.json development/results.json acceptance/results.json
```

Pass the actual single-file candidate path, or `id:BUILD_ID` for a local service whose build ID is obtained independently from the deployment. The file hash covers that file alone. Do not rely on an unchanged HTML shell to identify external assets. Verify the identity of the app and the complete build separately.

- `assignment` counts required IDs with a named task owner, preserved outcome and constraints. `omittedConstraints` lists lost rules. Resolve every omission. Multiple tasks sharing one ID do not increase the denominator.
- `evidence` counts scenarios checked and passed separately per stage. Each scenario must cover every specified viewport. A complete failing trace counts as checked and blocks a clean result. If a pack cannot be verified, the checker conservatively credits none of that pack. Inspect the raw files to diagnose it. The output links each failed step to its file stem.
- `checksOK` applies only to the requested scope. Exit 0 means that scope passed, 1 reports handoff gaps, failing or unverified evidence, and 2 reports unusable inputs. Keep real authorization, business effects, comprehension and other open questions distinct. Never accept a critical failure or an unverified critical requirement based on overall coverage.
- When reconfirming changed scope, update the revision, expectations, decision reference, tasks and evidence together. Reopen affected decisions on resume. Retain earlier reports for comparison.

## Optional cognitive inventory

Within a scenario, `cognition` lists operations by `id`, `question` and `kind`. For A (eliminate) and B (automate), set `residual` to true, false or null when unknown. For C (assist) and D (human judgment), record `required` facts, those `available` to the person, `outcomes` and a `paths` object linking each outcome to an action or valid stopping point. Use `memory` for named transfers, such as having to recall the prior filter in detail view. List default-visible items as `displayed` with an `id` and `supports` array of operation IDs.

The output's `declared` section reports residual bounds, linked information, decision evidence, action coverage and memory transfers. Omitted lists count as no declarations. Empty denominators produce null. Review the gaps and test the actual interface. The checker cannot infer omitted mental work or establish that people understood the design.
