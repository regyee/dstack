---
name: dstack-interaction-design
description: Turn a product brief into role-specific interactions. Analyze cognitive tasks, choose UI patterns, assign human and system responsibilities, and define observable acceptance scenarios.
---

# Dstack interaction design

Translate a user problem into a workflow people can carry out in the product. Use this when a feature's purpose is broadly understood but its roles, GUI, or operating steps are unclear.

Use the discovery scenarios or extract the role, intent, trigger, obstacle, authority and outcome from the available material. Preserve scenario IDs and evidence sources. Flag inferred rules. Ask for missing information when it could change the interaction or decision rights.

Apply [Dstack usability](../dstack-usability/SKILL.md) while designing and again when evaluating the result. When installed alone, use the checks below and the two bundled references.

## Design from the person's questions

Before proposing screens, build a short [cognitive task inventory](references/cognitive-task-inventory.md) for the scenario. Decide what confusion to eliminate, what the system can calculate, what evidence it should organize and what judgment belongs to the person. A small change can fit in a single row.

Use the [interaction patterns](references/interaction-patterns.md) to turn those questions into a layout, controls and sequence. Keep the authorized ledger available when people browse or investigate. Preserve the ability to switch between a summary and its source records. Allow browsing to end without a submission or decision.

For an important disputed choice, sketch two distinct ways to do the work. Test both with the same starting facts, including a case that could disprove the preferred design. Recommend one and record the tradeoff, rejected alternative, evidence and what would change the choice.

## Map the work to the interface

For each relevant role and scenario, map the following.

1. What brings the person to the task and what they need to accomplish.
2. What the person needs to see, including the evidence needed for a decision.
3. What the person can click, enter, choose, confirm, or hand off.
4. What the system does in response and how it shows the resulting state.
5. Who owns any next step, what record is produced or how the person can stop.

Make role-specific views follow from different responsibilities, decisions, and information needs. Avoid adding a separate role or screen without a distinct work reason. Prioritize information needed for the current task and make supporting detail available when needed.

## Include human and system responsibility

State which actions belong to a person and which the system or AI may perform. For consequential or uncertain actions, make the evidence, recommendation, confirmation, and escalation path clear. Describe the relevant empty, blocked, error, waiting, and completed states when they change what the user should do.

Walk the proposed interaction again. Mark the facts users still have to find, remember, calculate or compare on their own. Check that each material choice has the necessary evidence, an action within the role's authority and a way to defer or recover when information is missing. Record unresolved work with its impact.

## Produce an interaction specification

Return a role-by-role flow showing the user's action, the visible information or control, the system response, the state change, and the next owner. Include the key page or screen purpose and the main information hierarchy. A diagram or rough prototype is useful when it resolves a real interaction question.

Finish with representative acceptance scenarios. A person should be able to tell why they are here, what action is available, what happened after acting, and who owns the next step or completed result.

Give each critical scenario a stable ID. Include browsing and tracing a summary to its records when relevant, even if the person can leave without acting. Before measuring the design, specify the starting data, the observable result, a counterexample and which decisions stay with the person. Keep these expectations separate from the proposed layout and its selectors.

Pass the inventory, pattern decisions and scenario checks to the brief by ID. Link any actual design artifact or measurement to its revision. Distinguish a predicted outcome from observed behavior. Where recognition or judgment matters, describe the uncoached task and what to observe.
