# Product brief template

Keep the summary short enough to read at handoff. Link to existing material for details. Use stable scenario and constraint IDs across revisions. Replace the examples below with project facts.

## Decision requested

- **Product and revision** — What is changing, what stays out of scope, and who can confirm it?
- **Outcome** — Who benefits, under what circumstances, and what observable change creates user and business value?
- **Boundary** — What can people still browse, question, decline or undo? Which action needs their authority?
- **Evidence** — Separate sourced facts, user decisions, hypotheses with a way to test them and unknowns with owners. Identify any critical unresolved risk.

## Four checks

At each check record the agent's findings, questions that could change the design, the person's additions if needed, and resulting corrections. Reuse existing evidence. One row is enough for an unaffected area.

| Check | Capture or link |
|---|---|
| Discovery | Role, authority, situation, trigger, browsing or other intent, obstacle, current workaround and value. |
| Interaction | What people need to notice, recall, compare and decide. What to eliminate, automate, assist and leave to them. Map information, states, controls, feedback, recovery and next owner. Explain the choice and rejected alternatives. |
| Usability | Actual artifact and revision, scenario checks, metric definitions and denominators, raw observations, changed inputs, counterexamples and fixes. Keep intended, measured, model-predicted and human-observed results separate. |
| Brief review | Compare original goals to candidate outcomes, disclose gaps, priorities, residual cognitive work and unverified claims. Say what would prevent implementation or acceptance. |

## Scenarios and constraints

- **R1** — Preserve access to all permitted records even with zero exceptions. Source and authority for this rule go here.
- **S1** — A supervisor wants to browse. Seed visible records A and B and no exceptions. The ledger must show A and B without requiring a decision. An empty table with a correct count fails R1. The supervisor can leave without changing data.
- **Design choice** — Keep a route to all records alongside the exception filter. A dashboard showing only exceptions would conceal work. List what data appears by default, what can be expanded and why.
- **Evidence** — Link the independent expectations, design artifact, script and inputs, raw results and adverse case. Include the actual measured values. An absent observation stays unverified. A view-only check cannot show that the server enforced permissions.

Repeat for relevant roles and states including empty, blocked, unknown, waiting and completed outcomes. Include a business-side check and a human observation task when needed.

## Confirmation and changes

| Revision | Changed decisions and affected IDs | Decision, person, date and source | Still open, owner and next check |
|---|---|---|---|
| Example draft | R1, S1 | Awaiting confirmation | Verify data scope and observe independent use |

Ask for confirmation of the specific revision before formal implementation. Record it only after receiving it. When a decision changes, retain the old history and show the delta for reconfirmation. Revisit impacted work and evidence.

## Engineering handoff and return

Fill this section only for confirmed work. Pass the brief, revision and decision reference even across sessions. Keep large raw artifacts outside the prompt. Link to the task scope, conditions, [coverage checks](handoff-checks.md) and evidence below.

| Scenario / rule | Task, owner and pass condition | Design observation | Build and engineering check | Candidate and product acceptance | Human observation / open risk |
|---|---|---|---|---|---|
| S1 / R1 | Owner checks record set A, B when exceptions = 0 | Artifact and raw values | Build ID, observed IDs and link | Candidate ID, fresh result and link | Can a supervisor find the ledger unaided? |

Use pass, fail or unverified per check. Include the actual value, the source of a failure and where it goes next. Route implementation defects to engineering, interaction failures to design and incorrect assumptions to discovery. Preserve traceability in the delivery report.
