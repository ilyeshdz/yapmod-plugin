import assert from 'node:assert/strict';
import test from 'node:test';
import { readReplies } from '../plugins/saved-replies/model.ts';
import { saveReplies } from '../plugins/saved-replies/storage.ts';

const reply = { id: 'welcome', title: 'Welcome', text: 'Hello!\nWelcome aboard.' };

test('invalid stored records are dropped without losing valid replies', () => {
  assert.deepEqual(readReplies(null), []);
  assert.deepEqual(readReplies({ version: 2, replies: [reply] }), []);
  assert.deepEqual(
    readReplies({
      version: 1,
      replies: [
        null,
        reply,
        { ...reply },
        { id: 'bad', title: ' ', text: 'Hi' },
        { id: 'bad2', title: 'Hi', text: 42 },
      ],
    }),
    [reply],
  );
});

test('successful writes round-trip through per-plugin storage', () => {
  let raw = '{}';
  const state = {};
  const storage = new Proxy(state, {
    set(target, key, value) {
      target[key] = value;
      raw = JSON.stringify({ test: target });
      return true;
    },
  });
  saveReplies({ id: 'test', storage }, [reply], { getItem: () => raw });
  assert.deepEqual(readReplies(JSON.parse(raw).test.savedReplies), [reply]);
});

test('silently failed writes restore the previous state and report failure', () => {
  const previous = { version: 1, replies: [reply] };
  const api = { id: 'test', storage: { savedReplies: previous } };
  assert.throws(() =>
    saveReplies(api, [], { getItem: () => JSON.stringify({ test: { savedReplies: previous } }) }),
  );
  assert.equal(api.storage.savedReplies, previous);
  const empty = { id: 'test', storage: {} };
  assert.throws(() => saveReplies(empty, [reply], { getItem: () => null }));
  assert.equal('savedReplies' in empty.storage, false);
});

test('unavailable browser storage does not acknowledge a save', () => {
  const api = { id: 'test', storage: {} };
  assert.throws(
    () =>
      saveReplies(api, [reply], {
        getItem() {
          throw new Error('blocked');
        },
      }),
    /blocked/,
  );
  assert.equal('savedReplies' in api.storage, false);
});
