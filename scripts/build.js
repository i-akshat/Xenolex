'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
const files = [
  'index.html',
  'style.css',
  'app.js',
  'manifest.json',
  'icon.svg',
  'sw.js',
  'lib',
  'icons'
];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const relative of files) {
  const source = path.join(root, relative);
  if (!fs.existsSync(source)) throw new Error(`Required deployment file is missing: ${relative}`);
  fs.cpSync(source, path.join(output, relative), { recursive: true });
}

console.log(`Prepared static Xenolex site in ${output}`);
