'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('../src/server');

test('serves the required routes and Prometheus metrics', async (t) => {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;

  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  assert.equal(await home.text(), 'DevOps Final Project');

  const health = await fetch(`${base}/health`);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const metrics = await fetch(`${base}/metrics`);
  assert.match(metrics.headers.get('content-type'), /text\/plain/);
  const body = await metrics.text();
  assert.match(body, /http_requests_total/);
  assert.match(body, /nodejs_/);
});
