---
name: dstack-mode
description: Shape new or changed product behavior through discovery, interaction design, usability and brief review. Carry the confirmed scenarios and evidence into implementation.
---

# Dstack mode

Use this workflow for new products or changes to what people can see, understand or do. A bug fix restoring agreed behavior or a technical change preserving that behavior can follow its engineering workflow. Revisit product work if the intended behavior changes or is disputed.

## Check all four areas

Work in one [product brief](references/product-brief-template.md). At **each** check, inspect available material yourself first. Record what is supported, what is missing and how that affects the design. Ask the user only for missing facts or choices that could change the outcome. Record their corrections in the relevant section. Reuse existing answers, identify assumptions and keep exploring reversibly while a decision is open.

Use the linked skills when installed. When working alone use the checks below. A small change can take one line per check, including a reason where a check does not apply.

| Check | Input and work | Output consumed next |
|---|---|---|
| 1. [Discovery](../dstack-discovery/SKILL.md) | From goals, examples and sources, identify roles, authority, context, work, obstacles, value and evidence gaps. Include people who only want to browse. | Role and scenario list with sources, hypotheses and user capabilities to preserve. |
| 2. [Interaction design](../dstack-interaction-design/SKILL.md) | For each scenario decide what to eliminate, automate, assist or leave to the person. Apply usability standards while choosing the interaction. | Rationale, information hierarchy, visible states, actions, feedback, recovery, handoffs and expected outcomes with stable IDs. |
| 3. [Usability](../dstack-usability/SKILL.md) | Challenge the proposed flow against those expectations. Inspect the actual design structure, change a key fact and test an adverse case. | Expected and observed values, evidence links, design corrections and unresolved human checks by ID. |
| 4. [Brief review](../dstack-brief-review/SKILL.md) | Review the combined draft from the user's perspective. Reconcile conflicting claims, missing paths, evidence gaps and risks. | A concise revision for human confirmation with traceable checks and explicit limits. |

## Keep the product chain intact

Carry the role, situation, user task, current obstacle, system support, outcome, and evidence into later steps. A data model or business process alone does not specify what a person should do in the product.

Treat domain claims according to their evidence. Use a plausible hypothesis to move early exploration forward, label it as a hypothesis, and name a practical way to test it. Do not present a plausible role, pain point, or workflow as a confirmed user fact.

Use the lightest design artifact that can answer the open question. Scriptable claims need observations from the artifact. A written intention alone stays unverified. An interaction prototype can settle a design choice before formal implementation.

## Confirm the revision

Restate the goal, interaction, value and highest-risk boundary. Use `/in-your-own-words` if available. Show the revision, open assumptions, unresolved decisions and evidence. Before formal implementation obtain the user's explicit confirmation of that revision. Record the decision and its source. Honor an existing confirmation for the same scope. A model's restatement, passing probe or silence cannot authorize a revision. For design-only requests deliver the brief and stop there.

When a product requirement, authority, intended interaction or success criterion materially changes, invalidate the affected approval and evidence, revise the brief, identify impacted scenarios and tasks, and return the delta for confirmation. Retain unaffected work. A changed build needs fresh evidence even when the product brief remains valid.

## Handoff

Summarize the user outcome, roles, scenarios, decisions and actions, system behavior, value, evidence, assumptions, and unresolved product choices. Keep the handoff short enough to use as an implementation brief.

Once confirmed and implementation is requested, pass the brief path, revision, decision reference, scenario and constraint IDs, pass conditions, actual design evidence, runnable checks and unresolved items to `/poteto-mode` or the project's implementation workflow. Include the relevant content if files cannot be shared. Keep this pointer with every resume point.

Before dispatch, map every scenario to an owner, task and check. [Check assignment and evidence coverage](references/handoff-checks.md) using the optional local script or the same comparison manually. Retain distinct results for design, development and acceptance. A passing prototype only establishes the observed prototype behavior.
