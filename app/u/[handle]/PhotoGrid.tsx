"use client";
// SWIPE_V2
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom"; // LBPORTAL_V1

type P = { id: string | number; url: string; alt: string };
// THUMB_V1
const thumb = (u: string) => (/\/object\/public\/photos\/(checkins|photos)\//.test(u) && !/_t\.jpg(\?.*)?$/.test(u)) ? u.replace(/\.[A-Za-z0-9]+(\?.*)?$/, "_t.jpg") : u;

function ZoomImg({ url, alt }: { url: string; alt: string }) { // IMGSPEED_V1
  const [src, setSrc] = useState(thumb(url));
  useEffect(() => {
    let off = false;
    const im = new Image();
    im.onload = () => { if (!off) setSrc(url); };
    im.src = url;
    return () => { off = true; };
  }, [url]);
  return <img src={src} alt={alt} draggable={false} onError={(e) => { e.currentTarget.onerror = null; setSrc(url); }} style={{ maxWidth: "100%", maxHeight: "80vh", objectFit: "contain", userSelect: "none" }} />;
}

export default function PhotoGrid({ photos, cols = 3, gap = 4, radius = 8, hideGrid = false, openIndex = null, onClose }: { photos: P[]; cols?: number; gap?: number; radius?: number; hideGrid?: boolean; openIndex?: number | null; onClose?: () => void }) { // SHAREMY_V1
  const [idx, setIdx] = useState<number | null>(null);
  const [dx, setDx] = useState(0);
  const [drag, setDrag] = useState(false);
  const st = useRef({ x: 0, y: 0, t: 0, lx: 0, lt: 0, v: 0, lock: "" as "" | "h" | "v", moved: false });
  const n = photos.length;
  const embedded = typeof window !== "undefined" && window.parent !== window && new URLSearchParams(window.location.search).get("embed") === "1"; // OTHERARC_V1
  const postOpen = (id: any) => { try { window.parent.postMessage({ type: "stamps_open_post", id: String(id) }, window.location.origin); } catch (e) {} };
  useEffect(() => { if (openIndex !== null && openIndex !== undefined) { if (embedded) { postOpen(photos[openIndex]?.id); onClose?.(); return; } setDx(0); setIdx(openIndex); } }, [openIndex]);

  const onStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    st.current = { x: t.clientX, y: t.clientY, t: Date.now(), lx: t.clientX, lt: Date.now(), v: 0, lock: "", moved: false };
    setDrag(true);
  };
  const onMove = (e: React.TouchEvent) => {
    const t = e.touches[0];
    const s = st.current;
    const mx = t.clientX - s.x, my = t.clientY - s.y;
    if (!s.lock && (Math.abs(mx) > 8 || Math.abs(my) > 8)) s.lock = Math.abs(mx) > Math.abs(my) ? "h" : "v";
    if (s.lock !== "h") return;
    s.moved = true;
    const now = Date.now();
    const dt = now - s.lt;
    if (dt > 0) s.v = 0.6 * s.v + 0.4 * ((t.clientX - s.lx) / dt);
    s.lx = t.clientX; s.lt = now;
    let d = mx;
    if (idx !== null && ((idx === 0 && d > 0) || (idx === n - 1 && d < 0))) d = d * 0.3;
    setDx(d);
  };
  const onEnd = () => {
    const s = st.current;
    setDrag(false);
    if (idx === null || s.lock !== "h") { setDx(0); return; }
    const w = window.innerWidth;
    const v = s.v; // px/ms（負＝左へ）
    const av = Math.abs(v);
    let steps = 0;
    if (av > 0.35 || Math.abs(dx) > w * 0.25) steps = 1 + Math.floor(Math.max(0, av - 0.7) * 2.5);
    steps = Math.min(steps, 8);
    const dir = (av > 0.35 ? v : dx) < 0 ? 1 : -1;
    const next = Math.max(0, Math.min(n - 1, idx + dir * steps));
    setIdx(next);
    setDx(0);
  };

  const w = typeof window !== "undefined" ? window.innerWidth : 390;

  return (
    <>
      <div style={{ display: hideGrid ? "none" : "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap }}>
        {photos.map((x, i) => (
          <div key={x.id} onClick={() => { if (embedded) { postOpen(x.id); return; } setDx(0); setIdx(i); }} style={{ aspectRatio: "1 / 1", borderRadius: radius, overflow: "hidden", background: "#fff", cursor: "pointer" }}>
            <img src={thumb(x.url)} alt={x.alt} loading={i < 12 ? "eager" : "lazy"} decoding="async" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = x.url; }} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ))}
      </div>
      {idx !== null && typeof document !== "undefined" && createPortal(
        <div
          onClick={() => { if (!st.current.moved) { setIdx(null); onClose?.(); } }}
          data-zoom="1" onTouchStart={onStart}
          onTouchMove={onMove}
          onTouchEnd={onEnd}
          style={{ position: "fixed", inset: 0, zIndex: 5000, background: "#fff" /* LIGHTWHITE_V1 */, overflow: "hidden", touchAction: "pan-y" }}
        >
          <div
            style={{
              display: "flex", height: "100%", width: n * w,
              transform: `translateX(${-idx * w + dx}px)`,
              transition: drag ? "none" : "transform .38s cubic-bezier(.2,.8,.2,1)",
              willChange: "transform",
            }}
          >
            {photos.map((x, i) => (
              <div key={x.id} style={{ width: w, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
                {Math.abs(i - idx) <= 2 && (
                  <ZoomImg url={x.url} alt={x.alt} />
                )}
                {x.alt && <div style={{ color: "#222", fontSize: 15, fontWeight: 700, padding: "0 16px", textAlign: "center" }}>{x.alt}</div>}
              </div>
            ))}
          </div>
          <button onClick={(e) => { e.stopPropagation(); setIdx(null); onClose?.(); }} aria-label="閉じる" style={{ position: "absolute", top: "calc(16px + env(safe-area-inset-top))", right: 16, background: "none", border: "none", color: "#222", fontSize: 28, lineHeight: 1, cursor: "pointer" }}>✕</button>
          {n > 1 && <div style={{ position: "absolute", bottom: "calc(24px + env(safe-area-inset-bottom))", width: "100%", textAlign: "center", color: "#888", fontSize: 12 }}>{idx + 1} / {n}</div>}
        </div>,
        document.body
      )}
    </>
  );
}
