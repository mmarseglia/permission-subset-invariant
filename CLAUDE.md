# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A tiny, dependency-free JavaScript walkthrough of one idea: **permission derivation is subset invariant** — a permission derived from a parent must only ever allow a subset of what the parent allows. The repo contrasts two ways of modeling permissions and demonstrates why one makes the invariant structural (impossible to violate) while the other only holds if a runtime guard is remembered.

## Commands

```bash
node demo.js   # or: npm start
```

There is no build step, no test suite, and no linter configured — this is plain ESM Node.js (`"type": "module"` in package.json) with zero dependencies. The only way to "verify" behavior is running `demo.js` and reading the ALLOW/DENY output.

## Architecture

Two parallel, independent models of "permission," each in its own file, meant to be read side by side:

- **`src/permissions.js` — function-based ("subset by construction").** A permission is a function `(env) => boolean`; it *is* the set of requests it accepts. The only way to narrow a permission is `derive(parent, constraint)`, which returns `(env) => parent(env) && constraint(env)`. Because of the `&&`, a derived permission can never say yes where the parent says no — there is no way to write this function that grants more than its parent. Wildcards (e.g. `resourcePrefix`) are just more constraint functions and require zero extra machinery in `derive`.

- **`src/permissions-list.js` — list-based (the fragile alternative).** A permission is an explicit allow-list of `"action:resource"` strings. `deriveByList` only stays safe because it manually checks every child item is in the parent list before returning; `deriveByListNoGuard` shows what happens when that check is skipped — the child list can grant anything, since an over-broad list is a perfectly valid value with nothing structural preventing it.

- **`demo.js`** ties both together and prints ALLOW/DENY lines for three scenarios: (1) a derived permission that cannot exceed its parent, (2) a wildcard costing the function model no extra code, (3) the list model leaking a privilege escalation once its guard is removed.

When modifying either model, preserve this contrast: the point of the repo is the comparison, not either file in isolation. If extending the function model (e.g. adding a negated permission like "everything except deletes"), it should remain a one-line constraint with `derive` unchanged — that ease (versus the difficulty of expressing the same thing as a list-subset check) is the thing being demonstrated.
