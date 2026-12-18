---
name: justfiles
description: Create, edit, or organize Justfiles for the just command runner, including recipe groups and portable recipes for Linux, other Unix systems, and Windows.
---

# Justfiles

Use the project's existing Justfile, task scripts and documented `just` version. Preserve names, arguments, aliases, dependencies and default behavior unless the request changes them. Check which recipe bare `just` selects before editing, including when the default is implicit. Avoid inserting a new recipe ahead of an implicit default.

For a **new file**, default to `.justfile` and make bare `just` list recipes unless the user or project specifies otherwise.

## Group recipes by purpose

- Group new public tasks with `[group('Name')]` when supported by the project's version. Reuse established groups and put related definitions together. Preserve existing group membership and leave unrelated recipes alone unless reorganization is requested.
- Keep each public recipe in one group unless people would reasonably look for it in more than one. Use the same group and description for all implementations of a task. Put a short comment above the attributes when the name alone gives too little context.
- Mark internal helpers `[private]` or give them an underscore prefix. Keep the default list recipe out of the public task list when creating a new file.

## Support Linux, other Unix systems, and Windows

- Prefer one implementation when the project's tools and shell syntax work on all three targets. Check the real executable, shell, dependencies, and path handling on each target.
- When commands differ, keep the same public recipe name, arguments, group, and outcome. Pair `[unix]` and `[windows]` for separate implementations. `[unix]` includes Linux and macOS. If Linux needs distinct behavior, branch on `os() == 'linux'` inside the Unix implementation or dispatch from a single public recipe. Same-name `[linux]` and `[unix]` definitions overlap on Linux.
- Match each implementation to an available interpreter. Use POSIX `sh` and portable utility flags for shared Unix commands. On Windows, choose the shell the project supports and check its executable name. `powershell.exe` and `pwsh` are different prerequisites. With PowerShell, propagate failures from native commands and use `-LiteralPath` for parameters that accept it.
- Each line of a regular recipe runs in its own shell. Use a script recipe or an existing project script for commands that share shell state. For filenames and other arguments that may contain spaces or shell characters, pass them through exported recipe parameters or another shell-appropriate argument mechanism and quote them in the receiving shell.
- If a task depends on an OS-only capability with no equivalent, preserve the public entry point where practical and give a clear error on unsupported systems. State the limitation in the handoff.

## Example

This uses OS-specific shell settings, which require `just` 1.56.0 or newer. Match the syntax to the project's supported version.

```just
[unix]
set shell := ['sh', '-cu']

[windows]
set shell := ['powershell.exe', '-NoProfile', '-Command']

[private]
default:
    @just --list

# Print the operating system and version.
[group('Diagnostics')]
[unix]
system-info:
    @uname -sr

# Print the operating system and version.
[group('Diagnostics')]
[windows]
system-info:
    @Write-Output ([Environment]::OSVersion.VersionString)
```

## Verify the result

- Check `just --version`, run `just --list`, and inspect the default and group membership. Use `just --dry-run <recipe>` to inspect the selected commands and dependencies before running them.
- Run safe representative recipes on Windows, Linux, and a non-Linux Unix target such as macOS, using available hosts or existing CI. For parameterized recipes, include a path with spaces. Listing and dry runs check selection and expansion on the current host. Actual execution checks the shell, tools, and result.
- Report the platforms tested and any gaps. Use the official manual for version-specific syntax. [Just Programmer's Manual](https://just.systems/man/en/)
