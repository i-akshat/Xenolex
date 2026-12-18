'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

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

test('Xenolex has install metadata, full-size icons, and browser install guidance', () => {
  const manifest = JSON.parse(read('manifest.json'));
  const html = read('index.html');
  const app = read('app.js');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.ok(manifest.icons.some(icon => icon.sizes === '192x192'));
  assert.ok(manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose.includes('maskable')));
  for (const size of [180, 192, 512]) {
    const file=path.join(root, 'icons', `icon-${size}.png`), data=fs.readFileSync(file);
    assert.equal(data.readUInt32BE(16),size);assert.equal(data.readUInt32BE(20),size);
  }
  assert.match(html, /rel="apple-touch-icon" href="icons\/icon-180\.png"/);
  assert.match(html, /id="install"/);
  assert.match(html, /id="install-guide"/);
  assert.match(app, /beforeinstallprompt/);
  assert.match(app, /Add to Home Screen/);
});

test('Xenolex credits Akshat Verma in the primary header and author metadata', () => {
  const html=read('index.html'), css=read('style.css'), readme=read('README.md');
  assert.match(html, /<nav aria-label="Main navigation">[\s\S]*?class="maker-credit" aria-label="Created by Akshat Verma"[\s\S]*?<strong>AKSHAT VERMA<\/strong>/);
  assert.match(html, /<meta name="author" content="Akshat Verma">/);
  assert.match(css, /\.maker-credit\{display:grid/);
  assert.match(css, /@media\(max-width:700px\)\{nav\{padding:14px 5vw;grid-template-columns:minmax\(0,1fr\) auto/);
  assert.match(readme, /self-contained web app by Akshat Verma/);
});

test('the translator has no browser Claude key control or direct-key flow', () => {
  const html=read('index.html'), app=read('app.js');
  assert.doesNotMatch(html, /Claude API key|id="key"/i);
  assert.doesNotMatch(app, /viaClaude|ln_key|anthropic-dangerous-direct-browser-access/);
  assert.match(app, /if\(location\.protocol\.startsWith\('http'\)\)/);
});

test('README and About link to the GitHub Pages live app', () => {
  const html = read('index.html'), readme = read('README.md');
  assert.match(readme, /Live app:\*\* <https:\/\/i-akshat\.github\.io\/Xenolex\/>/);
  assert.match(html, /<footer id="about">[\s\S]*?href="https:\/\/i-akshat\.github\.io\/Xenolex\/"/);
  assert.doesNotMatch(readme + html, /xenolex\.netlify\.app/i);
});

test('story headings keep their full text width and scroll skew reuses one tween', () => {
  const css = read('style.css');
  const app = read('app.js');
  assert.match(css, /\.chap h2\{[^}]*width:max-content;max-width:100%/);
  assert.match(css, /\.chap\{width:min\(900px,86vw\)/);
  assert.match(app, /gsap\.quickTo\(scrollWarp,'skew'/);
  assert.doesNotMatch(app, /gsap\.to\('\.hcard,\.marq'/);
});

test('the Between Worlds passage and meaning constellation are additive scroll scenes', () => {
  const html = read('index.html'), app = read('app.js'), css = read('style.css');
  assert.match(html, /class="gateway" id="gateway"/);
  assert.match(html, /class="scene-readout"/);
  assert.match(app, /const portalFx=\{level:0,travel:0\}/);
  assert.match(app, /new THREE\.TubeGeometry\(curve/);
  assert.match(app, /new THREE\.ShaderMaterial\([\s\S]*?uGate/);
  assert.match(app, /const semanticFx=\{level:0,spin:0\}/);
  assert.match(app, /trigger:'#gateway'/);
  assert.match(app, /trigger:'\.hgal'/);
  assert.match(app, /const scrollWarp=\{skew:0\};let nh=false;[\s\S]*?lenis\.on\('scroll'/);
  assert.doesNotMatch(app, /let nh=false;function navHide/);
  assert.match(css, /\.gateway\{min-height:100vh;min-height:100svh/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{\.gateway-cue-orb::after\{animation:none\}\}/);
});

test('translator feedback adds an accessible signal state and linked 3D response scene', () => {
  const html=read('index.html'), app=read('app.js'), css=read('style.css');
  assert.match(html, /class="translator-signal" id="signal" data-state="ready" aria-live="polite"/);
  assert.match(app, /const signalFx=\{level:0,charge:0,spin:0\}/);
  assert.match(app, /new THREE\.OctahedronGeometry\(\.72,1\)/);
  assert.match(app, /signalState\('working','READING THE SIGNAL'\)/);
  assert.match(app, /signalState\('complete','MEANING FOUND'\)/);
  assert.match(app, /signalState\('error','SIGNAL INTERRUPTED'\)/);
  assert.match(css, /\.translator-signal\[data-state="working"\]/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{\.translator-signal i\{animation:none\}\}/);
});

test('the deployment build is Node-based and emits the complete static app', () => {
  const packageJson = JSON.parse(read('package.json'));
  const vercel = JSON.parse(read('vercel.json'));
  assert.equal(packageJson.scripts.build, 'node scripts/build.js');
  assert.equal(vercel.buildCommand, 'npm run build');
  assert.equal(vercel.outputDirectory, 'dist');
  assert.match(read('netlify.toml'), /publish = "dist"/);
  execFileSync(process.execPath, ['scripts/build.js'], { cwd: root, stdio: 'pipe' });
  for (const file of ['index.html', 'style.css', 'app.js', 'manifest.json', 'icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'sw.js', 'lib/three.min.js', 'lib/gsap.min.js', 'lib/ScrollTrigger.min.js', 'lib/lenis.min.js']) {
    assert.ok(fs.existsSync(path.join(root, 'dist', file)), `dist/${file} is ready to deploy`);
  }
});

test('README accurately documents third-party translation requests and key storage', () => {
  const readme = read('README.md');
  assert.match(readme, /text you submit may be sent to them/i);
  assert.match(readme, /does not run a translation model locally/i);
  assert.match(readme, /keeps that key out of browser requests/i);
});
