'use strict';

const http = require('node:http');
const client = require('prom-client');

const register = new client.Registry();
register.setDefaultLabels({ app: 'devops-final' });
client.collectDefaultMetrics({ register });

const requestCounter = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests handled by the application.',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

function createServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const route = ['/', '/health', '/metrics'].includes(url.pathname) ? url.pathname : 'not_found';

    if (req.method !== 'GET') {
      res.writeHead(405, { Allow: 'GET', 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      requestCounter.inc({ method: req.method, route, status_code: '405' });
      return;
    }

    if (url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('DevOps Final Project');
      requestCounter.inc({ method: req.method, route, status_code: '200' });
      return;
    }

    if (url.pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ status: 'ok' }));
      requestCounter.inc({ method: req.method, route, status_code: '200' });
      return;
    }

    if (url.pathname === '/metrics') {
      requestCounter.inc({ method: req.method, route, status_code: '200' });
      res.writeHead(200, { 'Content-Type': register.contentType });
      res.end(await register.metrics());
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    requestCounter.inc({ method: req.method, route, status_code: '404' });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  createServer().listen(port, '0.0.0.0', () => {
    console.log(`devops-final listening on 0.0.0.0:${port}`);
  });
}

module.exports = { createServer };
