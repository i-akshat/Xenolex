'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('the landing page loads its runtime libraries from the local bundle', () => {
  const html = read('index.html');
  for (const file of ['lib/three.min.js', 'lib/gsap.min.js', 'lib/ScrollTrigger.min.js', 'lib/lenis.min.js', 'app.js']) {
    assert.ok(fs.existsSync(path.join(root, file)), file + ' exists');
    assert.ok(html.includes('src="' + file + '"'), file + ' is loaded locally');
  }
  assert.match(html, /<link rel="manifest" href="manifest\.json">/);
});

test('the offline shell lists local files and has no remote cache entries', () => {
  const worker = read('sw.js');
  assert.match(worker, /const CACHE='xenolex-v\d+'/);
  assert.match(worker, /caches\.open\(CACHE\)/);
  assert.match(worker, /key!==CACHE/);
  assert.match(worker, /\['\.\/','index\.html','style\.css','app\.js','manifest\.json','icon\.svg'/);
  assert.doesNotMatch(worker, /https?:\/\//);
});

test('story headings keep their full text width and scroll skew reuses one tween', () => {
  const css = read('style.css');
  const app = read('app.js');
  assert.match(css, /\.chap h2\{[^}]*width:max-content;max-width:100%/);
  assert.match(css, /\.chap\{width:min\(900px,86vw\)/);
  assert.match(app, /gsap\.quickTo\(scrollWarp,'skew'/);
  assert.doesNotMatch(app, /gsap\.to\('\.hcard,\.marq'/);
});

test('README accurately documents third-party translation requests and key storage', () => {
  const readme = read('README.md');
  assert.match(readme, /text you submit may be sent to them/i);
  assert.match(readme, /browser stores it in local storage/i);
  assert.match(readme, /does not run a translation model locally/i);
});
