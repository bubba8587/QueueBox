// The event-sourced model for a QueueBox board: public barrel re-exporting schema, state reducer,
// read-only queries, queue/suggestion planning, and event validation.
// Pure ES module, zero dependencies: runs in Node and the browser.

export {
  SCHEMA, HUMAN, SYSTEM, UNMAPPED, PALETTE, AGENT_STATUS, NEEDS_HUMAN,
  ITEM_KINDS, ITEM_STATUS, OUTCOMES, EVENT_TYPES, SUB_STATES, ACTIVITIES,
  validId, worktreeAgentId, safeId, hash, codename, eventId,
} from './schema.js';

export { createState, reduce, apply } from './state.js';

export {
  blockMeta, agentName, isStale, needsHuman, blockedItems, presence,
  isIdleFree, readsSoon, activityOf, presenceSince, openQuestions, heat,
  itemCounts, recentToucher, footprints, alerts, mergeQueue, queuedIntent,
  queueEntries, nextFor, queue, findBlock, distance, ago, clock, describeEvent,
} from './queries.js';

export {
  WAIT_MARGIN, contextFor, contextWhy, queuePlan,
  suggestionPlan, autoApplyEvents, undoApplyEvents, autoApplied,
} from './planning.js';

export { makeEvent, checkEvent } from './validate.js';
