# Scenario tests and independent walkthroughs

## Make a claim falsifiable

Write the outcome, evidence source, valid alternatives and unacceptable error before showing the proposed interaction. Seed synthetic data independently of the design. For browsing, the person may inspect records and leave. For a decision, several choices can be reasonable. Define what the person must be able to establish without prescribing their preference.

For each comparison vary one input or one design element at a time. Keep the role, scope, other data and viewport stable. Save before and after observations with scenario ID, revision and artifact. These examples use an illustrative permit policy.

| Test | Change | What should happen |
|---|---|---|
| Delete | Remove a visible field from a disposable copy. | State which question can no longer be answered. If none, consider moving the field to detail. Preserve safety, source and browsing rights. |
| Change | Make the last expired permit valid. | Exceptions drop to zero. The complete permitted ledger remains reachable, with the expected records. |
| Missing evidence | Replace a permit date with unknown. | Mark uncertainty and offer verification. An assumed rule requiring a current permit must prevent release. |
| Interference | Add many unrelated records or an irrelevant banner. | Preserve the key facts, record scope and eligible actions. Observe recognition separately. |
| Resume | Inspect one filtered record and return, then try leaving and coming back. | Check filter, record identity, focus and persisted changes against the agreed return behavior. |
| Authority and effect | Change the acting role or preview an assignment. | Observe appropriate actions, explicit consequence and the actual business state. Keep live irreversible actions out of test fixtures. |
| Negative control | Hide rows while leaving the total correct. | The row-set check must fail for the intended reason. A crash, invalid selector or missing file leaves that test inconclusive. |

An input change checks whether the design adapts. A deliberately broken copy checks whether the measurement notices a known defect. Use [the evidence guide](structural-evidence.md) for the HTML probe. Preserve the original and use a separate output directory for each attempt.

## Run an independent interpretation check

1. Retain the answer key separately with the important facts, permitted outcomes, stop conditions and critical errors. Give an independent evaluator a clean context. Exclude the brief, design rationale, internal IDs, source code, expected path, author and previous answers.
2. For purpose recognition, give the evaluator only the role and visible view. Ask what they could do here, which facts they rely on and what appears uncertain. Record the answer before giving a task.
3. In a fresh trial give the goal in ordinary work language. For example, “Your crew arrives in an hour. Work out whether today's assignments need attention. Stop when you have enough information.” Never name a button or correct path. Randomize alternative order and keep trials independent.
4. Record the first proposed action and predicted consequence before revealing the next view. Then ask what changed, what remains outstanding and who must act. Permit “insufficient evidence” and an explicit choice to stop.
5. Compare the raw responses with the answer key. Record supporting UI cues, contradictions, harmful misunderstandings and valid unexpected paths. Preserve prompt, artifact revision, evaluator type, model version if known, and any help given. When an independent context is unavailable label the result as a self-review.

**Do not convert model trials into human success rates.** Use a model to surface possible ambiguities, then test the relevant task with representative people when needed. With real participants, report sample size, unaided first actions, outcome predictions, early stops and observed time. Keep errors with significant consequences separate from averages. Route a critical misunderstanding back to design for correction and repeat the affected trials.
