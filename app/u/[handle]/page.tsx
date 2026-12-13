import { createClient } from "@supabase/supabase-js";
import type { Metadata } from "next";
import { cache } from "react";
import ShareProfile from "./ShareProfile"; // SHARE_V1 SHAREMY_V1
import StampApp from "../../components/StampApp"; // SHARELANDING_V1

export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const load = cache(async (handle: string) => { // USERSPEED_V1
  const h = decodeURIComponent(handle).replace(/^@/, "").toLowerCase();
  const isId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(h);
  const base = supabase.from("profiles").select("id,name,location,bio,avatar_url,handle");
  const q = (uid: string) => Promise.all([
    supabase.from("checkins").select("id,spot_name,photo_urls,created_at,lat,lng").eq("user_id", uid).order("created_at", { ascending: false }).limit(500),
    supabase.from("folders").select("id,title,cover_url,checkin_ids").eq("user_id", uid),
  ]);
  if (isId) {
    const [pr, [po, fo]] = await Promise.all([(base.eq("id", h)).maybeSingle(), q(h)]);
    if (!pr.data) return { p: null, posts: [] as any[], folders: [] as any[] };
    return { p: pr.data, posts: po.data || [], folders: fo.data || [] };
  }
  const { data: p } = await base.ilike("handle", h).maybeSingle();
  if (!p) return { p: null, posts: [] as any[], folders: [] as any[] };
  const [po, fo] = await q(p.id);
  return { p, posts: po.data || [], folders: fo.data || [] };
});

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  const { p } = await load(handle);
  if (!p) return { title: "Stamps.", robots: { index: false } };
  return {
    title: `${p.name || p.handle} (@${p.handle}) | Stamps.`,
    description: p.bio || "Stamps. - スタンプラリー記録アプリ",
    robots: { index: false, follow: false },
    openGraph: {
      title: `${p.name || p.handle} (@${p.handle}) | Stamps.`,
      description: p.bio || "Stamps. - スタンプラリー記録アプリ",
      images: p.avatar_url ? [p.avatar_url] : [],
    },
  };
}

export default async function Page({ params, searchParams }: { params: Promise<{ handle: string }>; searchParams: Promise<{ embed?: string }> }) {
  const { handle } = await params;
  const embed = (await searchParams)?.embed === "1";
  const { p, posts, folders } = await load(handle);

  const wrap: React.CSSProperties = { maxWidth: 520, margin: "0 auto", padding: "56px 16px 120px", fontFamily: "'Gowun Batang', -apple-system, 'Hiragino Sans', sans-serif", color: "#1A1A18" }; // GOWUN_V1

  if (!p) {
    return (
      <main style={wrap}>
        <p style={{ textAlign: "center", marginTop: 80 }}>ユーザーが見つかりません</p>
        <p style={{ textAlign: "center" }}><a href="/">Stamps. を見る</a></p>
      </main>
    );
  }

  const App: any = StampApp; // SHARELANDING_V2
  if (!embed) return <App initialUserId={p.id} />;

  return (
    <main style={{ ...wrap, width: "100%", boxSizing: "border-box", padding: "0 0 120px" }}>
      <style>{"@import url('https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap');"}</style>
      <ShareProfile p={p} posts={posts} folders={folders} embed={embed} />

      {!embed && (
      <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, padding: "12px 16px calc(16px + env(safe-area-inset-bottom))", background: "linear-gradient(rgba(255,255,255,0), #fff 30%)", zIndex: 50 }}>
        <a href="https://apps.apple.com/jp/app/id6811545575" style={{ display: "block", maxWidth: 488, margin: "0 auto", textAlign: "center", padding: 15, borderRadius: 14, background: "#E8452A", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: 15 }}>
          アプリをダウンロード
        </a>
      </div>
      )}
    </main>
  );
}
