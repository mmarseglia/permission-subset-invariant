// Run me with:  node demo.js   (or: npm start)
//
// Watch three things:
//   1. A derived permission can never exceed its parent (subset invariant).
//   2. Wildcards cost the derive() machinery zero extra code.
//   3. The list approach only stays safe if you remember the guard.

import {
  allowAll, derive, action, resourcePrefix, allows,
} from "./src/permissions.js";
import {
  deriveByList, deriveByListNoGuard, allowsList,
} from "./src/permissions-list.js";

const line = (label, val) => console.log(`  ${val ? "ALLOW " : "DENY  "}| ${label}`);

console.log("\n=== 1. Function-based permissions (subset BY CONSTRUCTION) ===\n");

// "Alice can do anything to doc:42"
const aliceOnDoc42 = derive(allowAll, (e) => e.user === "alice" && e.resource === "doc:42");

// Hand a teammate a read-only slice of that permission.
const teammateView = derive(aliceOnDoc42, action("read"));

console.log("teammateView = read-only slice of Alice's access to doc:42");
line("read   doc:42", allows(teammateView, { user: "alice", action: "read",   resource: "doc:42" }));
line("delete doc:42   (narrowed away by the read-only slice)", allows(teammateView, { user: "alice", action: "delete", resource: "doc:42" }));
line("read   doc:99   (parent never reached doc:99 — free subset guarantee)", allows(teammateView, { user: "alice", action: "read", resource: "doc:99" }));

console.log("\n=== 2. Wildcards cost ZERO extra code ===\n");

// A broader parent: Alice may READ any doc:* resource.
const aliceReadsAnyDoc = derive(
  allowAll,
  (e) => e.user === "alice" && e.action === "read" && resourcePrefix("doc:")(e)
);

console.log("aliceReadsAnyDoc = read any resource whose id starts with 'doc:'");
line("read doc:1",   allows(aliceReadsAnyDoc, { user: "alice", action: "read", resource: "doc:1" }));
line("read doc:2",   allows(aliceReadsAnyDoc, { user: "alice", action: "read", resource: "doc:2" }));
line("read note:5   (not a doc)", allows(aliceReadsAnyDoc, { user: "alice", action: "read", resource: "note:5" }));

console.log("\n=== 3. List-based permissions (subset ONLY IF you guard) ===\n");

const parentList = ["read:doc:42", "delete:doc:42"];

console.log("Trying to derive a child that sneaks in 'delete:doc:99'...");
try {
  const sneaky = deriveByList(parentList, ["read:doc:42", "delete:doc:99"]);
  console.log("  derived:", sneaky);
} catch (e) {
  console.log("  guard caught it ->", e.message);
}

console.log("\n...but forget the guard, and the escalation just works:");
const broken = deriveByListNoGuard(parentList, ["read:doc:42", "delete:doc:99"]);
line("delete doc:99 via broken derive  (this should NOT be allowed!)",
  allowsList(broken, { action: "delete", resource: "doc:99" }));

console.log("\nTakeaway: with &&, the over-broad permission can't even be built.");
console.log("With lists, it's a real value that a forgotten guard lets through.\n");
