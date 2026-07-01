// List-based permissions — the tempting, fragile alternative.
//
// Here a permission is an explicit allow-list of "action:resource" strings.
// The subset invariant is NOT structural: it only holds if you remember to
// guard at derivation time, and if that guard is correct for every
// representation (plain lists, wildcards, negated sets...).

// Turn an environment into its list key.
export const key = (env) => `${env.action}:${env.resource}`;

// Correct-but-fragile: you must GUARD, or escalation slips through.
export function deriveByList(parentList, childList) {
  for (const item of childList) {
    if (!parentList.includes(item)) {
      throw new Error(`escalation blocked: "${item}" is not in the parent`);
    }
  }
  return childList;
}

// Forget the guard and this is what "broken" looks like — it trusts the
// child completely, so the child can grant itself anything.
export function deriveByListNoGuard(parentList, childList) {
  return childList;
}

export const allowsList = (list, env) => list.includes(key(env));
