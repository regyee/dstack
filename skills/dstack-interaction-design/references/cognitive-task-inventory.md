# Cognitive task inventory

Use this short adaptation of cognitive task analysis to expose the mental work behind one scenario. The four assignments below are Dstack design choices. Their usefulness depends on the role, data, policy and evidence.

## Start with questions from the work

1. Keep the scenario ID, role, intent, authority and useful stopping point. Reconstruct one real episode from a record, observation or account. Mark a hypothetical walkthrough as such.
2. At each point of uncertainty, write the question the person needs to answer. Include implicit work such as remembering a figure across screens. Include the option to look around and leave.
3. Give each distinct operation a local ID. Record the inputs, source and risk of answering incorrectly. Keep the same units when comparing designs. Split a question if answering it combines a rule with a judgment.
4. Assign each operation below. Map the resulting requirement to the [interaction patterns](interaction-patterns.md). One compact table suffices.

## Assign responsibility

| Assignment | When to use | Design obligation |
|---|---|---|
| A · Eliminate | The interface creates the work, such as reconstructing a discarded filter. | Remove the cause. Preserve orientation, feedback, correction and access to evidence. |
| B · Automate | The system has reliable inputs, a defined rule and authority to perform the operation. | Calculate or retrieve the result. Keep the basis inspectable. Define what happens when inputs are missing, stale or inconsistent. |
| C · Assist | The system can gather useful evidence, but the answer depends on context or uncertainty. | Present relevant differences, source, uncertainty and consequences together. Allow independent inspection and correction. |
| D · Human judgment | An accountable person must weigh values, authorize an effect or handle an exception. | Preserve a genuine choice, including refusal or deferral where allowed. Distinguish preview, confirmation, execution and receipt. |

Check the boundaries. A system can compute eligibility without authority to issue an instruction. When an input is unavailable, use a visible unknown state and a route to obtain it. Keep the original requirement visible when evaluating how much work remains.

## Worked example

These work-package facts and policies are illustrative. A manager can browse permitted work, inspect a flagged permit and assess a possible reassignment. Only the manager can order the move.

| Scenario / operation | Person's question | Assignment and inputs | Design implication and observable check |
|---|---|---|---|
| S1 / 1 | Can I inspect ordinary work too? | A · Avoid having to clear a hidden exception filter. | Show scope and access to all permitted records. With zero exceptions the ledger still contains the expected records. |
| S2 / 1 | Which permit caused the flag? | B · Join the work record to the permit by a known ID. | Open the corresponding permit basis from the summary. A mismatched permit fails. |
| S3 / 1 | Which subset was I reviewing? | A · Prevent loss of context on return. | Restore the filter, current record and focus. Verify the actual before and after states. |
| S4 / 1 | Is the permit expired? | B · Compare the validity period with the applicable time under the agreed rule. | Show status and the relevant dates together. Test a date on each side of the boundary. |
| S5 / 1 | What would moving this crew cost? | C · Projected time, cost, uncertainties and alternative work. | Compare staying with moving on the same basis and make missing costs evident. |
| S5 / 2 | Should I issue an instruction? | D · Manager has authority and local context. | Inspecting advice must leave the assignment unchanged. Check the instruction record separately. |
| S6 / 1 | What if the permit record is missing? | C · An unresolved status needs follow-up. | Show who can verify it and deny release under the assumed policy. |

## Check the remaining work

Freeze the scenario, operation IDs and decision evidence before comparing alternatives. After walking each design classify each A or B operation as removed, still required or unverified. Include the evidence location and design version. Do not infer removal from a label in the specification.

- **Residual work.** Count still-required A and B operations divided by all applicable A and B operations. List unverified IDs separately. With unknowns, report the range from known residuals to known residuals plus unknowns over the same denominator. For example, one residual and one unknown out of four means 25–50% remaining.
- **External memory.** Count transfers where people have to carry a fact across views or into another tool. Record the fact and both endpoints.
- **Decision evidence.** For each C or D choice, compare independently required facts with those actually accessible at that decision. Identify missing and unverified facts by name. A missing critical fact needs a safe response even when coverage is high.

Use N/A for an empty denominator. Never count suppressing exploration, hiding a warning or taking over a person's decision as a reduction in work. Counts describe operations. Claims about effort, time or comprehension require observations of people doing the task.

## Optional handoff fields

When a structured handoff is in use, attach the inventory to the corresponding scenario. For example, a design for S4 could declare the following.

```json
{
  "cognition": [
    {"id":"C1", "kind":"B", "question":"Is this permit expired?", "residual":null, "memory":[]},
    {"id":"C2", "kind":"C", "question":"What can I do next?",
     "required":["permit","validity"], "available":["permit","validity"],
     "outcomes":["expired","unknown"],
     "paths":{"expired":"Request renewal","unknown":"Request verification"}}
  ],
  "displayed": [
    {"id":"permit", "supports":["C1","C2"]},
    {"id":"validity", "supports":["C1","C2"]}
  ]
}
```

Use IDs consistently within the scenario. `kind` sets responsibility. For A and B set `residual` to true if the user still performs the work, false if removed or null if unverified. List required memory transfers in `memory` and default-visible items in `displayed`. These links can reveal gaps in a plan. Verify the declared behavior against the actual artifact.
