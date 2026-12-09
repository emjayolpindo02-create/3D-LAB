export interface OfflineDownloadResult {
  ok: boolean;
  filename: string;
  message: string;
}

export const OFFLINE_FILENAME = 'I-LAB-Chemistry-Laboratory-Offline.html';

function triggerBlobDownload(content: string, mimeType: string, filename: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Downloads a self-contained single-file HTML build of I-LAB that runs offline.
 */
export async function downloadOfflineHtml(): Promise<OfflineDownloadResult> {
  if (typeof window === 'undefined') {
    return { ok: false, filename: OFFLINE_FILENAME, message: 'Browser environment unavailable.' };
  }

  // If already running as an offline file:// or single-file HTML bundle without server endpoint,
  // try /api/offline-html first on http(s), else save a clean copy of the single-file document.
  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    try {
      const res = await fetch('/api/offline-html', { cache: 'no-store' });
      if (res.ok) {
        const html = await res.text();
        if (html.includes('<div id="root">')) {
          triggerBlobDownload(html, 'text/html;charset=utf-8', OFFLINE_FILENAME);
          return {
            ok: true,
            filename: OFFLINE_FILENAME,
            message: `Downloaded ${OFFLINE_FILENAME}. Open it in any browser offline.`,
          };
        }
      }
    } catch {
      // Fall through to static single-file check below
    }

    // Production static hosting (already bundled with vite-plugin-singlefile)
    try {
      const res = await fetch(window.location.pathname || './index.html', { cache: 'no-store' });
      if (res.ok) {
        const html = await res.text();
        if (
          html.includes('<div id="root">') &&
          !html.includes('<script type="module" src="/src/main.tsx">')
        ) {
          triggerBlobDownload(html, 'text/html;charset=utf-8', OFFLINE_FILENAME);
          return {
            ok: true,
            filename: OFFLINE_FILENAME,
            message: `Downloaded ${OFFLINE_FILENAME}. Open it in any browser offline.`,
          };
        }
      }
    } catch {
      // Fall through
    }
  }

  // If already running inside the downloaded single-file HTML on file://
  const clone = document.documentElement.cloneNode(true) as HTMLElement;
  const rootEl = clone.querySelector('#root');
  if (rootEl) {
    rootEl.innerHTML = '';
  }
  const serialized = `<!doctype html>\n${clone.outerHTML}`;
  if (!serialized.includes('/src/main.tsx')) {
    triggerBlobDownload(serialized, 'text/html;charset=utf-8', OFFLINE_FILENAME);
    return {
      ok: true,
      filename: OFFLINE_FILENAME,
      message: `Saved a copy of ${OFFLINE_FILENAME}.`,
    };
  }

  return {
    ok: false,
    filename: OFFLINE_FILENAME,
    message: 'Offline bundle endpoint is unavailable right now.',
  };
}
