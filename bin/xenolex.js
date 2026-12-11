#!/usr/bin/env node
'use strict';

const { createServer } = require('../server');
const port = Number(process.env.PORT || 3000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('PORT must be an integer between 1 and 65535.');
  process.exitCode = 1;
} else {
  const server = createServer();
  server.listen(port, '127.0.0.1', () => {
    console.log('Xenolex → http://127.0.0.1:' + port);
  });
}
