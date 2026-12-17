'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../server');

async function listeningServer(t, options) {
  const server = createServer(options);
  await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', (error) => error ? reject(error) : resolve()));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return 'http://127.0.0.1:' + server.address().port;
}

test('serves the app and bundled dependencies without a translation key', async (t) => {
  const base = await listeningServer(t, { key: '' });
  const page = await fetch(base + '/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.match(await page.text(), /Xenolex — every language, decoded/);
  const lib = await fetch(base + '/lib/three.min.js');
  assert.equal(lib.status, 200);
  assert.match(lib.headers.get('content-type'), /javascript/);
});

test('refuses path traversal and unsupported methods', async (t) => {
  const base = await listeningServer(t);
  const traversal = await fetch(base + '/..%2f..%2fWindows%2fwin.ini');
  assert.equal(traversal.status, 403);
  const method = await fetch(base + '/', { method: 'PUT' });
  assert.equal(method.status, 405);
});

test('returns an understandable configuration error when server translation is disabled', async (t) => {
  const base = await listeningServer(t, { key: '' });
  const response = await fetch(base + '/api/translate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'hola' }) });
  assert.equal(response.status, 501);
  assert.match((await response.json()).error, /not configured/i);
});

test('validates server translation input before contacting the provider', async (t) => {
  const base = await listeningServer(t, { key: 'test-key', fetchImpl: () => { throw Error('should not fetch'); } });
  const empty = await fetch(base + '/api/translate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: '  ' }) });
  assert.equal(empty.status, 400);
  const malformed = await fetch(base + '/api/translate', { method: 'POST', body: '{' });
  assert.equal(malformed.status, 400);
  const large = await fetch(base + '/api/translate', { method: 'POST', body: JSON.stringify({ text: 'x'.repeat(20_000) }) });
  assert.equal(large.status, 413);
});

test('keeps the provider key on the server and parses a valid translation response', async (t) => {
  let providerRequest;
  const base = await listeningServer(t, {
    key: 'server-secret',
    fetchImpl: async (url, options) => {
      providerRequest = { url, options };
      return { ok: true, json: async () => ({ content: [{ type: 'text', text: '{"language":"Spanish","translation":"hello","pronunciation":"","explanation":"A greeting."}' }] }) };
    }
  });
  const response = await fetch(base + '/api/translate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'hola', from: 'es' }) });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).translation, 'hello');
  assert.equal(providerRequest.options.headers['x-api-key'], 'server-secret');
  assert.doesNotMatch(JSON.stringify(providerRequest.options.body), /server-secret/);
});

test('rejects provider responses truncated at the output token limit', async (t) => {
  const base = await listeningServer(t, { key: 'test-key', fetchImpl: async (_url, options) => {
    assert.equal(JSON.parse(options.body).max_tokens, 8192);
    return { ok: true, json: async () => ({ stop_reason: 'max_tokens', content: [{ type: 'text', text: '{"language":"Spanish","translation":"hello' }] }) };
  } });
  const response = await fetch(base + '/api/translate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'hola' }) });
  assert.equal(response.status, 502);
  assert.match((await response.json()).error, /stopped before completing/i);
});

test('turns provider failures into bounded JSON errors', async (t) => {
  const base = await listeningServer(t, { key: 'test-key', fetchImpl: async () => ({ ok: false, json: async () => ({ error: { message: 'provider unavailable' } }) }) });
  const response = await fetch(base + '/api/translate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'hola' }) });
  assert.equal(response.status, 502);
  assert.match((await response.json()).error, /provider unavailable/);
});
