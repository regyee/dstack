---
name: architect
description: "Sketch types, signatures, and module structure before code, then stay in the loop while implementation fills in. Use for /architect, 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape."
disable-model-invocation: true
---

# Architect

Before writing code, trace every system the change touches, then sketch two different shapes for it (types, signatures, module boundaries) and pick the one where each piece of state has one owner, each task has one way to do it, and callers need to know least. Redesign instead of patching if workarounds repeat.

For a product change, compare both shapes against the brief's scenarios. Trace each critical constraint to the state owner, data or permission boundary and an observable check. For example, if people can browse with zero alerts, a query that returns only flagged records loses that capability. Show which design preserves it. If neither can, surface the conflict for product review before implementation.

For a large or contested design, run the **arena** skill instead of sketching alone.
