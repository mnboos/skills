---
name: clean-jvm-code
description: Enforce strict typing, null safety, clean structure and resource ownership when writing, reviewing or refactoring Java and Kotlin services, libraries and applications.
---

# Clean JVM Code Guidelines

## Scope

Apply these rules to handwritten Java and Kotlin code in scope for the task. Leave generated code, binding or R classes, third-party code, build scripts, and unrelated files outside this workflow.

Apply the typing rules to tests and fixtures as well. Preserve public contracts, exception behavior and side effects in refactors. In reviews, report violations without editing files or build settings.

## Type contracts

- **Kotlin** — Declare property types, function parameters and return types explicitly, including private helpers. Block-bodied functions returning `Unit` may omit it. Allow inference for locals and lambda parameters with a precise contextual type. Resolve Java platform types at the interop boundary with explicit nullability and checks.
- **Java** — Parameterize all generic types and declare nullability using the project's annotations or package defaults. Check nullable values before dereferencing them. Keep inferred locals precise. Avoid raw collections, unchecked conversions and string-keyed maps as domain models.
- **Both** — Keep `Any?` or `Object` at genuinely heterogeneous boundaries. Decode into typed records or data classes before applying domain rules. Prefer immutable values and prevent mutation through shared collection aliases. Never silence a diagnostic to pass a build. Isolate unavoidable interop exceptions, document the guarantee and test it.

## 1. Null Safety and Boundaries

- **Handle nullable values explicitly.** Use smart casts and safe calls. Reserve `!!` for test fixtures with a proven invariant or an isolated interop adapter with a documented non-null guarantee.
- **Validate at boundaries:** Validate external inputs (network payloads, request bodies, intents, extras, database rows, config or preferences) at the entry point and map them into clean domain models or state objects.
- **Model states explicitly:** Prefer sealed classes or sealed interfaces in Kotlin (and clear immutable state types in Java) over multiple booleans like `isLoading`, `isError`, and `hasData` that can contradict each other.

For a new parser whose contract accepts only nonblank strings and returns a trimmed name or `null`, use the following boundary.

```kotlin
fun parseUserName(payload: Map<String, Any?>): String? {
    val rawName = payload["name"] as? String ?: return null
    return rawName.trim().ifEmpty { null }
}
```

The caller must handle rejection. Replacing a formatter that stringifies numbers or preserves whitespace with this parser changes behavior. Confirm that change is in scope first.

## 2. Structure and Pragmatism

- **Keep architecture light:** Group code by feature or domain rather than scattering tiny single-method classes across deep abstraction layers. Do not introduce interfaces, repositories, use cases, or factories unless there is a real second implementation, async boundary, or testability need.
- **Arrange code top-to-bottom:** Order members predictably inside a class or component: public entry points and state first, helper methods below, and private details at the bottom so a reader can scan from top to bottom.
- **Keep functions focused and shallow:** Use early returns to avoid deep nesting. Extract a helper only when a block has a clear name and independent logic, not for one-line wrappers.
- **Respect lifecycles and resources.** Keep handlers thin. Never retain a short-lived context in a longer-lived object. Close owned resources with Java try-with-resources or Kotlin `use`. Tie async work to an owner, propagate cancellation, preserve interrupt status when handling interruption locally and protect shared state against races.

```kotlin
// Avoid
class OrderController {
    fun loadOrder(id: String?) {
        if (id != null) {
            if (id.isNotBlank()) {
                val order = fetchOrder(id)
                if (order != null) {
                    showOrder(order)
                }
            }
        }
    }
}

// Prefer
class OrderController {
    fun loadOrder(id: String?) {
        if (id.isNullOrBlank()) return
        val order = fetchOrder(id) ?: return
        showOrder(order)
    }
}
```

## 3. File and Module Organization

- **Right-sized files:** Keep related types, state models, and helpers together in a cohesive file or feature package. Split a file when it grows hard to scan or mixes unrelated concerns. In Kotlin, group small, closely related declarations when that improves readability. In Java, keep each public top-level type in its matching file and group related types by package.
- **Keep public surfaces small:** Make internal helpers `private` or `internal` (package-private in Java). Expose only what callers and tests actually need.

## 4. Naming and Comments

- **No inline comments:** Do not write comments that restate what the code is already doing. Write clear names and structured steps so the code reads like prose. Keep comments rare and only for non-obvious constraints, workarounds, or edge cases.
- **Use plain, concrete names:** Name classes, functions, and variables after what they represent or do. Avoid filler words like `Manager`, `Helper`, `Util`, `Processor`, `Smart`, `Base`, or `Impl` unless they reflect a real, distinct role.
- **Avoid dense expressions:** Break complex conditions, formatting chains, or multi-step calculations into named local variables instead of long chained expressions or nested ternaries.

## Verify

Compile affected modules with their configured toolchain. Run focused tests, lint and nullability checks. Inspect exposed signatures, unchecked warnings and mutable aliases even when compilation passes. Exercise malformed inputs and relevant failure or cancellation paths. Report unavailable checks and distinguish existing issues from new violations. Give review findings with locations, consequences and fixes.

## Worked Example

Input snippet to review: the caller requires positive integer percentages to display a discount and every other input to display `"No discount"`.

```kotlin
fun formatDiscount(rawPercent: Any?): String {
    return if (rawPercent != null) if ((rawPercent as Int) > 0) "${rawPercent}% off" else "No discount" else "No discount"
}
```

Review output:

- **Major:** `rawPercent as Int` can throw `ClassCastException` on non-integer inputs. For this formatter, accept positive `Int` values and return `"No discount"` for other inputs, including `2.5`. Use `val percent = rawPercent as? Int ?: return "No discount"`.
- **Minor:** The nested `if` expressions make the fallback hard to follow. After the type check, use a single `if` expression to return the discount label for a positive percentage or `"No discount"` otherwise.
