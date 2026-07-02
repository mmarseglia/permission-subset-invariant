# Permission Subset Invariant

A tiny JavaScript walkthrough of one idea from a correctly designed permission system:

> **Permission derivation is subset invariant.** The set of situations a *derived* permission allows must always be a subset of the situations the *granting* permission allows.

In plain terms: think of a permission as a keycard, and the doors it opens as the situations it allows. When you make a guest pass *from* your keycard, that pass can only ever open doors your own card already opens — fewer, never more, and never a different door you don't have. The interesting part is making that guarantee *impossible to break*, rather than merely checking for violations after the fact.

## The two approaches, side by side

**1. Function-based (`src/permissions.js`) — subset by construction.**
A permission is just a function `(request) => true | false`. It *is* the set of requests it says yes to. Deriving a narrower permission does exactly one thing:

```js
function derive(parent, constraint) {
  return (env) => parent(env) && constraint(env);
}
```

That `&&` is the whole invariant. The derived function calls the parent first, so if the parent says no, the result says no — always. There is no way to write `derive` in this shape that grants more than the parent. The bad state (a permission broader than its source) simply cannot be constructed.

**2. List-based (`src/permissions-list.js`) — subset only if you guard.**
Here a permission is an explicit allow-list of `"action:resource"` strings. An over-broad child list is a perfectly real value; the only thing stopping escalation is a runtime guard you must remember to call, and that guard must stay correct for every representation (plain lists today, wildcards and negated sets tomorrow). Forget it once, and privilege gets created out of nothing.

## Why the function version wins

- **The dangerous state is unrepresentable.** With `&&`, you can't build a permission that exceeds its parent, so there's no runtime check that could be skipped or get the comparison wrong.
- **Representation doesn't matter.** A wildcard like "any `doc:*`" is just another function. `derive` handles it with zero extra code, because it never computes a subset relationship — it just runs both functions. (Computing "is this set a subset of that set?" across arbitrary representations is exactly the hard, bug-prone problem the function approach avoids.)
- **You verify once.** The correctness burden shrinks from "every guard, on every code path, forever" down to "this one `derive` returns a subset."

## Run it

```bash
cd permission-subset-invariant
node demo.js      # or: npm start
```

You'll see three sections: a derived permission that can't exceed its parent, a wildcard that costs the machinery nothing, and the list approach leaking an escalation once its guard is removed.

## Files

| File | What it holds |
|------|---------------|
| `src/permissions.js` | The function-based model: `derive`, constraint builders, wildcard. |
| `src/permissions-list.js` | The fragile list-based model, with and without the guard. |
| `demo.js` | Runnable scenarios that print ALLOW/DENY for each case. |

## An experiment to try next

Add a *negated* permission — "everything **except** deletes" — to both models. In the function model it's a one-line constraint, `(env) => env.action !== "delete"`, and `derive` keeps working untouched. In the list model, ask yourself how `deriveByList` would even check that a child list is a subset of "everything except deletes." That difficulty is the point: the function approach never has to answer the question.

## References

- [ACM Queue: https://queue.acm.org/detail.cfm?id=3819084](https://queue.acm.org/detail.cfm?id=3819084)
