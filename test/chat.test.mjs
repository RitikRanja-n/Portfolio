import test from 'node:test';
import assert from 'node:assert/strict';
import { createChatHandler } from '../server/chat.mjs';

const url = 'https://portfolio.example/api/chat';
const origin = 'https://ritikranja-n.github.io';
const endpoint = (extra = {}) => createChatHandler({
  systemInstruction: 'Public profile fixture',
  getConfig: () => ({ apiKey: 'test-key' }),
  ...extra,
});
const post = (data, extraHeaders = {}) => new Request(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', ...extraHeaders },
  body: JSON.stringify(data),
});

test('sends only bounded conversation data and keeps authentication server-side', async () => {
  const handler = endpoint({ fetchReply: async (target, options) => {
    assert.ok(target.endsWith(':generateContent'));
    assert.ok(!target.includes('test-key'));
    assert.equal(options.headers['x-goog-api-key'], 'test-key');
    const body = JSON.parse(options.body);
    assert.deepEqual(body.systemInstruction.parts, [{ text: 'Public profile fixture' }]);
    assert.deepEqual(body.contents.map((item) => item.role), ['user', 'model', 'user']);
    return Response.json({ candidates: [{ content: { parts: [{ text: 'Ritik works at Wipro.' }] } }] });
  } });

  const response = await handler(post({ question: ' Current role? ', history: [{ question: 'Hello', answer: 'Hi' }] }, { Origin: origin }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  assert.deepEqual(await response.json(), { answer: 'Ritik works at Wipro.' });
});

test('rejects invalid and oversized content before calling the provider', async () => {
  const handler = endpoint({ fetchReply: () => assert.fail('unexpected provider call') });
  const cases = [
    { question: '  ', history: [] },
    { question: 'Hi', history: [{ question: 'Hi', answer: '  ' }] },
    { question: 'a'.repeat(501), history: [] },
    { question: 'Hi', history: Array.from({ length: 7 }, () => ({ question: 'Hi', answer: 'Hi' })) },
    { question: 'Hi', history: [], extra: 'x'.repeat(150_000) },
  ];
  for (const data of cases) assert.equal((await handler(post(data))).status, 400);
  assert.equal((await handler(new Request(url))).status, 405);
  assert.equal((await handler(post({ question: 'Hi', history: [] }, { Origin: 'https://different.example' }))).status, 403);
});

test('answers preflight and handles missing configuration or upstream failure', async () => {
  const handler = endpoint({ fetchReply: async () => Response.json({ error: 'private details' }, { status: 500 }) });
  const preflight = await handler(new Request(url, { method: 'OPTIONS', headers: { Origin: origin } }));
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin);
  const request = { question: 'Hi', history: [] };
  const failed = await handler(post(request));
  assert.equal(failed.status, 502);
  assert.deepEqual(await failed.json(), { error: 'Chat provider unavailable' });
  assert.equal((await endpoint({ getConfig: () => ({}) })(post(request))).status, 503);
});

test('bounds requests per client for the rate window', async () => {
  const handler = endpoint({ fetchReply: async () => new Response(null, { status: 503 }) });
  for (let i = 0; i < 12; i++) {
    assert.equal((await handler(post({ question: 'Hi', history: [] }))).status, 502);
  }
  const blocked = await handler(post({ question: 'Hi', history: [] }));
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get('Retry-After'), '60');
});

test('the deployed entry point loads directly in Node.js and handles an HTTP request', async () => {
  const { default: deployedChat } = await import('../api/chat.js');
  const result = await deployedChat.fetch(new Request(url));
  assert.equal(result.status, 405);
  assert.equal(result.headers.get('Allow'), 'POST, OPTIONS');
  assert.deepEqual(await result.json(), { error: 'Method not allowed' });
});
