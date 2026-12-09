import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { build as viteBuild, defineConfig, Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import {
  createPreviewStore,
  executeAppsScriptAction,
} from './src/lab/appsScriptEngine';

function getDrNomenDataUri(): string | null {
  try {
    const imgPath = path.resolve(__dirname, 'public/assets/aistudio/image_0dcc7996.png');
    if (!fs.existsSync(imgPath)) return null;
    const buf = fs.readFileSync(imgPath);
    return `data:image/png;base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

function getAppsScriptCodeText(): string {
  try {
    const gsPath = path.resolve(__dirname, 'apps-script/Code.gs');
    if (!fs.existsSync(gsPath)) return '';
    return fs.readFileSync(gsPath, 'utf-8');
  } catch {
    return '';
  }
}

function getLatestMtimeMs(dir: string): number {
  if (!fs.existsSync(dir)) return 0;
  let max = fs.statSync(dir).mtimeMs;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      max = Math.max(max, getLatestMtimeMs(full));
    } else {
      max = Math.max(max, fs.statSync(full).mtimeMs);
    }
  }
  return max;
}

function offlineHtmlPlugin(): Plugin {
  let pendingBuild: Promise<string> | null = null;
  const previewStore = createPreviewStore();

  const ensureSingleFileBuild = async (): Promise<string> => {
    const distHtml = path.resolve(__dirname, 'dist/index.html');
    const srcMtime = Math.max(
      getLatestMtimeMs(path.resolve(__dirname, 'src')),
      fs.existsSync(path.resolve(__dirname, 'index.html'))
        ? fs.statSync(path.resolve(__dirname, 'index.html')).mtimeMs
        : 0,
    );
    const distMtime = fs.existsSync(distHtml) ? fs.statSync(distHtml).mtimeMs : 0;

    if (fs.existsSync(distHtml) && distMtime >= srcMtime) {
      const html = fs.readFileSync(distHtml, 'utf-8');
      if (!html.includes('<script type="module" crossorigin src="/')) {
        return html;
      }
    }

    if (!pendingBuild) {
      pendingBuild = (async () => {
        try {
          await viteBuild({
            configFile: path.resolve(__dirname, 'vite.config.ts'),
            mode: 'production',
            logLevel: 'silent',
          });
          return fs.readFileSync(distHtml, 'utf-8');
        } finally {
          pendingBuild = null;
        }
      })();
    }
    return pendingBuild;
  };

  return {
    name: 'offline-html-singlefile',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (ctx.server) return html;
        const drNomenUri = getDrNomenDataUri();
        const codeGs = getAppsScriptCodeText();
        const assetsPayload = JSON.stringify({
          ...(drNomenUri ? { drNomen: drNomenUri } : {}),
          ...(codeGs ? { codeGs } : {}),
        });
        return html.replace(
          '</head>',
          `  <script>window.__OFFLINE_ASSETS__=${assetsPayload};</script>\n  </head>`,
        );
      },
    },
    configureServer(server) {
      server.middlewares.use('/api/apps-script-preview', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed.' }));
          return;
        }

        const chunks: Buffer[] = [];
        let totalLen = 0;
        req.on('data', (chunk: Buffer) => {
          totalLen += chunk.length;
          if (totalLen <= 200_000) {
            chunks.push(chunk);
          }
        });
        req.on('end', () => {
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          if (totalLen > 200_000) {
            res.statusCode = 413;
            res.end(JSON.stringify({ ok: false, error: 'Payload too large.' }));
            return;
          }
          try {
            const raw = Buffer.concat(chunks).toString('utf-8');
            const parsed = JSON.parse(raw) as Record<string, unknown>;
            const result = executeAppsScriptAction(previewStore, parsed);
            res.statusCode = 200;
            res.end(JSON.stringify(result));
          } catch {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: 'Invalid JSON payload.' }));
          }
        });
      });

      server.middlewares.use('/api/apps-script-code', (_req, res) => {
        const codeGs = getAppsScriptCodeText();
        res.statusCode = codeGs ? 200 : 404;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(codeGs || 'Code.gs not found.');
      });

      server.middlewares.use('/api/offline-html', async (_req, res) => {
        try {
          const html = await ensureSingleFileBuild();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader(
            'Content-Disposition',
            'attachment; filename="I-LAB-Chemistry-Laboratory-Offline.html"',
          );
          res.setHeader('Cache-Control', 'no-store');
          res.end(html);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Failed to package offline HTML.',
            }),
          );
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      offlineHtmlPlugin(),
      viteSingleFile({
        removeViteModuleLoader: false,
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      assetsInlineLimit: 100_000_000,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
