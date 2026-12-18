---
name: clean-python
description: >-
  Enforces strict typing, clear structure, explicit error handling and reliable
  resource management when writing or reviewing Python. Use
  for requests to review Python, clean up a Python module, or refactor a Python
  CLI, service, or tool.
---

# Clean Python

Read the project's supported Python versions, tooling, and relevant callers.
Preserve external behavior, configuration, and exception contracts when
refactoring. Apply these requirements to all in-scope handwritten code,
including tests and scripts. Existing untyped code is no precedent for new
gaps. In reviews, report violations without editing files.

## Require complete types

- Annotate every function and method, including private helpers, fixtures,
  callbacks and constructors. Specify parameter and return types, including
  `-> None`. Let the checker infer ordinary `self` and `cls`, contextually
  typed lambdas and locals whose precise types follow from their values.
- Type fields, collection elements, mapping keys and values, and callable
  signatures. Give empty containers explicit types when inference lacks
  context. Use a `TypedDict` for fixed dictionary shapes, a dataclass for
  structured domain values and a `Protocol` for a required interface.
- Keep `Any` out of application code. Bind untyped library results to
  `object` at the boundary and narrow before use. Never satisfy the checker
  by casting unchecked input, disabling diagnostics or copying an ignore.
  If a dependency's typing is wrong and a typed adapter alone cannot solve
  it, isolate the smallest workaround, document the guarantee and test it.

## Structure and behavior

- Validate and normalize untrusted inputs where they enter the program. Keep
  missing, null, false, and empty values distinct when the contract does.
  Remember that booleans are integers for `isinstance(value, int)` when
  validating JSON numbers.
- Keep parsing, domain rules and side effects in focused functions. Use
  guard clauses, descriptive names and named intermediate values. Give each
  invariant one owner. Extract an abstraction only for a concrete need.
- Give structured dictionary returns a named shape. Use an existing response
  model at a serialization boundary when it represents the result. Use
  `TypedDict` when callers need a dictionary, and type nested records as well.
  Mark omitted keys with `NotRequired` and use `T | None` for nullable values.
  Reserve `dict[K, V]` for dynamic keys with a common value type. Use a dataclass
  when an internal record benefits from attributes.
- Catch exceptions at the layer that can recover, translate, or add context.
  Keep the protected block small enough that unrelated failures propagate
  correctly. Preserve the cause when translating an error.
- Use context managers for files, sockets, locks, and other resources with
  clear lifetimes. For retries and concurrent writes, check both the
  in-memory state and what readers can observe on disk or over the network.
  Keep blocking work off the event loop and propagate cancellation.
- Write docstrings on three lines: opening triple quotes, a description starting with an imperative verb, and closing triple quotes.
- Keep comments for constraints, assumptions, or reasons for a workaround.
  Follow the repository's formatter and type-checking conventions without
  churning unrelated files.

## Lint and verify

- Read the project's lint configuration and check the edited files early.
  Follow its import conventions. Move genuinely type-only imports behind
  `TYPE_CHECKING` after checking for runtime annotation readers such as API
  routers, validation models, and decorators. When imports or signatures touch
  one of those boundaries, exercise framework startup and compare the generated
  API schema if the project publishes one.
- Make new boolean options keyword-only when the name clarifies the call.
  Check callers before changing an existing signature, including framework
  overrides, callbacks, and persisted job arguments. Scope lint exceptions to
  the contract that needs them.
- Keep tests independent of local environment settings. Override every setting
  that can take precedence over an asserted fallback.
- Run the configured formatter, focused tests, lint and strict type checking
  with the project environment (for example, `mypy --strict` on the affected
  package or Pyright with its strict configuration). Check for inferred `Any`
  and uncovered functions even when the checker passes. Keep build policy
  unchanged unless requested. After an autofix, review the diff for contract
  changes and rerun the checks.
- In reviews, give the file and line, the rule or triggering input, the
  observable consequence and a concrete fix. Report pre-existing diagnostics,
  new violations and unavailable checks separately.

## The Zen of Python

Use Tim Peters's Zen of Python (PEP 20) to choose between compliant solutions.

- **Explicit is better than implicit.** Make precedence and defaults visible
  when readers need them to predict behavior.
- **Readability counts.** Prefer the straightforward implementation when two
  approaches preserve the same behavior. Keep complexity that protects a
  real invariant and explain what it protects.
- **Errors should never pass silently, unless explicitly silenced.** Suppress
  an expected error only when the resulting state is valid and the caller
  can safely continue.
- **Practicality beats purity.** Let compatibility, measured performance,
  and existing project conventions justify exceptions to style preferences.

## Example

A service uses `isinstance(count, int)` to validate a JSON chunk count.
JSON `true` passes and is treated as one chunk. For a field that accepts
only positive decoded integers, validate before returning a typed value.

```python
def parse_chunk_count(value: object) -> int:
    if type(value) is not int or value <= 0:
        raise ValueError("Expected a positive integer chunk count")
    return value
```
