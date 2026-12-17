// Xenolex local server. The optional Anthropic key remains server-side.
// Run with: npm start (Node.js 18+)
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};
const MAX_BODY = 16_384;
const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff' };

function sendJson(response, status, value) {
  response.writeHead(status, JSON_HEADERS);
  response.end(JSON.stringify(value));
}

async function readJson(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > MAX_BODY) {
      const error = new Error('Request body is too large.');
      error.status = 413;
      throw error;
    }
  }
  try { return JSON.parse(body); }
  catch {
    const error = new Error('Send a valid JSON request body.');
    error.status = 400;
    throw error;
  }
}

function createServer({ key = process.env.ANTHROPIC_API_KEY, fetchImpl = globalThis.fetch, root = __dirname } = {}) {
  return http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost');
      if (url.pathname === '/api/translate') {
        if (request.method !== 'POST') return sendJson(response, 405, { error: 'Use POST for translations.' });
        if (!key) return sendJson(response, 501, { error: 'Server translation is not configured.' });
        const body = await readJson(request);
        if (typeof body.text !== 'string' || !body.text.trim()) return sendJson(response, 400, { error: 'Text is required.' });
        if (body.text.length > 4000) return sendJson(response, 413, { error: 'Text is too long for one server translation. Please use a shorter passage.' });
        if (typeof fetchImpl !== 'function') return sendJson(response, 503, { error: 'Server translation is unavailable.' });

        const prompt = 'Detect the language' + (typeof body.from === 'string' && body.from ? ' (hint: ' + body.from.slice(0, 40) + ')' : '') + ' and translate into English. Reply ONLY with JSON: {"language":"","translation":"","pronunciation":"romanized reading if non-Latin script else empty","explanation":"2-3 sentences on meaning, tone, idioms, cultural context"}\n\nText:\n' + body.text.slice(0, 4000);
        const upstream = await fetchImpl('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
          body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 8192, messages: [{ role: 'user', content: prompt }] })
        });
        const payload = await upstream.json();
        if (!upstream.ok) return sendJson(response, 502, { error: payload.error?.message || 'The translation provider returned an error.' });
        if (payload.stop_reason === 'max_tokens') return sendJson(response, 502, { error: 'The translation provider stopped before completing the full translation.' });
        const text = payload.content?.find((item) => item.type === 'text')?.text || '';
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) return sendJson(response, 502, { error: 'The translation provider returned an unreadable response.' });
        try {
          const result = JSON.parse(match[0]);
          if (typeof result.translation !== 'string' || !result.translation.trim() || typeof result.language !== 'string' || !result.language.trim()) return sendJson(response, 502, { error: 'The translation provider returned incomplete translation data.' });
          return sendJson(response, 200, result);
        }
        catch { return sendJson(response, 502, { error: 'The translation provider returned invalid translation data.' }); }
      }

      if (request.method !== 'GET' && request.method !== 'HEAD') {
        response.writeHead(405, { allow: 'GET, HEAD', 'x-content-type-options': 'nosniff' });
        return response.end();
      }
      let pathname;
      try { pathname = decodeURIComponent(url.pathname); }
      catch { response.writeHead(400); return response.end('Bad request'); }
      const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      const file = path.resolve(root, relative);
      const fromRoot = path.relative(root, file);
      if (fromRoot.startsWith('..') || path.isAbsolute(fromRoot)) {
        response.writeHead(403, { 'x-content-type-options': 'nosniff' });
        return response.end('Forbidden');
      }
      fs.readFile(file, (error, data) => {
        if (error) {
          response.writeHead(error.code === 'ENOENT' ? 404 : 500, { 'x-content-type-options': 'nosniff' });
          return response.end(error.code === 'ENOENT' ? 'Not found' : 'Unable to read file');
        }
        response.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'x-content-type-options': 'nosniff' });
        response.end(request.method === 'HEAD' ? undefined : data);
      });
    } catch (error) {
      if (response.headersSent) return response.destroy();
      sendJson(response, error.status || 502, { error: error.status ? error.message : 'Translation request failed. Please try again.' });
    }
  });
}

if (require.main === module) {
  const server = createServer();
  const port = Number(process.env.PORT || 3000);
  server.listen(port, '127.0.0.1', () => console.log('Xenolex → http://127.0.0.1:' + port));
}

module.exports = { createServer };
