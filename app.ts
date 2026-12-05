import type { Answer, Sources } from './app.contract.d.ts';

export const appId = 'io.teamflag.sourdough';
export const grants = '';

// All data lives in the view's persisted state (baker's percentages), so there
// are no sources to answer. The runner never calls `answer`.
const sources: Sources = {};
export const answer: Answer = (_source, _args, _store, _storage, _native) =>
  sources[_source](_args, _store, _storage, _native);
