"use client";
// SHAREMY_V1: マイページと同じ見た目の共有ページ
import { useState, useEffect, useRef, useMemo } from "react";
import PhotoGrid from "./PhotoGrid";
import { landPath } from "../../components/japanLand"; // ATLASMAP_V1
// @ts-ignore
import { KeyImg } from "../../components/keyWhite"; // ATLASMAP_V7

const thumb = (u: string) =>
  typeof u === "string" && /\/object\/public\/photos\/(checkins|photos)\//.test(u) && !/_t\.jpg(\?.*)?$/.test(u)
    ? u.replace(/\.[A-Za-z0-9]+(\?.*)?$/, "_t.jpg")
    : u;

function bookLayout(pts: any[], seed: number) {
  const W = 360, H = 480;
  let st = (seed * 9301 + 49297) >>> 0;
  const R = () => { st = (st * 1664525 + 1013904223) >>> 0; return st / 4294967296; };
  const n = pts.length; if (!n) return [] as any[];
  const k = Math.cos((35 * Math.PI) / 180);
  const xs = pts.map((p) => p.lng * k), ys = pts.map((p) => -p.lat);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const w = Math.max(x1 - x0, 0.3), h = Math.max(y1 - y0, 0.3);
  const sc = Math.min((W * 0.86) / w, (H * 0.86) / h);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const s0 = W * 0.075;
  const P = pts.map((p, i) => { const sz = s0 * (0.85 + R() * 0.35); const tx = W / 2 + (xs[i] - cx) * sc, ty = H / 2 + (ys[i] - cy) * sc; return { p, s: sz, rot: (R() - 0.5) * 14, tx, ty, x: tx + (R() - 0.5) * s0 * 0.1, y: ty + (R() - 0.5) * s0 * 0.1 }; });
  for (let it = 0; it < 30; it++) {
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      const dx = P[b].x - P[a].x, dy = P[b].y - P[a].y, dist = Math.hypot(dx, dy) || 0.1, m = (P[a].s + P[b].s) * 0.5 * 0.5; /* ATLASACC_V1 */
      if (dist < m) { const f = (m - dist) / 2 / dist; P[a].x -= dx * f; P[a].y -= dy * f; P[b].x += dx * f; P[b].y += dy * f; }
    }
    P.forEach((q) => { const ddx = q.x - q.tx, ddy = q.y - q.ty, dd = Math.hypot(ddx, ddy), mx = q.s * 0.4; if (dd > mx) { q.x = q.tx + (ddx / dd) * mx; q.y = q.ty + (ddy / dd) * mx; } q.x = Math.min(W - q.s / 2, Math.max(q.s / 2, q.x)); q.y = Math.min(H - q.s / 2, Math.max(q.s / 2, q.y)); });
  }
  const out: any = P.map((q) => ({ p: q.p, l: ((q.x - q.s / 2) / W) * 100, t: ((q.y - q.s / 2) / H) * 100, w: (q.s / W) * 100, h: (q.s / H) * 100, rot: q.rot }));
  out.proj = { k, sc, cx, cy, W, H };
  return out;
}

function Atlas({ pts, onOpen }: { pts: any[]; onOpen: (i: number) => void }) {
  const [z, setZ] = useState({ s: 1, x: 0, y: 0 });
  const boxRef = useRef<HTMLDivElement>(null);
  const gRef = useRef<any>({ moved: false });
  const zRef = useRef(z); zRef.current = z;
  const key = pts.map((p) => p.id).join(",");
  const layout = useMemo(() => bookLayout(pts, 7), [key]); // eslint-disable-line
  const landD = useMemo(() => landPath((layout as any).proj), [layout]);
  const landRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = landRef.current; if (!c) return; try { const A = document.createElement("canvas"); A.width = 450; A.height = 600; const ga = A.getContext("2d")!; ga.scale(0.25, 0.25); ga.translate(720, 960); ga.fillStyle = "#E2E2DF"; ga.fill(new Path2D(landD)); const gb = c.getContext("2d")!; gb.clearRect(0, 0, 225, 300); gb.imageSmoothingQuality = "high"; gb.drawImage(A, 0, 0, 225, 300); } catch (e) {} }, [landD, pts.length]); // ATLASMAP_V3
  useEffect(() => {
    const el = boxRef.current; if (!el) return;
    const clamp = (s: number, x: number, y: number) => { const r = el.getBoundingClientRect(); const lx = Math.min(0, r.width * (1 - s)), hx = Math.max(0, r.width * (1 - s)), ly = Math.min(0, r.height * (1 - s)), hy = Math.max(0, r.height * (1 - s)); return { s, x: Math.min(hx, Math.max(lx, x)), y: Math.min(hy, Math.max(ly, y)) }; };
    const g = gRef.current;
    const dist = (a: Touch, b: Touch) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const ts = (e: TouchEvent) => { const r = el.getBoundingClientRect(); g.moved = false;
      if (e.touches.length === 2) { const a = e.touches[0], b = e.touches[1]; g.mode = "pinch"; g.d0 = dist(a, b); g.z0 = { ...zRef.current }; g.cx = (a.clientX + b.clientX) / 2 - r.left; g.cy = (a.clientY + b.clientY) / 2 - r.top; }
      else if (e.touches.length === 1) { g.mode = "pan"; g.sx = e.touches[0].clientX; g.sy = e.touches[0].clientY; g.z0 = { ...zRef.current }; } };
    const tm = (e: TouchEvent) => {
      if (g.mode === "pinch" && e.touches.length === 2) { e.preventDefault(); g.moved = true; const a = e.touches[0], b = e.touches[1]; const s = Math.min(20, Math.max(0.35, g.z0.s * dist(a, b) / g.d0)); const wx = (g.cx - g.z0.x) / g.z0.s, wy = (g.cy - g.z0.y) / g.z0.s; setZ(clamp(s, g.cx - wx * s, g.cy - wy * s)); }
      else if (g.mode === "pan" && e.touches.length === 1 && g.z0.s !== 1) { const dx = e.touches[0].clientX - g.sx, dy = e.touches[0].clientY - g.sy; if (Math.abs(dx) + Math.abs(dy) > 4) { e.preventDefault(); g.moved = true; setZ(clamp(g.z0.s, g.z0.x + dx, g.z0.y + dy)); } } };
    const te = () => { g.mode = null; setTimeout(() => { g.moved = false; }, 60); };
    const wh = (e: WheelEvent) => { e.preventDefault(); const r = el.getBoundingClientRect(); const z0 = zRef.current; const s = Math.min(20, Math.max(0.35, z0.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); const cx = e.clientX - r.left, cy = e.clientY - r.top; const wx = (cx - z0.x) / z0.s, wy = (cy - z0.y) / z0.s; setZ(clamp(s, cx - wx * s, cy - wy * s)); };
    el.addEventListener("touchstart", ts, { passive: true }); el.addEventListener("touchmove", tm, { passive: false }); el.addEventListener("touchend", te); el.addEventListener("touchcancel", te); el.addEventListener("wheel", wh, { passive: false });
    return () => { el.removeEventListener("touchstart", ts); el.removeEventListener("touchmove", tm); el.removeEventListener("touchend", te); el.removeEventListener("touchcancel", te); el.removeEventListener("wheel", wh); };
  }, [pts.length]);
  if (!pts.length) return <div style={{ padding: "40px 24px 120px", textAlign: "center", color: "#9B9B97", fontSize: 13, lineHeight: 1.7 }}>場所つきの写真はまだありません</div>;
  return (
    <div style={{ padding: "20px 16px 120px" }}>
      <div ref={boxRef} data-zoom={z.s !== 1 ? "1" : "0"} style={{ position: "relative", width: "100%", aspectRatio: "3 / 4", background: "#fff", border: "1px solid #E3E3E0", borderRadius: 14, overflow: "hidden", touchAction: z.s !== 1 ? "none" : "pan-y", userSelect: "none", WebkitUserSelect: "none" }}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0", transform: `translate(${z.x}px,${z.y}px) scale(${z.s})` }}>
          <canvas ref={landRef} width={225} height={300} style={{ position: "absolute", left: "-200%", top: "-200%", width: "500%", height: "500%", pointerEvents: "none", opacity: 0.5 }} />
          {layout.map((q: any, i: number) => (
            <div key={q.p.id} onClick={() => { if (gRef.current.moved) return; onOpen(i); }} style={{ position: "absolute", left: q.l + "%", top: q.t + "%", width: q.w + "%", height: q.h + "%", transform: `rotate(${q.rot}deg) scale(${Math.pow(Math.max(z.s, 1), -0.75)})`, cursor: "pointer", background: "transparent" }}> {/* ATLASMAP_V4 */} {/* ATLASMAP_V6 */}
              <KeyImg src={(z.s > 6 || /\.png(\?.*)?$/i.test(q.p.photos[0])) ? q.p.photos[0] : thumb(q.p.photos[0])} draggable={false} loading="lazy" alt="" style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", pointerEvents: "none" }} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ fontSize: 11, color: "#9B9B97", marginTop: 10, textAlign: "center" }}>ピンチで拡大・ドラッグで移動</div>
    </div>
  );
}

export default function ShareProfile({ p, posts, folders, embed = false }: { p: any; posts: any[]; folders: any[]; embed?: boolean }) {
  const [tab, setTab] = useState<"all" | "folders" | "atlas">("all");
  const [folder, setFolder] = useState<any>(null);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  // SWIPE_MP_V1: タブを横スワイプで切替
  const sw = useRef<any>({ x: null });
  const swTs = (e: React.TouchEvent) => { if (e.touches.length !== 1) { sw.current = { x: null }; return; } const tt = e.touches[0]; sw.current = { x: tt.clientX, y: tt.clientY, skip: !!(e.target as HTMLElement).closest('[data-zoom="1"]') }; };
  const swTe = (e: React.TouchEvent) => { const s = sw.current; if (s.x == null || s.skip) return; const tt = e.changedTouches[0]; const dx = tt.clientX - s.x, dy = tt.clientY - s.y; sw.current = { x: null }; if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6) return; const order: ("all" | "folders" | "atlas")[] = ["all", "folders", "atlas"]; const i = order.indexOf(tab); const n = dx < 0 ? i + 1 : i - 1; if (n < 0 || n >= order.length) return; setTab(order[n]); setFolder(null); };
  const photoPosts = posts.filter((x) => x.photo_urls && x.photo_urls.length);
  const toP = (x: any) => ({ id: x.id, url: x.photo_urls[0], alt: x.spot_name || "" });
  const pts = photoPosts
    .filter((x) => x.lat != null && x.lng != null && !isNaN(Number(x.lat)) && !isNaN(Number(x.lng)))
    .map((x) => ({ id: x.id, lat: Number(x.lat), lng: Number(x.lng), photos: x.photo_urls, spot: x.spot_name }));
  const atlasPhotos = pts.map((x) => ({ id: x.id, url: x.photos[0], alt: x.spot || "" }));
  const tabBtn = (k: "all" | "folders" | "atlas", l: string) => (
    <button key={k} onClick={() => { setTab(k); setFolder(null); }} style={{ padding: "8px 16px", borderRadius: 999, border: "none", background: tab === k ? "#616168" : "#EBEBEB", color: tab === k ? "#fff" : "#1A1A18", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>{l}</button>
  );
  return (
    <div onTouchStart={swTs} onTouchEnd={swTe}>
      <div style={{ padding: embed ? "8px 16px 0" : "40px 16px 0" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 15 }}>
          <div style={{ flex: 1, minWidth: 0, paddingBottom: 4 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#1A1A18" }}>{p.name}</div>
            {p.handle && <div style={{ fontSize: 13, color: "#9B9B97", marginTop: 2 }}>@{p.handle}</div>}
            {p.bio && <div style={{ fontSize: 13, color: "#6B6B67", marginTop: 12, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{p.bio}</div>}
            <div style={{ fontSize: 11, color: "#9B9B97", marginTop: 14 }}>Post: {photoPosts.length}　Checkin: {posts.length}</div>
          </div>
          <div style={{ alignSelf: "flex-start", marginTop: 4 }}>
            <div style={{ width: 62, height: 62, borderRadius: "50%", background: "#EBEBEB", border: "1px solid #E0DFDB", overflow: "hidden" }}>
              {p.avatar_url && <img src={p.avatar_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />}
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 6, padding: "16px 16px 0" }}>
        {tabBtn("all", "All")}{tabBtn("folders", "Folders")}{tabBtn("atlas", "Atlas")}
      </div>
      {tab === "all" && (
        <div style={{ padding: "20px 16px 120px" }}>
          <PhotoGrid photos={photoPosts.map(toP)} cols={5} gap={2} radius={0} />
        </div>
      )}
      {tab === "folders" && !folder && (
        <div style={{ padding: "20px 16px 120px" }}>
          {folders.length === 0 ? (
            <div style={{ padding: "40px 0", textAlign: "center", color: "#9B9B97", fontSize: 13 }}>フォルダはまだありません</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
              {folders.map((f) => {
                const items = photoPosts.filter((x) => (f.checkin_ids || []).map(String).includes(String(x.id)));
                const cover = f.cover_url || (items[0] && items[0].photo_urls[0]);
                return (
                  <div key={f.id} onClick={() => setFolder({ ...f, items })} style={{ borderRadius: 8, overflow: "hidden", cursor: "pointer", position: "relative", aspectRatio: "2/3", background: "#fff", border: "1px solid #EBEBEB", boxSizing: "border-box" }}>
                    {cover && <img src={thumb(cover)} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
                    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "20px 8px 8px", background: "linear-gradient(to top,rgba(0,0,0,.5),transparent)" }}>
                      <div style={{ color: "#fff", fontWeight: 700, fontSize: 13 }}>{f.title}</div>
                      <div style={{ color: "rgba(255,255,255,.7)", fontSize: 11 }}>{items.length} stamps</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
      {tab === "folders" && folder && (
        <div style={{ padding: "20px 16px 120px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <button onClick={() => setFolder(null)} aria-label="戻る" style={{ background: "none", border: "none", fontSize: 22, color: "#1A1A18", cursor: "pointer", padding: 0, lineHeight: 1 }}>‹</button>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{folder.title}</div>
            <span style={{ fontSize: 12, color: "#9B9B97" }}>{folder.items.length} stamps</span>
          </div>
          <PhotoGrid photos={folder.items.map(toP)} cols={3} gap={6} radius={8} />
        </div>
      )}
      {tab === "atlas" && (
        <>
          <Atlas pts={pts} onOpen={(i) => setOpenIdx(i)} />
          <PhotoGrid photos={atlasPhotos} hideGrid openIndex={openIdx} onClose={() => setOpenIdx(null)} />
        </>
      )}
    </div>
  );
}
