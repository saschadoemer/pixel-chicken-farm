import type { FarmState, RuleContext, RuleResult } from "./types.ts";

/** Catches up on what has happened since the last visit (design 6.2). Implemented in S6. */
export function advance(_state: FarmState, _context: RuleContext): RuleResult {
  throw new Error("not implemented");
}
