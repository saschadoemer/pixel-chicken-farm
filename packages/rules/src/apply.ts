import type { Action, FarmState, RuleContext, RuleResult } from "./types.ts";

/** Performs an action of the player, after catching up as advance does (design 6.2). Implemented in S7. */
export function apply(_state: FarmState, _action: Action, _context: RuleContext): RuleResult {
  throw new Error("not implemented");
}
