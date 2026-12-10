import assert from 'node:assert/strict';
import test from 'node:test';
import { isStandaloneHtmlBundle } from './offlineDownload';

test('isStandaloneHtmlBundle rejects Vite dev index.html with /src/main.tsx script tag', () => {
  const devHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>I-LAB</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;
  assert.equal(isStandaloneHtmlBundle(devHtml), false);
});

test('isStandaloneHtmlBundle accepts singlefile production bundle even when inline JS contains /src/main.tsx string literals', () => {
  const prodHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="ilab-bundle" content="standalone-offline" />
    <script>window.__OFFLINE_ASSETS__={"drNomen":"data:image/png;base64,AAA"};</script>
    <script type="module" crossorigin>const s='<script type="module" src="/src/main.tsx">';console.log(s);</script>
    <style>body{margin:0}</style>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;
  assert.equal(isStandaloneHtmlBundle(prodHtml), true);
});
