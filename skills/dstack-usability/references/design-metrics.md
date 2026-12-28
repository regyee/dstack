# Choose measurable design checks

## Define the claim before drawing a solution

Start from the role, intent and ability to preserve. Pick the smallest set of observations that could change a design choice. For each scenario freeze its input records, policy source, unit of observation, applicable states, expected value or range, disqualifying errors and required surface. Mark any proposed threshold as a hypothesis until supported. Keep those definitions stable when comparing alternatives.

Separate four kinds of evidence.

- **Specified.** Count links in the scenario inventory, information plan or state diagram. A link documents a design intention.
- **Measured.** Read the relevant design tree, rendered interface, navigation trace or business record. Keep the raw values and their location.
- **Predicted.** Use an [independent walkthrough](scenario-tests.md) to find possible misinterpretations. Report what the evaluator saw and inferred.
- **Observed in people.** Record an uncoached participant's first action, explanation, errors and stopping point. Record elapsed time only for a real timed task.

For example, a plan can associate three facts with a choice. The rendered decision state may present just two. A participant may recognize one of those. Report each result separately.

## Select indicators by task

The first five indicators can use the optional inventory counts from `check-handoff.cjs` when available. Verify the declarations against actual artifacts. For the remaining indicators, [measure.cjs](../scripts/measure.cjs) can capture browser observations. Use project checks for data, authorization and workflow effects.

| Question | Unit and computation | Design change to consider |
|---|---|---|
| Does the first view serve this intent? | Count default-visible information items tied to a named cognitive task, necessary context, safety or traceability. Divide by all default-visible information items at the same level. Count a table column once when comparing columns. Inspect unsupported IDs. | Keep browsing and audit fields available. Move unrelated detail out of the immediate decision area. |
| What must the person still do that could be eliminated or automated? | Fix the list of avoidable operations before evaluation. Divide those still required by all applicable A (eliminate) and B (automate) operations. Record each unresolved item. | Compute reliable differences, retain filters or place comparable facts together. Keep accountable choices with the person. |
| Is there sufficient evidence for the decision? | Divide distinct required facts actually accessible at the decision by the required set. Report separately the subset visible together when simultaneous comparison matters. Check values and object identity as well as presence. | Show the baseline beside the result. Expose missing evidence, its owner and a safe next step. |
| Can a person act on each legitimate outcome? | Divide outcomes with an authorized, reachable action, handoff or valid stopping state by all in-scope outcomes. Include uncertainty, refusal, waiting, failure and browsing where applicable. | Give a recovery path or explain who acts next. Support leaving without changing data. |
| Is the interface making people remember facts? | Count required transfers of a named fact between views or tools. Record the fact, origin and destination. Check return state, selected record, filters and focus. | Restore the prior state, pin context or align comparisons. |
| Can people inspect the underlying records? | Compare actual IDs against an independently seeded permitted set. List missing, extra and duplicate IDs. Reconcile summary, filtered rows and source facts using the same scope. | Retain an all-records route and show the active filter. Correct discrepancies even when counts agree. |
| What competes for attention? | At fixed viewports, count controls inside the first view, list their bounds, sampled overlap or clipping, and measure page overflow. Compare the same task and data volume across layouts. | Reduce competing emphasis or move secondary tools. A dense ledger can be appropriate for exploration. |
| Can the scripted route reach its outcome? | Record successful clicks, selections, transitions and interruptions on a specified path. Compare nearby evidence, error recovery and final state. Check exact before and after records for consequential writes. | Reposition the action where the choice occurs. Preserve deliberate confirmations. |

## Interpret the result

- Record numerator, denominator, unknowns and IDs for each applicable scope. Use N/A for an empty denominator. With one known residual and one unknown among four operations, the residual fraction lies between 1/4 and 2/4. Retain unknowns until verified.
- Pair counts with [controlled counterexamples](scenario-tests.md). An unchanged count can conceal an incorrect record. Fewer clicks may reflect a missing safety check.
- **A critical failure vetoes acceptance of the affected scenario.** Examples include presenting an unconfirmed change as final, allowing an unauthorized action, concealing essential safety evidence or executing a preview. If the decisive observation is missing, keep the check unverified. Preserve the separate business and human checks that the risk requires.
- Give the highest-impact gap, design rationale, proposed correction and a check to rerun. Keep one row per scenario, revision, role and relevant viewing condition. Keep earlier evidence when the design or business assumption changes.
