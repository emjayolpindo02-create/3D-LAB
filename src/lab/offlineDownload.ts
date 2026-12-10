import { FEATURED_LESSON_VIDEO_SRC } from './videoLessonsData';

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
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode media asset.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read media asset.'));
    reader.readAsDataURL(blob);
  });
}

async function embedOfflineLessonVideo(html: string): Promise<string> {
  if (html.includes('window.__OFFLINE_VIDEO__=')) {
    return html;
  }
  try {
    const videoRes = await fetch(FEATURED_LESSON_VIDEO_SRC, { cache: 'force-cache' });
    if (!videoRes.ok) return html;
    const contentType = videoRes.headers.get('content-type') || '';
    if (contentType && !contentType.includes('video') && !contentType.includes('octet-stream')) {
      return html;
    }
    const blob = await videoRes.blob();
    if (blob.size <= 0) return html;
    const dataUrl = await blobToDataUrl(blob);
    const injection = `<head>\n  <script>window.__OFFLINE_VIDEO__=${JSON.stringify(dataUrl)};</script>`;
    const idx = html.indexOf('<head>');
    if (idx !== -1) {
      return `${html.slice(0, idx)}${injection}${html.slice(idx + '<head>'.length)}`;
    }
    const endIdx = html.lastIndexOf('</head>');
    if (endIdx === -1) return html;
    return `${html.slice(0, endIdx)}  <script>window.__OFFLINE_VIDEO__=${JSON.stringify(dataUrl)};</script>\n  </head>${html.slice(endIdx + '</head>'.length)}`;
  } catch {
    return html;
  }
}

export function isStandaloneHtmlBundle(html: string): boolean {
  const rootIdx = html.lastIndexOf('id="root"');
  if (rootIdx === -1) return false;
  // Dev index.html mounts <script type="module" src="/src/main.tsx"> right after #root,
  // whereas vite-plugin-singlefile outputs an empty #root container with inline scripts in <head>.
  const afterRoot = html.slice(rootIdx);
  if (/<script\b[^>]*\bsrc=["'][^"']*\/src\/main\.tsx["']/i.test(afterRoot)) {
    return false;
  }
  const headHead = html.slice(0, Math.min(html.length, 4096));
  if (headHead.includes('name="ilab-bundle"')) {
    return true;
  }
  return html.includes('<script type="module" crossorigin>') && !/<script\b[^>]*\bsrc=["']\//i.test(afterRoot);
}

/**
 * Downloads a self-contained single-file HTML build of I-LAB that runs offline
 * (including embedded Dr. Nomen assets and the lesson MP4 video).
 */
export async function downloadOfflineHtml(): Promise<OfflineDownloadResult> {
  if (typeof window === 'undefined') {
    return { ok: false, filename: OFFLINE_FILENAME, message: 'Browser environment unavailable.' };
  }

  // On http(s), try /api/offline-html first (dev middleware), then fall back to current static production HTML.
  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    try {
      const res = await fetch('/api/offline-html', { cache: 'no-store' });
      if (res.ok) {
        const html = await res.text();
        if (isStandaloneHtmlBundle(html)) {
          const bundled = await embedOfflineLessonVideo(html);
          triggerBlobDownload(bundled, 'text/html;charset=utf-8', OFFLINE_FILENAME);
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
        if (isStandaloneHtmlBundle(html)) {
          const bundled = await embedOfflineLessonVideo(html);
          triggerBlobDownload(bundled, 'text/html;charset=utf-8', OFFLINE_FILENAME);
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
  const hasExternalDevScript = Array.from(clone.querySelectorAll('script[src]')).some((el) =>
    (el.getAttribute('src') || '').includes('/src/main.tsx'),
  );
  if (!hasExternalDevScript) {
    const serialized = `<!doctype html>\n${clone.outerHTML}`;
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
