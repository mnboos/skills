---
name: clean-monkey-c
description: >-
  Use when implementing a Garmin Connect IQ feature, fixing a Monkey C bug,
  or reviewing or refactoring Garmin watch code or .mc files, including
  strict typing, lifecycle, storage, device compatibility, and memory issues.
---

# Clean Monkey C

Read the manifest, Jungle build configuration, and affected callbacks first.
Preserve supported devices, app permissions, feature variants, and stored
data unless the task changes them. Enforce these rules on all in-scope
handwritten code, including tests. A review reports violations without
editing sources or build settings.

## Types and structure

- Verify Toybox APIs, callback signatures, and feature availability against
  the project's SDK and device profiles. Use capability checks where support
  varies. Check both sides of annotation-based feature flags when code or
  references move.
- Follow Garmin's [Coding Conventions](https://developer.garmin.com/connect-iq/monkey-c/coding-conventions/).
  Keep one class per source file, use the documented naming and brace style,
  and call the superclass initializer first in subclasses.
- Apply Garmin's [Monkey Types](https://developer.garmin.com/connect-iq/monkey-c/monkey-types/)
  with the SDK compiler in strict mode (`monkeyc --typecheck 3`) for build
  verification. Type every field, parameter and return value, including
  private helpers and callbacks, using the SDK's required signatures.
  Specify array elements, dictionary keys and values, and callback argument
  and result types wherever the target SDK supports them. Infer locals only
  from precise typed values. Narrow nullable and union types before use.
- Keep broad SDK types at the adapter boundary. Never use a cast, suppressed
  diagnostic or lower type-check level to conceal a mismatch. Document any
  unavoidable SDK limitation and test the runtime check that covers it.
- Keep callbacks short. Separate decoding, state transitions and device I/O.
  Use guard clauses and descriptive names. Give each state transition one
  owner and handle every supported state explicitly.
- Use named enums for closed sets such as note states and request operations.
  Model records with typed, named fields. Keep positional arrays for formats
  that require them and validate their length and element types when decoding.

## Boundaries and lifecycle

- Decode storage, properties, resources, and incoming messages at the
  boundary. Check required keys, runtime types, and relevant constraints such
  as allowed values and byte lengths. A dictionary type or cast does not
  guarantee its shape. Use runtime checks such as `instanceof` for concrete
  types and validate enum membership before casting external values.
  Pass validated values or typed records to app logic.
  Preserve existing stored and wire formats unless the task changes them.
- Keep storage key construction with the code that owns the stored data.
  Route related reads, writes, and deletes through that code so recovery and
  sync use the same keys.
- When a catch handles a failure locally, log a warning with the operation
  and exception details before returning a fallback or continuing. Leave
  logging to the caller when rethrowing. Keep tokens, keys, and audio out of
  the log.
- Trace foreground, background, and asynchronous transitions. Check that
  timers, capture, playback, and communications stop or complete on the
  relevant lifecycle paths. Handle callbacks that arrive after cancellation
  or while state has changed.
- Keep persisted metadata and payloads consistent across interruption, retry,
  and deletion. Identify the write that makes new state visible and verify
  that recovery can finish or discard partially written state.
- Keep allocations and work bounded in drawing, audio, and background
  callbacks. Reuse the project's existing representations and explain device
  workarounds where their reason is hard to infer.

## Verify

Compile the affected device and feature variants at level 3 with the
repository's Connect IQ tooling. Use a per-run setting. Persist strict
checking only when build configuration is in scope and the affected variants
pass. Report any existing diagnostics separately from new ones. Use the
simulator for observable behavior where practical.
Report separately what compiled, what ran in the simulator, and what needs
physical hardware. Give review findings with locations and concrete failure
conditions.

## Example

A delete path removes audio chunks before saving the updated catalogue. If the
save fails, the catalogue still points to missing audio. Flag the ordering and
recommend a persisted deletion marker with retryable cleanup so recovery
can finish the deletion without presenting a broken recording.
