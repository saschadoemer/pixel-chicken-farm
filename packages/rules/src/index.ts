/**
 * The public interface of the rules module: three pure functions (design 6.2) and their types.
 * This file only delegates.
 */
import { advance as advanceFarm } from "./advance.ts";
import { apply as applyAction } from "./apply.ts";
import { createFarm as createNewFarm } from "./create-farm.ts";
import type { Action, FarmState, RuleContext, RuleResult } from "./types.ts";

export * from "./types.ts";

/** Creates the initial state of a new farm. */
export function createFarm(seed: number, context: RuleContext): FarmState {
  return createNewFarm(seed, context);
}

/** Catches up on what has happened since the last visit. */
export function advance(state: FarmState, context: RuleContext): RuleResult {
  return advanceFarm(state, context);
}

/** Performs an action of the player. */
export function apply(state: FarmState, action: Action, context: RuleContext): RuleResult {
  return applyAction(state, action, context);
}
