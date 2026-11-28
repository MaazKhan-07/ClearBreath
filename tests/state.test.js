import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { clearState, loadState, saveState, STORAGE_KEY } from '../public/js/state.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k)
  };
}

describe('Client state persistence and validation', () => {
  it('ignores corrupted localStorage JSON and resets safely', () => {
    const store = createMemoryStorage();
    store.setItem(STORAGE_KEY, '{broken json');
    const loaded = loadState(store);
    assert.equal(loaded.profile.city, 'delhi');
    assert.equal(loaded.version, 1);
  });

  it('resets safely on schema version mismatch', () => {
    const store = createMemoryStorage();
    store.setItem(STORAGE_KEY, JSON.stringify({ version: 99, profile: { city: 'mumbai' } }));
    const loaded = loadState(store);
    assert.equal(loaded.version, 1);
    assert.equal(loaded.profile.city, 'delhi');
  });

  it('saves valid state and clears all data on delete', () => {
    const store = createMemoryStorage();
    const state = loadState(store);
    state.profile.city = 'pune';
    assert.equal(saveState(state, store), true);
    assert.equal(loadState(store).profile.city, 'pune');

    const cleared = clearState(store);
    assert.equal(store.getItem(STORAGE_KEY), null);
    assert.equal(cleared.profile.city, 'delhi');
  });
});

