import { test } from 'node:test';
import assert from 'node:assert/strict';
import hello from '../api/hello.js';
import view from '../api/view.js';
import { store } from '../worker/vercel.js';

const origin = 'https://example.org';
const post = (path, body, headers = {}) => new Request(origin + path, {
  method: 'POST', headers: { origin, 'x-vercel-ip-country': 'US', ...headers }, body
});

test('only valid same-origin names are stored', async t => {
  const save = t.mock.method(store, 'hello', async () => {});
  const send = async (...args) => (await hello.fetch(post('/api/hello', ...args))).status;
  assert.equal(await send('Test', { origin: 'https://other.example' }), 403);
  assert.equal(await send('Test', { 'content-type': 'application/json' }), 415);
  for (const value of ['  ', 'a'.repeat(81), 'a\nb', 'a'.repeat(321)]) assert.equal(await send(value), 400);
  assert.equal(await send('  Test  '), 204);
  assert.equal(save.mock.callCount(), 1);
  assert.deepEqual(save.mock.calls[0].arguments.slice(1), ['US', 'Test']);
});

test('page counts respect privacy headers', async t => {
  const save = t.mock.method(store, 'view', async () => {});
  for (const headers of [{ DNT: '1' }, { 'Sec-GPC': '1' }, {}]) {
    assert.equal((await view.fetch(post('/api/view', undefined, headers))).status, 204);
  }
  assert.equal(save.mock.callCount(), 1);
  assert.equal(save.mock.calls[0].arguments[1], 'US');
});
