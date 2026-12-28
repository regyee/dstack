---
name: dstack-usability
description: Design and evaluate GUI workflows for browsing, decisions and action. Measure observable design claims against an actual artifact, test counterexamples and flag user understanding that still needs observation.
---

# Dstack usability

Use this as both a design standard while shaping a GUI and an evaluation standard while reviewing a brief, prototype, or implemented interface. Apply it when a person may not know what to do or interaction requires avoidable interpretation.

The product may contain complex business rules. The interface should help people spend attention on the work and decisions that need their judgment, with the next software action easy to recognize.

The approach is informed by Steve Krug's *Don't Make Me Think, Revisited*. The review lenses below are Dstack's practical interpretation for role-based software, not a quotation or claim that every rule comes from the book.

## Usability standards

Use the same standards when proposing an interaction and when judging one:

| Standard | Design behavior | Review question |
|---|---|---|
| Make purpose and next action apparent | Show current scope, state and relevant actions. Allow people to browse and leave without a decision. | Can the role tell why they are here, how to inspect records and what they can do next? |
| Support scanning | Put task-critical status, evidence, and choices in a visible hierarchy. | Can the person find what matters without reading everything? |
| Use recognizable language and controls | Label actions in terms users understand and follow established conventions where they fit. | Does the control look and read like the action it performs? |
| Reduce avoidable decisions | Keep the user's attention on business judgment. Do not minimize clicks at the cost of clear, low-effort steps. | Is the person deciding about the work, or figuring out how the interface works? |
| Keep people oriented | Show location, progress, ownership, and a clear route through handoffs where relevant. | Can the person tell where they are and who has the next step? |
| Make system response visible | Confirm actions and show state changes, errors, and recovery choices. | After acting, can the person tell what happened and what to do now? |
| Remove task-irrelevant material | Prefer concise wording and omit controls or data that do not serve the current task. Preserve necessary evidence, safety information, and domain meaning. | Is anything competing with the task or making its meaning harder to see? |
| Make completion legible | Define the outcome and show when the task is complete or transferred. | Can the person recognize completion and its owner or consequence? |

## Apply the standards

1. Name the role, situation, task, and observable completion state. Use a representative scenario from the brief, product, or domain material. Mark assumptions about user behavior or business rules.
2. For **design**, map the task into page purpose, visible information, available action, system response, and next owner. Recommend a coherent interaction that meets the standards. If an experiment can settle a disputed choice, compare sketches or prototypes on the same scenario. Use the Prototype playbook when available.
3. For **review**, walk the actual interface from entry to completion. At each step, record what the user sees, what action appears available, what decision is required, what the system does, and what the user can tell afterward.
4. Check the real artifact on the relevant surface. When a representative user can participate, give them a concrete task without coaching and observe where they pause, choose the wrong action, ask for help, or fail to finish. Otherwise perform a documented walkthrough and label it as a heuristic review, not user validation.

## Measure the design

1. Pick [indicators](references/design-metrics.md) that could change the design. Set the expected values, scope and critical errors before inspecting it. Preserve the scenario and constraint IDs from the brief, or assign an ID when working independently.
2. For scriptable claims, obtain [structural evidence](references/structural-evidence.md) from the actual design artifact. Save raw observations by revision, actual and expected values, and evidence locations. Use the same checks on each later build and collect fresh evidence. Missing observations remain unverified.
3. Run [scenario tests](references/scenario-tests.md). Change a relevant fact and check a deliberately broken copy when practical. For comprehension, use an independent unprompted interpretation check and distinguish model predictions from human observations.
4. A harmful misunderstanding or unconfirmed irreversible effect blocks acceptance of the affected scenario regardless of aggregate scores. Report open critical checks, next owner and retest conditions separately.

## Give a recommendation

For design, lead with the recommended interaction and explain how it meets the standards. For review, lead with the most important task failure and who it affects. For each recommendation or finding, include the scenario step, observable evidence or design rationale, consequence for the user or business, a focused change, and a way to verify that change.

Own the design recommendation. Explain why it fits the role and task, note meaningful tradeoffs, and name unresolved assumptions. Do not ask the user to choose among unexplained layouts. Invite correction about real work, organizational context, and product preference where those can change the decision.

Do not equate visual polish, a low click count, or an internally coherent business flow with usability. If no representative user was observed, say what remains unproven.
