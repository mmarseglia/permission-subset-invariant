// Function-based permissions — the "subset by construction" approach.
//
// Core idea: a permission is just a function (env) => boolean.
// It *is* the set of environments (requests) it answers "yes" to.
// We never store a list of allowed things; the representation is invisible.

export const allowAll = () => true;
export const denyAll = () => false;

// derive(parent, constraint): the ONLY way to make a narrower permission.
//
// Because the result runs parent(env) && constraint(env), it can never
// say "yes" where the parent says "no". The subset invariant is structural:
// there is no way to write this function that grants more than the parent.
export function derive(parent, constraint) {
  return (env) => parent(env) && constraint(env);
}

// Constraint builders — all just functions, so the representation stays invisible.
export const owner = (u) => (env) => env.user === u;
export const action = (a) => (env) => env.action === a;
export const resource = (r) => (env) => env.resource === r;

// A wildcard constraint: match resources by prefix, e.g. resourcePrefix("doc:").
// Note this costs the derive() machinery ZERO extra code — see demo.js.
export const resourcePrefix = (prefix) => (env) => env.resource.startsWith(prefix);

// Checking a permission is just calling the function.
export const allows = (permission, env) => permission(env);
