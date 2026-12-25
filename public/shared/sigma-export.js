/**
 * PNG export for the sigma pages: one helper instead of @sigma/export-image, which is an
 * ES module importing `sigma` and `file-saver` and so needs a bundler or an import map over
 * our UMD files (graph-libraries.md, Loading).
 * A plain global, `SigmaExport`, like the vendored UMD builds. Holds no data and fetches nothing.
 *
 *   SigmaExport.downloadPng(renderer, { fileName: 'succession-graph' });
 *
 * What is in the image: every <canvas> inside the sigma container, drawn in DOM order at its
 * on-screen place, over a background colour. sigma 4.0.6 draws nodes, edges and labels on its
 * WebGL stage canvas, so those are in it. What is not: SVG and HTML laid over the graph
 * (axes, legends, panels, HTML label cards). A view that needs them draws them itself.
 */
(function (root) {
  'use strict';

  /** The first opaque background colour on `el` or an ancestor; white if none is set. */
  function backgroundOf(el) {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const c = getComputedStyle(n).backgroundColor;
      if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c;
    }
    return '#ffffff';
  }

  /**
   * A new canvas holding what the renderer shows now, at device resolution.
   * `background` is any CSS colour, or 'transparent'; default: the container's own background.
   */
  function toCanvas(renderer, { background } = {}) {
    // sigma's WebGL contexts do not preserve the drawing buffer, so render synchronously
    // and copy in the same task, before the browser clears the buffer.
    renderer.refresh();
    const container = renderer.getContainer();
    const { width, height } = renderer.getDimensions();
    const ratio = root.devicePixelRatio || 1;
    const out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(width * ratio));
    out.height = Math.max(1, Math.round(height * ratio));
    const ctx = out.getContext('2d');
    const fill = background ?? backgroundOf(container);
    if (fill !== 'transparent') {
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, out.width, out.height);
    }
    const box = container.getBoundingClientRect();
    for (const c of container.querySelectorAll('canvas')) {
      const style = getComputedStyle(c);
      if (!c.width || !c.height || style.display === 'none' || style.visibility === 'hidden') continue;
      const r = c.getBoundingClientRect();
      ctx.drawImage(c, (r.left - box.left) * ratio, (r.top - box.top) * ratio, r.width * ratio, r.height * ratio);
    }
    return out;
  }

  /** Resolves to a PNG Blob of toCanvas(renderer, options). */
  function toPngBlob(renderer, options) {
    const canvas = toCanvas(renderer, options);
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('SigmaExport: the canvas gave no PNG'))), 'image/png');
    });
  }

  /** Saves the graph as `<fileName>.png` through a temporary download link. */
  async function downloadPng(renderer, { fileName = 'graph', ...options } = {}) {
    const blob = await toPngBlob(renderer, options);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 40000); // some browsers start the download late
  }

  root.SigmaExport = Object.freeze({ toCanvas, toPngBlob, downloadPng });
})(window);
