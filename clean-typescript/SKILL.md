---
name: clean-typescript
description: Enforce strict typing, runtime validation, named functions and clean module boundaries when writing, reviewing or refactoring handwritten TypeScript.
---

# Clean TypeScript Guidelines

## Scope

Enforce these rules on in-scope handwritten TypeScript, including tests and component scripts. Leave generated files, vendor code, JavaScript-only changes and unrelated cleanup alone. Preserve observable behavior during refactors. Report review findings without editing files.

## IDE Inspections

If an IDE is available during a clean-code review or refactor, ask the user whether to run relevant inspections and name the proposed checks and scope. An explicit request already authorizes that scan. Continue authorized code work while awaiting an answer.

For a PyCharm maintainability review, consider these JavaScript and TypeScript inspections.

- Check **Overly complex function**, **Function with too many parameters**, **Overly long function**, and **Overly nested function** for function metrics.
- Check **Duplicated code fragment** and **Unused global symbol** for repeated logic and dead code.
- For control flow, check **Duplicate condition in ‘if’ statement**, **‘if’ statement with identical branches**, and relevant checks from **Potentially confusing code constructs** and **Potentially undesirable code constructs**. Nested conditionals and complex boolean expressions are good starting points.

Review each finding in context. Prefer named options when positional inputs can be confused, and extract cohesive responsibilities from long functions. Verify references in Vue templates, dynamic imports, module augmentations, and test mocks before removing symbols. Keep idiomatic callbacks, simple ternaries, intentional early exits, and test fixtures when they make the code clearer. Rerun the authorized checks after edits and report remaining findings that need judgment.

## 1. Type Safety

* **Complete types.** Declare parameter and return types on every named function and method, including private helpers. Type fields, collection elements, generic arguments and callback contracts. Allow inference for locals, generic calls and inline callbacks only when the resulting types are precise. Use `Promise<T>` for async results and `void` for functions without a result.
* **No `any`.** Reject explicit, implicit and propagated `any`. Assign untyped results to `unknown` and narrow before use. Check nullable values and possibly absent indexed entries. Never hide a violation with a double assertion, suppression or weaker compiler settings.
* **No unchecked assertions.** Ban `as Type`, `<Type>value` and non-null assertions (`!`) except for the isolated typing defect below. Use `as const` for literal preservation and `satisfies` to check a shape while retaining inference. Neither validates external data.
* **Use type guards and narrowing:** Write user-defined type guards (`value is Type`), or use `in` checks, `typeof`, `instanceof`, and discriminated unions so the compiler proves types naturally.
* **Validate at boundaries:** Parse external inputs (JSON responses, environment variables, form data) with runtime checks or schema validators at the system boundary.
* **Model closed states.** Prefer string literal unions to new enums. Check exhaustive handling with `never` so a new variant forces a decision. Preserve existing public enum and wire contracts.
* **Exceptions:** Only use a type assertion when interfacing with a broken third-party type definition where no runtime check is possible. Isolate the assertion inside a single small helper function and add a comment explaining why it cannot be avoided.

```ts
// Avoid
function getUserName(data: unknown): string {
  return (data as { name: string }).name;
}

// Prefer
function isUserRecord(value: unknown): value is { name: string } {
  return typeof value === "object" && value !== null && "name" in value && typeof value.name === "string";
}

function getUserName(data: unknown): string {
  if (!isUserRecord(data)) {
    throw new Error("Invalid user record");
  }
  return data.name;
}
```

## 2. Functions

* **Use `function` declarations.** Declare named standalone functions with `function`. Keep receiver-dependent methods on their object.
* **Extract complex callbacks.** Move multi-step logic into a typed named function. Preserve lexical `this`, callback identity and when reactive inputs are read. If a regular function would lose a required binding, retain a typed arrow at that boundary and delegate the work. For example, `items.filter(item => this.isEligible(item))` preserves the receiver while `items.filter(this.isEligible)` can lose it.
* **When inline functions are acceptable:** Short, single-expression callbacks that depend directly on local closure variables (such as `items.filter((item) => item.groupId === currentGroupId)`) are acceptable when extracting them would obscure intent. Otherwise, pass a named function reference (such as `items.filter(isActive)`).

```ts
// Avoid
const getActiveUserEmails = (users: User[]): string[] => {
  return users
    .filter((user) => {
      return user.isActive && !user.isSuspended;
    })
    .map((user) => user.email);
};

// Prefer
function isEligibleUser(user: User): boolean {
  return user.isActive && !user.isSuspended;
}

function getUserEmail(user: User): string {
  return user.email;
}

function getActiveUserEmails(users: User[]): string[] {
  return users.filter(isEligibleUser).map(getUserEmail);
}
```

## 3. File and Module Structure

* **Balanced granularity:** Group related types, constants, and functions into cohesive modules organized by feature or domain.
* **Avoid extremes:**
  * Do not put the entire application into one giant file.
  * Do not create a separate file for every tiny function or single-property type.
* **Practical boundaries:**
  * Consider splitting when distinct responsibilities can be named and used independently. Length is a signal to inspect cohesion.
  * Consider merging small files that serve one responsibility and are always used together.
* **Explicit exports:** Export only the public API of each module. Keep internal helper functions unexported at the bottom of the file.

## 4. Readability and Naming

* **Keep code readable:** Favor clear, step-by-step logic over clever one-liners, nested ternaries, or dense method chains. Assign intermediate steps to named variables.
* **Destructure when it clarifies access:** Destructure properties and functions that can be called independently when it avoids repeated object access and the local names are clear. Keep methods that depend on `this` on their original object or bind them explicitly.
* **Use plain words:** Name variables, functions, types, and files with simple, everyday words that describe what they hold or do.
* **Avoid unnecessary adjectives:** Do not use vague, promotional, or filler adjectives in names, comments, or documentation (avoid words like `smart`, `fast`, `simple`, `advanced`, `clean`, `helper`, or `manager`). Only use an adjective when it states a concrete domain fact (such as `activeUsers` or `emptyCart`).

## Verify

Run the project's type checker in strict mode, configured lint and focused tests. Use the appropriate component checker for framework files. If the project is less strict, use a per-run strict check where supported and separate existing diagnostics from new violations. Leave persistent configuration changes to explicit tooling tasks. Inspect inferred types, assertions and callback bindings even after a clean build. Report unavailable checks and give review findings with locations, violated rules and concrete fixes.
