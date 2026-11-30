import React from "react";
const cache = new Map();
function key(src) {
  if (cache.has(src)) return cache.get(src);
  const p = new Promise((resolve) => {
    try {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        try {
          const sc = Math.min(1, 320 / Math.max(im.naturalWidth, im.naturalHeight));
          const w = Math.max(1, Math.round(im.naturalWidth * sc)), h = Math.max(1, Math.round(im.naturalHeight * sc));
          const c = document.createElement("canvas"); c.width = w; c.height = h;
          const g = c.getContext("2d"); g.drawImage(im, 0, 0, w, h);
          const d = g.getImageData(0, 0, w, h); const a = d.data;
          const px = (x, y) => (y * w + x) * 4;
          const corners = [px(0, 0), px(w - 1, 0), px(0, h - 1), px(w - 1, h - 1)];
          for (const o of corners) { if (a[o + 3] < 200 || a[o] < 248 || a[o + 1] < 248 || a[o + 2] < 248) return resolve(null); }
          const isBg = (o) => a[o + 3] > 0 && a[o] >= 236 && a[o + 1] >= 236 && a[o + 2] >= 236;
          const seen = new Uint8Array(w * h); const st = [];
          const push = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (seen[i]) return; if (!isBg(i * 4)) return; seen[i] = 1; st.push(i); };
          for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
          for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
          while (st.length) { const i = st.pop(); const x = i % w, y = (i / w) | 0; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
          for (let i = 0; i < w * h; i++) if (seen[i]) a[i * 4 + 3] = 0;
          for (let i = 0; i < w * h; i++) { if (seen[i]) continue; const x = i % w, y = (i / w) | 0; if ((x > 0 && seen[i - 1]) || (x < w - 1 && seen[i + 1]) || (y > 0 && seen[i - w]) || (y < h - 1 && seen[i + w])) a[i * 4 + 3] = 140; }
          g.putImageData(d, 0, 0);
          resolve(c.toDataURL("image/png"));
        } catch (e) { resolve(null); }
      };
      im.onerror = () => resolve(null);
      im.src = src;
    } catch (e) { resolve(null); }
  });
  cache.set(src, p);
  return p;
}
export function KeyImg(props) {
  const { src, ...rest } = props;
  const [out, setOut] = React.useState(null);
  React.useEffect(() => {
    let live = true;
    setOut(null);
    key(src).then((u) => { if (live && u) setOut(u); });
    return () => { live = false; };
  }, [src]);
  return React.createElement("img", { ...rest, src: out || src });
}
