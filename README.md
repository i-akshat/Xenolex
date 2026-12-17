# Xenolex

Xenolex is a language translation experience built as a self-contained web app by Akshat Verma. Three.js, GSAP, ScrollTrigger, and Lenis are bundled locally, so the scene and motion do not depend on a CDN.

**Live app:** <https://xenolex.netlify.app/>

**GitHub Pages:** <https://i-akshat.github.io/Xenolex/>

## Run locally

Requires Node.js 18 or newer. From the project folder:

```sh
npm start
```

Then open <http://127.0.0.1:3000>. Translation providers need an internet connection. Without a key, Xenolex tries Google Translate, MyMemory, then Apertium where the language pair is supported. Failed chunks can switch providers independently, and complete results are cached for the current session. These are third-party services: text you submit may be sent to them. The app does not run a translation model locally.

## Install the app

Open Xenolex on its HTTPS deployment and use **Install** in the header. On iPhone or iPad, tap **Install**, then choose **Share → Add to Home Screen**. The app shell and visual libraries are cached for offline use after the first visit; translation still needs a connection.

On desktop browsers that support installation, the button opens the native install prompt. In browsers without that prompt, it explains where to find **Install app** in the browser menu. The installed app launches in its own window and uses the same device icons.

## Install the GitHub npm package

The release workflow publishes the app as [`@i-akshat/xenolex`](https://github.com/i-akshat/Xenolex/pkgs/npm/xenolex). GitHub Packages requires npm authentication, including for public packages. Add a GitHub classic personal access token with `read:packages` to your local npm config; do not commit the token:

```ini
@i-akshat:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=YOUR_GITHUB_TOKEN
```

Then install and run it:

```sh
npm install --global @i-akshat/xenolex
xenolex
```

Open <http://127.0.0.1:3000>. Set `PORT` to use another local port. You can also download the ZIP from the GitHub Releases page without npm setup.

For richer explanations, set `ANTHROPIC_API_KEY` in your shell before starting the server. The server keeps that key out of browser requests. Do not put a real key in source control. Translation requests go through the local server when it is configured; static hosting uses the Google, MyMemory, and Apertium fallbacks.

PowerShell:

```powershell
$env:ANTHROPIC_API_KEY = "your-key"
npm start
```

macOS/Linux:

```sh
ANTHROPIC_API_KEY="your-key" npm start
```

## Checks and release archive

```sh
npm test
npm run check
```

`npm run build` uses Node.js on Windows, macOS, Linux, Vercel, and Netlify. It prepares the deployable static site in `dist/`. The checked-in Vercel and Netlify settings both publish that directory. Static hosting uses the browser translation fallbacks; the optional Anthropic server key requires running the Node server with `npm start`.

On Windows, `npm run package:release` creates the versioned ZIP and SHA-256 checksum in `dist/`. The ZIP contains the app, server, source, tests, and bundled libraries. Push a `v*` tag matching `package.json` to run the GitHub Release workflow; it tests, builds the static site and ZIP, publishes the npm package to GitHub Packages, and attaches the archive and checksum to the release.

## Bundled libraries

- Three.js r158
- GSAP 3.12.5 and ScrollTrigger
- Lenis 1.1.13

See [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) for bundled library license notices.
