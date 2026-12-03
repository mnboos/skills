---
name: unslop
description: >-
  Refactor existing code to remove AI-generated bloat, needless abstractions,
  and duplicated logic while preserving behavior. Use when asked to unslop
  an implementation, clean up an LLM-generated diff, or simplify module
  boundaries within an existing implementation.
---

# Unslop code

Make the in-scope code easier to understand and change. Use the repository's
idioms and domain language. Judge code by the cost it imposes on its readers
and callers, regardless of who wrote it.

## Establish what must hold

- For a diff, inspect the changed code against its base and trace its callers.
  For a named area, start at its normal entry points. Include nearby code
  when it owns behavior the cleanup needs to reuse or move. Preserve unrelated
  worktree changes.
- Read representative implementations, tests, and repository guidance. Trace
  the success path and relevant failure paths before editing. Identify
  observable contracts such as error types, defaults, persistence formats,
  side-effect order, and retry or concurrency guarantees where applicable.
- Use existing checks as a baseline when practical. Add focused
  characterization coverage if a risky contract is otherwise unverified.
  Surface suspected bugs separately unless the user also asked for fixes.

## Simplify at the right level

- **Control flow.** Before combining branches, compare their results, errors,
  and side effects, including cleanup and log events. Remove unreachable paths
  once you establish why they cannot run. Simplify nesting where the main flow
  becomes easier to follow.
- **Indirection.** Inline pass-through helpers, wrappers, or forwarding layers
  whose names or interfaces add little meaning. Keep boundaries that enforce
  a policy, own a resource, isolate an integration, or let callers use a
  capability without knowing its implementation.
- **Duplication.** Reuse the existing owner of a rule when two paths must
  change together. Keep superficially similar code apart if it represents
  different domain rules. Remove speculative options only after checking
  callers, configuration, and extension points.
- **Encapsulation and single responsibility.** Give each module or class a
  cohesive responsibility. Separate concerns that change for different reasons,
  and keep steps that enforce the same invariant together. Let the owning
  module enforce its invariants through a small public API. Keep mutable
  state and implementation details private where callers do not need them.
- **Interfaces and dependencies.** Expose only the operations callers need.
  Where implementations are interchangeable, preserve their observable
  contract, including errors and side effects. Keep domain policy independent
  of infrastructure details where the boundary matters. Add extension points
  for supported variation and use the language's simplest suitable construct.
- **Magic numbers.** Name numeric literals that encode domain rules, limits,
  timeouts, or protocol values. Include units where they matter and reuse the
  existing definition when there is one. Keep obvious literals such as zero
  in an emptiness check.
- **Indexing.** Use iteration, destructuring, or a safe lookup when it
  expresses the intent more clearly. When an index is needed, establish that
  the element exists through a bounds check or a validated invariant.
  Destructuring alone does not establish that an element exists. Follow the
  established missing-element contract and check relevant empty or short
  inputs. If handling a reachable missing element requires a new behavior
  choice, raise it as a bug separately unless fixes are in scope.
- **TypeScript destructuring.** Destructure properties and receiver-independent
  functions when it avoids repeated object access and the local names are
  clear. Keep methods that depend on `this` on their receiver or bind them.
- **Noise.** Remove verbose inline comments that narrate the code. Use names
  and control flow to make the operation clear, and keep short comments for
  intent, compatibility, or constraints the code cannot express. Remove
  redundant aliases and checks already guaranteed by a trustworthy boundary.
  Treat external input validation as part of the boundary contract.

Prefer the smallest coherent change that solves the structural problem. A
local cleanup can preserve an existing module shape. When callers repeatedly
coordinate the same steps or enforce the same invariant, consider moving
that responsibility behind one clear interface. Favor readable names and
explicit steps where compression would hide decisions or side effects.

See [worked examples](references/examples.md) when moving persistence rules
into one owner or replacing positional access with a typed boundary.

## Verify the result

Review the final diff through the normal entry points. Check that caller
obligations, observable behavior, and dependency direction still hold. Run
the relevant tests and configured lint, type, or build checks. If a check
cannot run, report the resulting verification gap.

For an implementation request, make the edits and summarize the structural
improvements and verification. For review-only requests, identify the
specific code, the cost it imposes, and a concrete change.
