'use client'
'use client'
import { Marker as MapMarker } from 'react-map-gl/mapbox'
import { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import { landPath } from "./japanLand"; // ATLASMAP_V1
import { KeyImg } from "./keyWhite"; // ATLASMAP_V7
import { supabase } from '../../lib/supabase'
import { SocialLogin } from '@capgo/capacitor-social-login'
import { Capacitor, registerPlugin } from '@capacitor/core'
import MapView from './MapView'
import AppDownloadPopup from './AppDownloadPopup'
import Map from 'react-map-gl/mapbox'
// ══════════════════════════════════════════════
// DATA
// ══════════════════════════════════════════════
const SORT_LABELS = { near:"近い順", new:"新しい順", count:"チェックイン数順" };
const SORT_SHORT = { near:"近い順", new:"新しい順", count:"件数順" }; /* SEARCHREG_V3 */ /* SEARCHREG_V1 */
const REACT_EMOJIS = ["❤️","👏","🎉","😍","✨"]; /* REACTIONS_V1 */
const MAP_SPOTS = [];

// 2点間の距離計算（km）
function BottomSheet({ onClose, cancel, children }){ /* BOTTOMSHEET_V1 */
  const [dy,setDy]=useState(0);
  const [drag,setDrag]=useState(false);
  const y0=useRef(0);
  const sc0=useRef(false); /* SHEETUNIFY_V1 */
  if(typeof document==="undefined") return null;
  return createPortal(
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.3)",zIndex:10050,display:"flex",alignItems:"flex-end",justifyContent:"center"}}>
      <style>{"@keyframes bsUp{from{transform:translateY(100%)}to{transform:translateY(0)}} .bs-sheet>button+button{border-top:1px solid var(--gray-300)!important}"}</style>
      <div className="bs-sheet" onClick={e=>e.stopPropagation()}
        onTouchStart={e=>{ y0.current=e.touches[0].clientY; sc0.current=false; let el=e.target; while(el&&el!==e.currentTarget){ if(el.scrollHeight>el.clientHeight+1&&el.scrollTop>0){ sc0.current=true; break; } el=el.parentElement; } setDrag(true); }}
        onTouchMove={e=>{ if(sc0.current) return; const d=e.touches[0].clientY-y0.current; setDy(d>0?d:0); }}
        onTouchEnd={()=>{ setDrag(false); if(dy>70){ onClose(); } setDy(0); }}
        style={{background:"#fff",borderRadius:"16px 16px 0 0",width:"100%",maxWidth:480,margin:"0 auto",paddingBottom:"env(safe-area-inset-bottom)",transform:`translateY(${dy}px)`,transition:drag?"none":"transform .2s",animation:"bsUp .22s ease-out"}}>
        <div style={{width:36,height:4,borderRadius:2,background:"#D8D8D5",margin:"8px auto 4px"}}/>
        {children}
        {cancel && <button onClick={onClose} style={{display:"block",width:"100%",textAlign:"center",padding:"16px",fontSize:15,color:"var(--text)",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit"}}>{cancel}</button>}
      </div>
    </div>, document.body);
}
/* DTEDIT_V1 */const _dtv=(d)=>{ const m=String(d||"").match(/(\d{4})\/(\d{1,2})\/(\d{1,2})\D+(\d{1,2}):(\d{2})/); const pd=(n)=>String(n).padStart(2,"0"); return m?`${m[1]}-${pd(m[2])}-${pd(m[3])}T${pd(m[4]%24)}:${m[5]}`:""; };
const HapticsNative = registerPlugin('Haptics'); /* HAPTIC_V1 */
const InAppReviewNative = registerPlugin('InAppReview'); /* REVIEW_V1 */
function CheckinCelebrate({ data, onClose }){ /* CELEBRATE_V1 CELEBRATE_V2 */
  const [out,setOut]=useState(false);
  const closing=useRef(false);
  const close=()=>{ if(closing.current) return; closing.current=true; setOut(true); setTimeout(onClose,300); };
  useEffect(()=>{ try{ Promise.resolve(HapticsNative.impact({style:'MEDIUM'})).catch(()=>{}); }catch(e){} },[]);
  useEffect(()=>{ const tm=setTimeout(close,3500); return ()=>clearTimeout(tm); },[]);
  const pieces=useMemo(()=>{
    const W=typeof window!=="undefined"?window.innerWidth:400, H=typeof window!=="undefined"?window.innerHeight:800;
    const cols=["#E8503A","#C5D8F0","#1F8A3E","#D9B89A","#F2E52E","#1A1A18"];
    return Array.from({length:64},(_,i)=>{
      const w=8+Math.random()*5, h=24+Math.random()*20, r0=Math.random()*360;
      return {w,h,back:i%5<2,x:Math.random()*(W-w),c:cols[i%cols.length],r0,r1:r0+(Math.random()*180-90),dur:1800+Math.random()*1200,delay:60+Math.random()*1200,dy:H+h+60};
    });
  },[]);
  if(typeof document==="undefined") return null;
  const piece=(q,i)=>(
    <div key={i} style={{position:"absolute",zIndex:q.back?0:2,left:q.x,top:-q.h-20,width:q.w,height:q.h,background:q.c,boxShadow:"0 0 0 0.5px rgba(0,0,0,0.1)",pointerEvents:"none","--r0":q.r0+"deg","--r1":q.r1+"deg","--dy":q.dy+"px",animation:`cfFall ${q.dur}ms cubic-bezier(.4,.1,.7,.6) ${q.delay}ms both`}}/>
  );
  return createPortal(
    <div onClick={close} style={{position:"fixed",inset:0,zIndex:10060,background:"rgba(0,0,0,0.3)",display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden",opacity:out?0:1,transition:"opacity 300ms"}}>
      <style>{"@keyframes cfIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}} @keyframes cfFall{from{transform:translateY(0) rotate(var(--r0))}to{transform:translateY(var(--dy)) rotate(var(--r1))}}"}</style>
      {pieces.filter(q=>q.back).map(piece)}
      <div style={{position:"relative",zIndex:1,width:"calc(100% - 56px)",maxWidth:400,background:"#fff",borderRadius:20,padding:"12px 0 4px",overflow:"hidden",animation:"cfIn 220ms ease-out both"}}>
        {data.photo
          ? <img src={data.photo} alt="" style={{display:"block",margin:"28px auto 0",maxWidth:"calc(100% - 28px)",height:290,objectFit:"contain",borderRadius:12}}/>
          : <div style={{margin:"28px 14px 0",height:160,borderRadius:12,background:"#E4E2DC"}}/>}
        <div style={{padding:"18px 16px 16px"}}>
          <div style={{fontSize:17,fontWeight:700,color:"#1A1A18",wordBreak:"break-word"}}>{data.name||"場所未設定"}</div>
          {data.sub ? <div style={{fontSize:13,color:"#616168",marginTop:3}}>{data.sub}</div> : null}
          {data.date ? <div style={{fontSize:12,color:"#8C8C86",marginTop:6}}>{data.date}</div> : null}
          {data.note ? <p style={{fontSize:14,color:"#1A1A18",lineHeight:1.7,margin:"12px 0 0",wordBreak:"break-word",display:"-webkit-box",WebkitLineClamp:4,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{data.note}</p> : null}
        </div>
      </div>
      {pieces.filter(q=>!q.back).map(piece)}
    </div>, document.body);
}
function PhotoCropper({ src, isNative, onCancel, onDone }){ /* CROP_V1 */
  const RATIOS=[{n:"1:1",r:1},{n:"4:5",r:4/5},{n:"3:4",r:3/4},{n:"元のまま",r:0}];
  const [ri,setRi]=useState(0);
  const [nat,setNat]=useState(null);
  const [box,setBox]=useState({w:0,h:0});
  const [tf,setTf]=useState({s:1,x:0,y:0});
  const areaRef=useRef(null), imgRef=useRef(null), ptrs=useRef({}) /* CROP_V2 */, lastD=useRef(null);
  useEffect(()=>{ const im=new Image(); im.onload=()=>{ imgRef.current=im; setNat({w:im.naturalWidth,h:im.naturalHeight}); }; im.src=src; },[src]);
  useEffect(()=>{ const el=areaRef.current; if(!el) return; const m=()=>setBox({w:el.clientWidth,h:el.clientHeight}); m(); window.addEventListener("resize",m); return ()=>window.removeEventListener("resize",m); },[]);
  const ratio = nat ? (RATIOS[ri].r || nat.w/nat.h) : 1;
  const maxW=Math.max(0,box.w-40), maxH=Math.max(0,box.h-40);
  let fw=maxW, fh=fw/ratio; if(fh>maxH){ fh=maxH; fw=fh*ratio; }
  const minS = nat ? Math.max(fw/nat.w, fh/nat.h) : 1;
  const clamp=(s,x,y)=>{
    if(!nat) return {s,x,y};
    s=Math.max(minS,Math.min(minS*5,s));
    const mx=Math.max(0,(nat.w*s-fw)/2), my=Math.max(0,(nat.h*s-fh)/2);
    return {s,x:Math.max(-mx,Math.min(mx,x)),y:Math.max(-my,Math.min(my,y))};
  };
  useEffect(()=>{ if(nat && fw>0) setTf({s:minS,x:0,y:0}); },[nat,ri,box.w,box.h]);
  const down=(e)=>{ try{ e.currentTarget.setPointerCapture(e.pointerId); }catch(_){} ptrs.current[e.pointerId]={x:e.clientX,y:e.clientY}; lastD.current=null; };
  const move=(e)=>{
    const m=ptrs.current; if(!m[e.pointerId]) return;
    const prev=m[e.pointerId]; m[e.pointerId]={x:e.clientX,y:e.clientY};
    const pts=Object.values(m);
    if(pts.length===1){ const dx=e.clientX-prev.x, dy=e.clientY-prev.y; setTf(t=>clamp(t.s,t.x+dx,t.y+dy)); }
    else if(pts.length>=2){ const d=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y); if(lastD.current&&d>0){ const k=d/lastD.current; setTf(t=>clamp(t.s*k,t.x,t.y)); } lastD.current=d; }
  };
  const up=(e)=>{ delete ptrs.current[e.pointerId]; lastD.current=null; };
  const wheel=(e)=>{ const k=1-e.deltaY*0.002; setTf(t=>clamp(t.s*k,t.x,t.y)); };
  const done=()=>{
    if(!nat||!imgRef.current||fw<=0) return;
    const s=tf.s, sw=fw/s, sh=fh/s;
    const sx=nat.w/2+(-fw/2-tf.x)/s, sy=nat.h/2+(-fh/2-tf.y)/s;
    const k=Math.min(1,1280/Math.max(sw,sh));
    const cw=Math.max(1,Math.round(sw*k)), ch=Math.max(1,Math.round(sh*k));
    const c=document.createElement("canvas"); c.width=cw; c.height=ch;
    c.getContext("2d").drawImage(imgRef.current,sx,sy,sw,sh,0,0,cw,ch);
    c.toBlob(b=>{ if(!b) return; onDone({url:c.toDataURL("image/jpeg",0.8),file:new File([b],"crop.jpg",{type:"image/jpeg"})}); },"image/jpeg",0.8);
  };
  if(typeof document==="undefined") return null;
  const ln="rgba(26,26,24,0.35)";
  const grid=(dir)=>`linear-gradient(${dir},transparent calc(33.33% - 0.5px),${ln} calc(33.33% - 0.5px),${ln} calc(33.33% + 0.5px),transparent calc(33.33% + 0.5px),transparent calc(66.66% - 0.5px),${ln} calc(66.66% - 0.5px),${ln} calc(66.66% + 0.5px),transparent calc(66.66% + 0.5px))`;
  return createPortal(
    <div style={{position:"fixed",inset:0,zIndex:10070,background:"#fff",display:"flex",flexDirection:"column"}}>
      <div style={{flex:"none",display:"flex",alignItems:"center",justifyContent:"space-between",padding:`${isNative?64:14}px 16px 12px`}}>
        <button onClick={onCancel} style={{background:"none",border:"none",fontSize:14,color:"#616168",cursor:"pointer",fontFamily:"inherit",padding:0}}>キャンセル</button>
        <span style={{fontSize:15,fontWeight:700,color:"#1A1A18"}}>写真を調整</span>
        <button onClick={done} style={{background:"#E8452A",color:"#fff",border:"none",borderRadius:999,padding:"7px 16px",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>完了</button>
      </div>
      <div ref={areaRef} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel}
        style={{flex:1,minHeight:0,position:"relative",overflow:"hidden",background:"#EBEBEB",touchAction:"none"}}>
        {nat && box.w>0 && (
          <img src={src} alt="" draggable={false} style={{position:"absolute",maxWidth:"none",userSelect:"none",pointerEvents:"none",left:box.w/2+tf.x-nat.w*tf.s/2,top:box.h/2+tf.y-nat.h*tf.s/2,width:nat.w*tf.s,height:nat.h*tf.s}}/>
        )}
        {nat && box.w>0 && (
          <div style={{position:"absolute",pointerEvents:"none",left:(box.w-fw)/2,top:(box.h-fh)/2,width:fw,height:fh,border:"1.5px solid #1A1A18",boxSizing:"border-box",boxShadow:"0 0 0 999px rgba(255,255,255,0.78)",backgroundImage:grid("to right")+","+grid("to bottom")}}/>
        )}
      </div>
      <div style={{flex:"none",padding:"14px 16px calc(env(safe-area-inset-bottom) + 16px)"}}>
        <div style={{display:"flex",gap:8,justifyContent:"center"}}>
          {RATIOS.map((x,i)=>(
            <button key={x.n} onClick={()=>setRi(i)} style={{padding:"8px 14px",borderRadius:999,fontSize:13,fontFamily:"inherit",cursor:"pointer",background:"#fff",color:"#1A1A18",border:i===ri?"1.5px solid #1A1A18":"1px solid #D8D8D5",fontWeight:i===ri?700:400}}>{x.n}</button>
          ))}
        </div>
        <div style={{textAlign:"center",marginTop:12}}>
          <button onClick={()=>setTf({s:minS,x:0,y:0})} style={{background:"none",border:"none",fontSize:13,color:"#616168",cursor:"pointer",fontFamily:"inherit"}}>リセット</button>
        </div>
      </div>
    </div>, document.body);
}
function spotCount(id,name){ /* SPOTCOUNT_V1 */
  const m=(typeof window!=="undefined"&&window.__spotCounts)||{};
  return (m.byId&&m.byId[id])||(m.byName&&m.byName[name])||0;
}
function calcDist(lat1,lng1,lat2,lng2){
  const R=6371, dLat=(lat2-lat1)*Math.PI/180, dLng=(lng2-lng1)*Math.PI/180;
  const a=Math.sin(dLat/2)**2+Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
function fmtDist(km){
  return km<1 ? `${Math.round(km*1000)}m` : `${km.toFixed(1)}km`;
}
const CATEGORY_LABELS = {
  ja: {
    tourist_information_center:"観光案内所", point_of_interest:"観光スポット", establishment:"施設",
    premise:"施設", subpremise:"施設", store:"店舗", shopping_mall:"商業施設", department_store:"百貨店",
    supermarket:"スーパー", convenience_store:"コンビニ", clothing_store:"衣料品店", book_store:"書店",
    restaurant:"レストラン", cafe:"カフェ", bakery:"パン屋", bar:"バー", food:"飲食店",
    museum:"博物館", art_gallery:"ギャラリー", library:"図書館", park:"公園", zoo:"動物園", aquarium:"水族館",
    amusement_park:"遊園地", tourist_attraction:"観光地", place_of_worship:"寺社・教会", shrine:"神社", temple:"寺",
    church:"教会", hindu_temple:"寺院", mosque:"モスク",
    train_station:"駅", transit_station:"駅", subway_station:"駅", bus_station:"バス停", light_rail_station:"駅",
    airport:"空港", parking:"駐車場",
    city_hall:"市役所", local_government_office:"行政施設", post_office:"郵便局", police:"警察署", fire_station:"消防署",
    hospital:"病院", pharmacy:"薬局", doctor:"医療機関",
    lodging:"宿泊施設", hotel:"ホテル", campground:"キャンプ場",
    stadium:"スタジアム", gym:"スポーツ施設", spa:"スパ", beauty_salon:"美容室",
    school:"学校", university:"大学",
    bank:"銀行", atm:"ATM",
    natural_feature:"自然・景観", landmark:"ランドマーク",
    place:"場所", /* CATFIX_V1 */
    association_or_organization:"団体・施設", historical_landmark:"史跡", historical_place:"史跡", rest_stop:"休憩所", visitor_center:"観光案内所",
    cultural_landmark:"文化施設", cultural_center:"文化施設", performing_arts_theater:"劇場", event_venue:"イベント会場", convention_center:"会議・展示場",
    community_center:"公民館", government_office:"行政施設", monument:"記念碑", sculpture:"彫刻", castle:"城", national_park:"国立公園", hiking_area:"ハイキングエリア",
    ferry_terminal:"フェリーターミナル", bus_stop:"バス停", gas_station:"ガソリンスタンド", roadside_station:"道の駅",
    hot_spring:"温泉", public_bath:"温泉・銭湯", sports_complex:"スポーツ施設", wildlife_park:"動物園", garden:"庭園", observation_deck:"展望台", market:"市場",
  },
  en: {
    tourist_information_center:"Tourist Information", point_of_interest:"Point of Interest", establishment:"Establishment",
    premise:"Facility", subpremise:"Facility", store:"Store", shopping_mall:"Shopping Mall", department_store:"Department Store",
    supermarket:"Supermarket", convenience_store:"Convenience Store", clothing_store:"Clothing Store", book_store:"Bookstore",
    restaurant:"Restaurant", cafe:"Cafe", bakery:"Bakery", bar:"Bar", food:"Restaurant",
    museum:"Museum", art_gallery:"Art Gallery", library:"Library", park:"Park", zoo:"Zoo", aquarium:"Aquarium",
    amusement_park:"Amusement Park", tourist_attraction:"Tourist Attraction", place_of_worship:"Place of Worship", shrine:"Shrine", temple:"Temple",
    church:"Church", hindu_temple:"Hindu Temple", mosque:"Mosque",
    train_station:"Station", transit_station:"Station", subway_station:"Station", bus_station:"Bus Stop", light_rail_station:"Station",
    airport:"Airport", parking:"Parking",
    city_hall:"City Hall", local_government_office:"Government Office", post_office:"Post Office", police:"Police Station", fire_station:"Fire Station",
    hospital:"Hospital", pharmacy:"Pharmacy", doctor:"Medical Clinic",
    lodging:"Lodging", hotel:"Hotel", campground:"Campground",
    stadium:"Stadium", gym:"Sports Facility", spa:"Spa", beauty_salon:"Beauty Salon",
    school:"School", university:"University",
    bank:"Bank", atm:"ATM",
    natural_feature:"Natural Feature", landmark:"Landmark",
    place:"Place", /* CATFIX_V1 */
    association_or_organization:"Organization", historical_landmark:"Historic Site", historical_place:"Historic Site", rest_stop:"Rest Stop", visitor_center:"Visitor Center",
    cultural_landmark:"Cultural Site", cultural_center:"Cultural Center", performing_arts_theater:"Theater", event_venue:"Event Venue", convention_center:"Convention Center",
    community_center:"Community Center", government_office:"Government Office", monument:"Monument", sculpture:"Sculpture", castle:"Castle", national_park:"National Park", hiking_area:"Hiking Area",
    ferry_terminal:"Ferry Terminal", bus_stop:"Bus Stop", gas_station:"Gas Station", roadside_station:"Roadside Station",
    hot_spring:"Hot Spring", public_bath:"Public Bath", sports_complex:"Sports Complex", wildlife_park:"Wildlife Park", garden:"Garden", observation_deck:"Observation Deck", market:"Market",
  },
  zh: {
    tourist_information_center:"旅游咨询处", point_of_interest:"景点", establishment:"设施",
    premise:"设施", subpremise:"设施", store:"商店", shopping_mall:"购物中心", department_store:"百货商店",
    supermarket:"超市", convenience_store:"便利店", clothing_store:"服装店", book_store:"书店",
    restaurant:"餐厅", cafe:"咖啡馆", bakery:"面包店", bar:"酒吧", food:"餐厅",
    museum:"博物馆", art_gallery:"美术馆", library:"图书馆", park:"公园", zoo:"动物园", aquarium:"水族馆",
    amusement_park:"游乐园", tourist_attraction:"旅游景点", place_of_worship:"寺社・教堂", shrine:"神社", temple:"寺庙",
    church:"教堂", hindu_temple:"印度教寺庙", mosque:"清真寺",
    train_station:"车站", transit_station:"车站", subway_station:"车站", bus_station:"公交车站", light_rail_station:"车站",
    airport:"机场", parking:"停车场",
    city_hall:"市政厅", local_government_office:"行政机构", post_office:"邮局", police:"警察局", fire_station:"消防局",
    hospital:"医院", pharmacy:"药店", doctor:"诊所",
    lodging:"住宿设施", hotel:"酒店", campground:"露营地",
    stadium:"体育场", gym:"运动设施", spa:"水疗中心", beauty_salon:"美容院",
    school:"学校", university:"大学",
    bank:"银行", atm:"ATM",
    natural_feature:"自然景观", landmark:"地标",
    place:"地点",
  },
};

// heightsパターン (左列・右列でずらす)
const LEFT_HEIGHTS  = [196, 160, 210, 150, 180, 200, 155, 175, 205, 165];
const RIGHT_HEIGHTS = [150, 200, 155, 195, 165, 145, 210, 160, 180, 190];

// 多言語UI辞書（ユーザー入力データは対象外。日本語がデフォルト/フォールバック）
const T = {
  guestUser:            { ja:"ゲスト", en:"Guest", zh:"游客" },
  loginRequired:        { ja:"ログインが必要です", en:"Please log in", zh:"请先登录" },
  saveFailed:            { ja:"保存に失敗しました", en:"Failed to save", zh:"保存失败" },
  checkinComplete:      { ja:"チェックイン完了！", en:"Checked in!", zh:"打卡完成！" },
  noCheckinRecords:      { ja:"チェックインの記録がありません", en:"No check-in records yet", zh:"暂无打卡记录" },
  confirmDeleteCheckin:  { ja:"削除しますか？", en:"Delete this?", zh:"要删除吗？" },
  reportPost:            { ja:"通報する", en:"Report", zh:"举报" },
  reportSent:            { ja:"通報しました", en:"Report sent", zh:"已举报" },
  confirmBlockUser:      { ja:"このユーザーをブロックしますか？", en:"Block this user?", zh:"要屏蔽这个用户吗？" },
  userBlocked:           { ja:"ブロックしました", en:"User blocked", zh:"已屏蔽" },
  blockUser:             { ja:"ブロックする", en:"Block user", zh:"屏蔽用户" },
  emptyMpTitle:          { ja:"最初のスタンプを残そう", en:"Leave your first stamp", zh:"留下第一个印章" },
  emptyMpSub:            { ja:"写真を撮って、場所と一緒に記録できます", en:"Take a photo and save it with the place.", zh:"拍张照片，连同地点一起记录。" },
  emptyMpBtn:            { ja:"チェックイン", en:"Check in", zh:"打卡" },
  shareBand:             { ja:"スタンプを記録・共有するアプリ", en:"Record and share your stamps", zh:"记录并分享你的印章" },
  shareBandBtn:          { ja:"入手", en:"Get", zh:"获取" },
  shareBtnFull:          { ja:"スタンプを記録・共有するアプリ『Stamps.』をダウンロード", en:"Get Stamps. — record and share your stamps", zh:"下载「Stamps.」记录并分享印章" },
  profHint:              { ja:"プロフィールを設定しよう", en:"Set up your profile", zh:"设置你的个人资料" },
  profHintBtn:           { ja:"設定する", en:"Set up", zh:"去设置" },
  profEditBtn:           { ja:"プロフィールを編集", en:"Edit profile", zh:"编辑资料" },
  noSpots:              { ja:"スポットがありません", en:"No spots", zh:"没有地点" },
  searchStampPlaceholder:{ ja:"Search Stamp / スタンプ検索", en:"Search Stamp", zh:"搜索印章" },
  filterAll:             { ja:"すべて", en:"All", zh:"全部" },
  filterSaved:          { ja:"保存済み", en:"Saved", zh:"已保存" },
  filterCheckedIn:      { ja:"チェックイン済み", en:"Checked in", zh:"已打卡" },
  checkinTip:            { ja:"ここからスタンプを記録できます", en:"Tap here to record a stamp", zh:"点这里记录印章" },
  loginFailed:           { ja:"ログインできませんでした。時間をおいてもう一度お試しください。", en:"Couldn't log in. Please try again later.", zh:"登录失败，请稍后再试。" },
  loginSheetCheckin:     { ja:"スタンプを記録するには\nログインが必要です", en:"Log in to record\nyour stamps", zh:"登录后即可\n记录印章" },
  loginSheetSave:        { ja:"スポットを保存するには\nログインが必要です", en:"Log in to save\nthis spot", zh:"登录后即可\n保存地点" },
  loginSheetSub:         { ja:"ログインすると、記録がずっと残ります", en:"Your records are kept for good", zh:"登录后，记录将一直保留" },
  loginBenefit1:         { ja:"記録がずっと残る", en:"Records are kept for good", zh:"记录永久保存" },
  loginBenefit2:         { ja:"機種変更しても引き継げる", en:"Carry over to a new phone", zh:"换手机也能继承" },
  loginBenefit3:         { ja:"行きたい場所を保存できる", en:"Save places you want to visit", zh:"保存想去的地点" },
  loginLater:            { ja:"あとで", en:"Not now", zh:"稍后" },
  checkinBtn:            { ja:"チェックイン", en:"Check in", zh:"打卡" },
  detailBtn:            { ja:"詳細", en:"Details", zh:"详情" },
  saveAction:            { ja:"保存する", en:"Save", zh:"保存" },
  savedSpotsHeader:      { ja:"保存済みスポット", en:"Saved Spots", zh:"已保存地点" },
  savedEmptyLine1:      { ja:"保存したスポットがここに表示されます", en:"Spots you save will appear here", zh:"已保存的地点会显示在这里" },
  savedEmptyLine2:      { ja:"ピンを選択してブックマークしましょう", en:"Tap a pin to bookmark it", zh:"点击图钉即可收藏" },
  myPageTitle:          { ja:"マイページ", en:"My Page", zh:"我的页面" },
  menuContactUs:         { ja:"お問い合わせ", en:"Contact Us", zh:"联系我们" },
  menuReportBug:         { ja:"不具合を報告", en:"Report Bug", zh:"报告问题" },
  menuReview:            { ja:"App Storeで評価する", en:"Rate on the App Store", zh:"在 App Store 评分" },
  menuFeedback:          { ja:"ご意見・使いにくい点を送る", en:"Send feedback", zh:"发送意见反馈" }, // FEEDBACK_V1
  fbTitle:               { ja:"ご意見を送る", en:"Send feedback", zh:"发送意见" },
  fbLead:                { ja:"使いにくいところ、困ったこと、こうなったらいいなを教えてください。", en:"Tell us what's hard to use, what went wrong, or what you'd like to see.", zh:"请告诉我们不好用的地方、遇到的问题或希望的改进。" },
  fbCat1:                { ja:"使いにくい", en:"Hard to use", zh:"不好用" },
  fbCat2:                { ja:"不具合", en:"Bug", zh:"问题" },
  fbCat3:                { ja:"こうしてほしい", en:"Request", zh:"希望改进" },
  fbCat4:                { ja:"その他", en:"Other", zh:"其他" },
  fbPlaceholder:         { ja:"どの画面で、どこが使いにくかったですか？", en:"Which screen, and what was hard to use?", zh:"在哪个页面，哪里不好用？" },
  fbNote:                { ja:"アカウントと端末の情報が、あわせて送られます。", en:"Your account and device info are sent with this.", zh:"账号和设备信息会一并发送。" },
  fbSend:                { ja:"送信", en:"Send", zh:"发送" },
  fbThanks:              { ja:"送信しました。ありがとうございます", en:"Sent. Thank you!", zh:"已发送，谢谢！" },
  fbFail:                { ja:"送信できませんでした。もう一度お試しください", en:"Couldn't send. Please try again.", zh:"发送失败，请重试" },
  fbEmpty:               { ja:"内容を入力してください", en:"Enter your feedback", zh:"请输入内容" },
  menuAbout:             { ja:"Stamps.について", en:"About Stamps.", zh:"关于 Stamps." },
  menuPrivacy:           { ja:"プライバシーポリシー", en:"Privacy Policy", zh:"隐私政策" },
  menuLogout:            { ja:"ログアウト", en:"Log out", zh:"退出登录" },
  menuDeleteAccount:     { ja:"アカウント削除", en:"Delete Account", zh:"删除账户" },
  menuTerms:             { ja:"利用規約", en:"Terms of Use", zh:"使用条款" },
  menuVersion:           { ja:"バージョン", en:"Version", zh:"版本" },
  tagAll:                { ja:"すべて", en:"All", zh:"全部" },
  tagNew:                { ja:"新着", en:"New", zh:"最新" },
  tagLimited:            { ja:"期間限定", en:"Limited", zh:"限定" },
  tagStation:            { ja:"駅", en:"Station", zh:"车站" },
  tagCastle:             { ja:"城", en:"Castle", zh:"城堡" },
  tagMuseum:             { ja:"博物館", en:"Museum", zh:"博物馆" },
  tagPark:               { ja:"公園", en:"Park", zh:"公园" },
  tagChiyoda:            { ja:"千代田区", en:"Chiyoda", zh:"千代田区" },
  tagHakodate:           { ja:"函館", en:"Hakodate", zh:"函馆" },
  tagShibuya:            { ja:"渋谷", en:"Shibuya", zh:"涩谷" },
  tagTaito:              { ja:"台東区", en:"Taito", zh:"台东区" },
  tagKanazawa:           { ja:"金沢", en:"Kanazawa", zh:"金泽" },
  menuBlocked:           { ja:"ブロックしたユーザー", en:"Blocked users", zh:"已屏蔽的用户" },
  blockedEmpty:          { ja:"ブロックしているユーザーはいません", en:"No blocked users", zh:"没有已屏蔽的用户" },
  blockedHint:           { ja:"解除すると、そのユーザーの投稿がまた表示されます", en:"Unblock to see their posts again", zh:"解除后将再次显示其帖子" },
  unblockBtn:            { ja:"解除", en:"Unblock", zh:"解除" },
  unblocked:             { ja:"ブロックを解除しました", en:"Unblocked", zh:"已解除屏蔽" },
  routeBtn:              { ja:"ルート", en:"Route", zh:"路线" },
  routeWalk:             { ja:"徒歩", en:"Walk", zh:"步行" },
  routeMin:              { ja:"分", en:" min", zh:"分钟" },
  routeChoose:           { ja:"経路を開くアプリ", en:"Open route in", zh:"选择地图应用" },
  routeApple:            { ja:"Appleマップ", en:"Apple Maps", zh:"Apple 地图" },
  routeGoogle:           { ja:"Googleマップ", en:"Google Maps", zh:"Google 地图" },
  routeCancel:           { ja:"キャンセル", en:"Cancel", zh:"取消" },
  routeOpenMaps:         { ja:"マップアプリで開く", en:"Open in Maps", zh:"在地图应用中打开" },
  routeNoLoc:            { ja:"現在地を取得できません。位置情報を許可してください", en:"Can't get your location. Please allow location access", zh:"无法获取当前位置，请允许定位" },
  routeFar:              { ja:"遠い場所です。マップアプリで確認してください", en:"Far away. Check in the Maps app", zh:"距离较远，请在地图应用中查看" },
  routeFail:             { ja:"ルートを取得できませんでした", en:"Couldn't get the route", zh:"无法获取路线" },
  menuAccount:           { ja:"アカウント", en:"Account", zh:"账户" },
  menuProfile:           { ja:"プロフィール編集", en:"Edit Profile", zh:"编辑资料" },
  menuLike:              { ja:"いいね", en:"Like", zh:"喜欢" },
  menuSupport:           { ja:"サポート", en:"Support", zh:"支持" },
  menuAboutSection:      { ja:"このアプリについて", en:"About", zh:"关于" },
  loginDescription:      { ja:"マイページにログインすると、スタンプのチェックイン記録や共有、整理ができます。", en:"Log in to record, share, and organize your stamp check-ins.", zh:"登录后即可记录、分享和整理您的印章打卡。" },
  loginWithGoogle:      { ja:"Googleでログイン", en:"Log in with Google", zh:"使用Google登录" },
  loginWithApple:       { ja:"Appleでログイン", en:"Log in with Apple", zh:"使用Apple登录" },
  loginWithEmail:       { ja:"メールアドレスでログイン", en:"Email address", zh:"邮箱登录" },
  emailPlaceholder:     { ja:"メールアドレス", en:"Email address", zh:"邮箱地址" },
  emailSent:            { ja:"6桁のコードをメールに送信しました。", en:"We sent a 6-digit code to your email.", zh:"已向您的邮箱发送6位验证码。" },
  otpPlaceholder:       { ja:"メールのコードを入力", en:"Enter the code from your email", zh:"输入邮件中的验证码" },
  otpVerify:            { ja:"確認する", en:"Verify", zh:"验证" },
  otpError:             { ja:"コードが正しくありません", en:"Invalid code", zh:"验证码错误" },
  logout:                { ja:"ログアウト", en:"Log out", zh:"退出登录" },
  confirmDeleteFolder:  { ja:"このフォルダを削除しますか？", en:"Delete this folder?", zh:"要删除这个文件夹吗？" },
  folderDeleted:        { ja:"フォルダを削除しました", en:"Folder deleted", zh:"文件夹已删除" },
  delete:                { ja:"削除", en:"Delete", zh:"删除" },
  latestInfoPlaceholder:{ ja:"最新情報", en:"Latest update", zh:"最新动态" },
  firstCheckinMessage:  { ja:"このスポットの情報を教えてください（任意）", en:"Tell us about this spot (optional)", zh:"请告诉我们这个地点的信息（可选）" },
  hoursLabel:            { ja:"備考", en:"Note", zh:"备注" }, // SPOTNOTE_V1
  hoursPlaceholder:      { ja:"例：受付時間、窓口の場所など", en:"e.g. Hours, where to ask", zh:"例如：受理时间、窗口位置" },
  stampLocationLabel:    { ja:"スタンプ設置場所", en:"Stamp location", zh:"印章放置位置" },
  stampLocationPlaceholder:{ ja:"例：入口入って左側", en:"e.g. Left side after entrance", zh:"例如：入口进去左侧" },
  limitedTimeLabel:      { ja:"期間限定", en:"Limited time", zh:"限定期间" },
  visibilityLabel:      { ja:"公開範囲", en:"Visibility", zh:"公开范围" },
  makePublic:            { ja:"公開する", en:"Public", zh:"公开" },
  onlyMe:                { ja:"自分だけ", en:"Only me", zh:"仅自己" },
  fabCheckin:           { ja:"チェックイン", en:"Check in", zh:"打卡" }, // SPOTADD_V1
  fabAddInfo:           { ja:"スタンプ情報を追加", en:"Add stamp info", zh:"添加印章信息" },
  spotInfoUpdated:      { ja:"スポット情報を更新しました", en:"Spot info updated", zh:"地点信息已更新" },
  submitting:            { ja:"送信中...", en:"Submitting...", zh:"提交中..." },
  createdOn:            { ja:"{date}に作成", en:"Created {date}", zh:"创建于{date}" },
  checkinRecordsTitle:  { ja:"チェックイン記録", en:"Check-in Record", zh:"打卡记录" },
  confirmDeleteCheckinRecord:{ ja:"このチェックインを削除しますか？", en:"Delete this check-in?", zh:"要删除这次打卡吗？" },
  deletedToast:          { ja:"削除しました", en:"Deleted", zh:"已删除" },
  tbd:                  { ja:"未定", en:"TBD", zh:"待定" },
  backToMap:            { ja:"マップに戻る", en:"Back to map", zh:"返回地图" },
  searchPlaceholderStation:{ ja:"場所を検索（例：東京駅）", en:"Search a place (e.g. Tokyo Station)", zh:"搜索地点（例如：东京站）" },
  searching:            { ja:"検索中...", en:"Searching...", zh:"搜索中..." },
  notFound:              { ja:"見つかりませんでした", en:"No results found", zh:"未找到结果" },
  gettingLocation:      { ja:"📍 現在地を取得中...", en:"📍 Getting your location...", zh:"📍 正在获取当前位置..." },
  nearbyLabel:          { ja:"📍 近く（1km以内）", en:"📍 Nearby (within 1km)", zh:"📍 附近（1公里内）" },
  otherSpots:            { ja:"その他のスポット", en:"Other spots", zh:"其他地点" },
  allSpots:              { ja:"すべてのスポット", en:"All spots", zh:"全部地点" },
  selectSpotTitle:      { ja:"スポットを選択", en:"Select a spot", zh:"选择地点" },
  searchPlaceholderTower:{ ja:"場所を検索（例：東京タワー）", en:"Search a place (e.g. Tokyo Tower)", zh:"搜索地点（例如：东京塔）" },
  searchBySpotOrAddress:{ ja:"スポット名や住所で検索してください", en:"Search by spot name or address", zh:"请输入地点名称或地址进行搜索" },
  editProfileTitle:      { ja:"プロフィール編集", en:"Edit Profile", zh:"编辑资料" },
  profileSaved:          { ja:"保存しました", en:"Saved", zh:"已保存" },
  saveBtn:              { ja:"保存", en:"Save", zh:"保存" },
  changePhoto:          { ja:"写真を変更", en:"Change photo", zh:"更换照片" },
  feedAll:              { ja:"みんな", en:"Everyone", zh:"大家" },
  feedMine:             { ja:"自分", en:"Mine", zh:"我的" },
  feedMore:             { ja:"もっと見る", en:"Load more", zh:"加载更多" },
  feedGuestMore:        { ja:"ログインして続きを見る", en:"Log in to see more", zh:"登录后查看更多" },
  loginSheetFeed:       { ja:"続きを見るには\nログインが必要です", en:"Log in to see\nmore posts", zh:"登录后即可\n查看更多" },
  loginSheetReport:     { ja:"通報するには\nログインが必要です", en:"Log in to\nreport a post", zh:"登录后即可\n举报" },
  scanBtn:              { ja:"スキャン", en:"Scan", zh:"扫描" },
  scanTitle:            { ja:"スキャン", en:"Scan", zh:"扫描" },
  scanHint:             { ja:"スタンプの範囲を枠で囲んでください", en:"Frame the stamp", zh:"请框住印章" },
  scanNext:             { ja:"切り抜く", en:"Cut out", zh:"抠图" },
  scanResult:           { ja:"切り抜き結果", en:"Result", zh:"抠图结果" },
  scanNote:             { ja:"紙の色を透明にして、インクだけを残します", en:"Paper becomes transparent; only the ink stays", zh:"纸张变透明，仅保留墨迹" },
  scanUse:              { ja:"この画像を使う", en:"Use this image", zh:"使用此图片" },
  scanRetake:           { ja:"撮り直す", en:"Retake", zh:"重拍" },
  scanCancel:           { ja:"キャンセル", en:"Cancel", zh:"取消" },
  scanBgT:              { ja:"透明", en:"None", zh:"透明" },
  scanBgW:              { ja:"白", en:"White", zh:"白" },
  scanBgC:              { ja:"クリーム", en:"Cream", zh:"米色" },
  scanBgG:              { ja:"グレー", en:"Gray", zh:"灰" },
  scanBgB:              { ja:"黒", en:"Black", zh:"黑" },
  scanTabAngle:         { ja:"角度", en:"Angle", zh:"角度" },
  scanTabPersp:         { ja:"奥行き", en:"Depth", zh:"透视" },
  scanTabErase:         { ja:"消しゴム", en:"Eraser", zh:"橡皮" },
  scanTabBg:            { ja:"背景", en:"Background", zh:"背景" },
  scanVert:             { ja:"上下", en:"Vertical", zh:"上下" },
  scanHorz:             { ja:"左右", en:"Horizontal", zh:"左右" },
  scanToolErase:        { ja:"消す", en:"Erase", zh:"擦除" },
  scanToolRestore:      { ja:"復元", en:"Restore", zh:"恢复" },
  scanTabShadow:        { ja:"影を消す", en:"Shadow", zh:"去阴影" },
  scanHintShadow:       { ja:"大きいほど薄い影も消えます", en:"Higher removes fainter shadows (and faint ink)", zh:"数值越大越能去除浅阴影（浅墨迹也易消失）" },
  scanUndo:             { ja:"1つ戻る", en:"Undo", zh:"撤销" },
  scanReset:            { ja:"消した所をすべて戻す", en:"Restore all", zh:"全部恢复" },
  scanBrush:            { ja:"太さ", en:"Size", zh:"粗细" },
  scanHintGeo:          { ja:"※消しゴムは最後に。角度・奥行きを変えると消した跡はリセットされます", en:"Use the eraser last; changing angle/depth resets erasing", zh:"请最后使用橡皮；调整角度/透视会重置擦除" },
  scanBgX:              { ja:"自由", en:"Custom", zh:"自选" },
  qcPlacePh:            { ja:"場所を選ぶ（あとでもOK）", en:"Choose a place (or later)", zh:"选择地点（可稍后）" },
  qcChange:             { ja:"変更", en:"Change", zh:"更改" },
  qcAuto:               { ja:"現在地から自動で入れました", en:"Filled in from your location", zh:"已根据当前位置自动填入" },
  qcLoc:                { ja:"設置場所（任意）", en:"Where in the station (optional)", zh:"放置位置（可选）" },
  qcEmpty:              { ja:"写真かメモを入れてください", en:"Add a photo or a note", zh:"请添加照片或备注" },
  placeUnset:           { ja:"場所未設定", en:"No place set", zh:"未设置地点" },
  placeSet:             { ja:"設定する", en:"Set place", zh:"设置" },
  placeSetDone:         { ja:"場所を設定しました", en:"Place set", zh:"已设置地点" },
  scanHintAuto:         { ja:"スタンプを自動で囲みました。ずれていれば調整してください", en:"Stamp framed automatically. Adjust if needed", zh:"已自动框选印章，如有偏差请调整" },
  mpAll:                { ja:"All", en:"All", zh:"全部" },
  mpFolders:            { ja:"Folders", en:"Folders", zh:"文件夹" },
  mpBook:               { ja:"Atlas", en:"Atlas", zh:"Atlas" }, // ATLAS_V1
  bookShuffle:          { ja:"シャッフル", en:"Shuffle", zh:"重新排列" },
  bookEmpty:            { ja:"場所つきの写真を投稿すると、ここに地図の位置関係で並びます", en:"Posts with a place and photo will appear here, arranged by location", zh:"发布带地点的照片后会按地图位置排列" },
  bookHint:             { ja:"ピンチで拡大・ドラッグで移動", en:"Pinch to zoom, drag to move", zh:"双指缩放、拖动移动" },
  bookHidden:           { ja:"場所未設定の投稿は表示されません", en:"Posts without a place are hidden", zh:"未设置地点的帖子不显示" },
  bookDelete:           { ja:"このページを削除", en:"Delete this page", zh:"删除此页" },
  bookDelConfirm:       { ja:"このページを削除しますか？", en:"Delete this page?", zh:"删除此页？" },
  feedEmpty:            { ja:"まだ投稿がありません", en:"No posts yet", zh:"暂无帖子" },
  cropTitle:            { ja:"アイコンの位置を調整", en:"Adjust photo", zh:"调整头像" },
  cropApply:            { ja:"完了", en:"Done", zh:"完成" },
  cropCancel:           { ja:"キャンセル", en:"Cancel", zh:"取消" },
  cropHint:             { ja:"ドラッグで移動・スライダーで拡大", en:"Drag to move, slide to zoom", zh:"拖动移动，滑动缩放" },
  namePlaceholder:      { ja:"名前を入力", en:"Enter your name", zh:"请输入姓名" },
  bioPlaceholder:        { ja:"自己紹介を入力", en:"Write a short bio", zh:"请输入个人简介" },
  handleInvalid:         { ja:"IDは半角英小文字・数字・_ の3〜20文字で入力してください", en:"ID must be 3-20 characters: a-z, 0-9, _", zh:"ID需为3-20位小写字母、数字或下划线" },
  handleTaken:           { ja:"このIDはすでに使われています", en:"This ID is already taken", zh:"该ID已被使用" },
  handleHint:            { ja:"半角英小文字・数字・_（3〜20文字）", en:"a-z, 0-9, _ (3-20 characters)", zh:"小写字母、数字、下划线（3-20位）" },
  shareProfile:          { ja:"プロフィールを共有", en:"Share profile", zh:"分享主页" },
  qrHint:                { ja:"カメラで読み取ると、プロフィールが開きます", en:"Scan with a camera to open this profile", zh:"用相机扫描即可打开主页" },
  shareLink:             { ja:"リンクを共有", en:"Share link", zh:"分享链接" },
  copyLink:              { ja:"リンクをコピー", en:"Copy link", zh:"复制链接" },
  linkCopied:            { ja:"リンクをコピーしました", en:"Link copied", zh:"链接已复制" },
  setHandleFirst:        { ja:"先にユーザーIDを設定してください", en:"Set your user ID first", zh:"请先设置用户ID" },
  edit:                  { ja:"編集", en:"Edit", zh:"编辑" },
  selectFolderTitle:    { ja:"フォルダを選択", en:"Select a folder", zh:"选择文件夹" },
  noFolders:            { ja:"フォルダがありません", en:"No folders yet", zh:"暂无文件夹" },
  addedToFolder:        { ja:"「{name}」に追加しました", en:"Added to \"{name}\"", zh:"已添加到「{name}」" },
  createNewFolder:      { ja:"＋ 新しいフォルダを作成", en:"+ Create new folder", zh:"＋ 创建新文件夹" },
  editFolderTitle:      { ja:"フォルダを編集", en:"Edit folder", zh:"编辑文件夹" },
  newFolderTitle:        { ja:"新しいフォルダを作成", en:"Create new folder", zh:"创建新文件夹" },
  folderNamePlaceholder:{ ja:"フォルダ名を入力...", en:"Enter folder name...", zh:"请输入文件夹名称..." },
  selectCheckinsForFolder:{ ja:"チェックインを選択してフォルダに追加", en:"Select check-ins to add to this folder", zh:"选择要添加到文件夹的打卡记录" },
  cancel:                { ja:"キャンセル", en:"Cancel", zh:"取消" },
  createAction:          { ja:"作成する", en:"Create", zh:"创建" },
  viewMore:              { ja:"もっと見る（{count}件）", en:"View more ({count})", zh:"查看更多（{count}）" },
  close:                { ja:"閉じる", en:"Close", zh:"收起" },
  commentsLabel:         { ja:"コメント", en:"Comments", zh:"评论" }, // DETAILSHEET_V1
  postsLabel:            { ja:"投稿", en:"Posts", zh:"帖子" },
  noPostsYet:            { ja:"まだ投稿がありません", en:"No posts yet", zh:"暂无帖子" },
  startCheckinPrompt:    { ja:"最初にチェックインしてみましょう！", en:"Be the first to check in!", zh:"快来抢先打卡吧！" },
  checkinHere:          { ja:"チェックインする", en:"Check in", zh:"去打卡" },
  editSpotInfo:          { ja:"スポット情報を修正する", en:"Edit spot info", zh:"修改地点信息" },
};

const MOCK_FEED = [
  { id:101, name:"Shibuya Chikamichi Info",     nameJa:"渋谷ちかみち総合インフォメーション", hasImg:true,  emoji:"🏮", color:"#E1F5EE", category:"観光" },
  { id:102, name:"JR Shibuya Station",          nameJa:"JR渋谷駅",                           hasImg:false, emoji:"🚉", color:"#EBF0F5", category:"駅スタンプ" },
  { id:103, name:"Shibuya Hikarie",             nameJa:"渋谷ヒカリエ",                       hasImg:false, emoji:"🏬", color:"#F5F0EB", category:"商業施設" },
  { id:104, name:"Daikanyama Tsutaya Books",    nameJa:"代官山蔦屋書店",                     hasImg:true,  emoji:"📚", color:"#EBF5E1", category:"書店" },
  { id:105, name:"Shibuya Scramble Square",     nameJa:"渋谷スクランブルスクエア",           hasImg:false, emoji:"🌆", color:"#F0EBF5", category:"商業施設" },
  { id:106, name:"Shibuya Park",                nameJa:"渋谷公園",                           hasImg:true,  emoji:"🌳", color:"#E1F5E1", category:"公園" },
  { id:107, name:"Shibuya Mark City",           nameJa:"渋谷マークシティ",                   hasImg:false, emoji:"🏢", color:"#F5EBE1", category:"商業施設" },
  { id:108, name:"Shibuya Fukuras",             nameJa:"渋谷フクラス",                       hasImg:true,  emoji:"🏙️", color:"#EBF0F5", category:"観光" },
  { id:109, name:"Shibuya East Exit Plaza",     nameJa:"渋谷駅東口広場",                     hasImg:false, emoji:"🗺️", color:"#F5F5E1", category:"駅スタンプ" },
  { id:110, name:"Shibuya Stream",              nameJa:"渋谷ストリーム",                     hasImg:true,  emoji:"💧", color:"#E1EBF5", category:"観光" },
  { id:111, name:"Shibuya Bridge",              nameJa:"渋谷ブリッジ",                       hasImg:false, emoji:"🌉", color:"#F5E1EB", category:"観光" },
  { id:112, name:"Shibuya OPA",                 nameJa:"渋谷オーパ",                         hasImg:true,  emoji:"🛍️", color:"#F5F0E1", category:"商業施設" },
  { id:113, name:"Daikanyama Address",          nameJa:"代官山アドレス",                     hasImg:false, emoji:"🏘️", color:"#E1F5F0", category:"商業施設" },
  { id:114, name:"Ebisu Garden Place",          nameJa:"恵比寿ガーデンプレイス",             hasImg:true,  emoji:"🌹", color:"#F5E1F0", category:"美術館" },
  { id:115, name:"Nakameguro Station",          nameJa:"中目黒駅",                           hasImg:false, emoji:"🚆", color:"#EBF5F5", category:"駅スタンプ" },
  { id:116, name:"Shibuya Tourist Info",        nameJa:"渋谷区観光案内所",                   hasImg:true,  emoji:"ℹ️",  color:"#F5EBEB", category:"観光" },
];

// ホットなトレンドタグ（実際はサーバーから取得するイメージ）
const CATEGORIES = [
  { key:"All",              label:"All",                  labelJa:"すべて",          type:"all" },
  { key:"Shibuya",          label:"#Shibuya",             labelJa:"渋谷",            type:"area" },
  { key:"コナンスタンプ",    label:"#ConanStamp",          labelJa:"コナンスタンプ",   type:"rally" },
  { key:"駅スタンプ",        label:"#EkiStamp",            labelJa:"駅スタンプ",      type:"category" },
  { key:"Tokyo",            label:"#Tokyo",               labelJa:"東京",            type:"area" },
  { key:"渋谷駅",            label:"#ShibuyaStation",      labelJa:"渋谷駅",          type:"spot" },
  { key:"Kyoto",            label:"#Kyoto",               labelJa:"京都",            type:"area" },
  { key:"公園",              label:"#Park",                labelJa:"公園",            type:"category" },
  { key:"Osaka",            label:"#Osaka",               labelJa:"大阪",            type:"area" },
  { key:"美術館",            label:"#Museum",              labelJa:"美術館",          type:"category" },
  { key:"Yokohama",         label:"#Yokohama",            labelJa:"横浜",            type:"area" },
  { key:"ドラえもんスタンプ", label:"#DoraemonStamp",       labelJa:"ドラえもんスタンプ", type:"rally" },
  { key:"Sapporo",          label:"#Sapporo",             labelJa:"札幌",            type:"area" },
  { key:"Fukuoka",          label:"#Fukuoka",             labelJa:"福岡",            type:"area" },
];

const RALLY_ITEMS = [
  { id:1, title:"コナンスタンプラリー2027", date:null },
  { id:2, title:"2025/11/17 (Mon)", date:"2025/11/17" },
];

const ARCHIVE_ITEMS = [
  { id:1, hasImg:true }, { id:2, hasImg:false }, { id:3, hasImg:false },
  { id:4, hasImg:false }, { id:5, hasImg:false }, { id:6, hasImg:false },
];

// ══════════════════════════════════════════════
// STYLES
// ══════════════════════════════════════════════
const S = `
@import url('https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;700&family=Noto+Sans+JP:wght@400;500;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --red:#E8452A; --red-dark:#C43520; --red-bg:#FEF0ED;
  --gray-50:#F7F7F5; --gray-100:#EBEBEB; --gray-200:#D8D8D5; --gray-400:#9B9B97;
  --gray-600:#616168; --gray-800:#2C2C2A;
  --white:#FBFBFB; /* BGTINT_V1 */ --text:#1A1A18; --text2:#616168; --text3:#9B9B97;
  --border:#E0DFDB;
  --r-sm:8px; --r-md:12px; --r-lg:16px;
  --sh-sm:0 1px 4px rgba(0,0,0,.06);
  --sh-md:0 4px 16px rgba(0,0,0,.10);
  --sh-lg:0 8px 32px rgba(0,0,0,.14);
}
body{font-family:'Public Sans','Noto Sans JP',sans-serif;background:#E8E8E4}

.frame{
  width:390px;height:844px;background:var(--white);
  margin:0 auto;position:relative;overflow:hidden;
  display:flex;flex-direction:column;
  border-radius:0;box-shadow:var(--sh-lg)
}
@media (min-width:601px){
  .frame{margin:0 0 0 68px}
}
@media (max-width:600px){
  .frame{width:100%;height:100dvh;box-shadow:none}
}
@media (min-width:601px){
  body{background:var(--white)}
  .fab{bottom:24px!important;right:24px!important}
  .fab-tip{bottom:98px!important;right:24px!important}
  .frame{width:calc(100vw - 68px);height:100dvh;box-shadow:none;margin:0 0 0 68px;overflow:visible}
  .bnav{
    left:0!important;top:0;bottom:0;right:auto;
    width:68px!important;transform:none!important;
    flex-direction:column;justify-content:flex-start;
    border-top:none!important;border-right:1px solid var(--border);
    padding:16px 0;gap:8px;align-items:center;
    justify-content:flex-start;width:68px!important;
    background:var(--white)!important;
    border-radius:0!important;box-shadow:none!important;
    -webkit-backdrop-filter:none!important;backdrop-filter:none!important;
    bottom:0!important
  }
  .nbtn{width:52px;height:44px;border-radius:12px;font-size:0px;padding:0;display:flex;align-items:center;justify-content:center;margin:0 auto}
  .nbtn.active{background:var(--gray-100)!important}
}

/* ── NAV ── */
.bnav{
  position:fixed;bottom:calc(12px + env(safe-area-inset-bottom));left:50%;transform:translateX(calc(-50% - 36px)); /* NAVFAB_V1 */
  width:calc(min(358px, 100% - 32px) - 72px);
  display:flex;align-items:center;
  background:rgba(255,255,255,.55);
  -webkit-backdrop-filter:blur(22px) saturate(180%);
  backdrop-filter:blur(22px) saturate(180%);
  border:1px solid rgba(255,255,255,.75);
  border-radius:999px;
  box-shadow:0 8px 28px rgba(0,0,0,.14), inset 0 1px 0 rgba(255,255,255,.9);
  padding:6px;z-index:999
}
.nbtn{
  flex:1;display:flex;flex-direction:column;align-items:center;
  gap:0;cursor:pointer;background:none;border:none;
  color:var(--text3);font-size:11px;font-family:inherit;transition:color .2s, background .2s;
  padding:6px 0;border-radius:999px
}
.nbtn.active{color:var(--red);background:rgba(255,255,255,.7)}
.nbtn-icon{width:24px;height:24px;margin-bottom:4px}
.bnav{transition:transform .2s,width .2s,translate .3s cubic-bezier(.4,0,.2,1),opacity .25s} /* NAVCENTER_V1 */
.bnav.nav-full{transform:translateX(-50%);width:min(358px,calc(100% - 32px))}
.bnav.nav-away{/* NAVAWAY_V1 */translate:0 180%;opacity:0;pointer-events:none;transition:translate .3s cubic-bezier(.4,0,.2,1),opacity .25s} /* SAVEDPOP_V2 */
.bnav{transform-origin:50% 100%;transition:transform .25s cubic-bezier(.4,0,.2,1),width .2s,opacity .25s} /* NAVSHRINK_V1 */
.bnav.nav-small{transform:translateX(calc(-50% - 36px)) scale(.78);opacity:.85}
.bnav.nav-full.nav-small{transform:translateX(-50%) scale(.78)}
.fab{transform-origin:100% 100%;transition:transform .25s cubic-bezier(.4,0,.2,1),opacity .25s}
.fab.fab-small{transform:scale(.78);opacity:.85}
.bnav{transform-origin:calc(min(358px,100vw - 32px) / 2) 100%} /* NAVSHRINK_V2 */
.bnav.nav-full{transform-origin:50% 100%}
.fab{transform-origin:calc(62px - min(358px,100vw - 32px) / 2) calc(100% + 1px)}
.bnav .nbtn{justify-content:center;min-height:46px} /* NAVNOLABEL_V1 NAVHEIGHT_V1 */
.bnav .nbtn-icon{margin-bottom:0}
.bnav .nbtn svg{width:27px;height:27px} /* NAVICON_V1 */
.list-panel{scrollbar-width:none;-ms-overflow-style:none}
.list-panel::-webkit-scrollbar{display:none}

@keyframes pulse{
  0%{transform:scale(1);opacity:0.25}
  70%{transform:scale(2.5);opacity:0}
  100%{transform:scale(2.5);opacity:0}
}
@keyframes slideInRight{
  from{transform:translateX(100%);opacity:0.5}
  to{transform:translateX(0);opacity:1}
}
/* ── SEARCH BAR ── */
.sbar{
  position:absolute;top:16px;left:16px;right:16px;z-index:20;
  display:flex;align-items:center;gap:10px;
  background:var(--white);border-radius:12px;
  padding:10px 14px;box-shadow:var(--sh-md)
}
.sbar input{
  border:none;background:none;flex:1;font-size:16px;
  font-family:inherit;color:var(--text);outline:none
}
.sbar input::placeholder{color:var(--text3)}
@keyframes msIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}

/* ── FAB ── */
/* Stamp update badge */
.stamp-updater{
  display:flex;align-items:center;gap:6px;
  padding:8px 12px;
  background:var(--gray-50);border-radius:8px;
  margin-top:8px
}
.stamp-updater-avatar{
  width:24px;height:24px;border-radius:50%;
  background:var(--gray-200);flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
  font-size:11px;color:var(--text2);font-weight:700
}
.stamp-updater-info{flex:1;min-width:0}
.stamp-updater-name{font-size:12px;font-weight:500;color:var(--text)}
.stamp-updater-date{font-size:11px;color:var(--text3);margin-top:1px}

.stamp-update-badge{
  display:inline-flex;align-items:center;gap:4px;
  padding:3px 8px;border-radius:20px;
  background:#FFF8E1;color:#F57F17;
  font-size:11px;font-weight:700;
  border:1px solid #E8452A
}
.pin-update-dot{
  position:absolute;top:-3px;right:-3px;
  width:10px;height:10px;border-radius:50%;
  background:#E8452A;border:2px solid #fff;
  z-index:2
}
.map-filter-btn-update{
  position:relative
}

/* Bookmark */
.bookmark-btn{
  background:none;border:none;cursor:pointer;
  padding:4px;display:flex;align-items:center;justify-content:center;
  transition:transform .15s
}
.bookmark-btn:active{transform:scale(.85)}
@keyframes bmPop{0%{transform:scale(1)}40%{transform:scale(1.4)}100%{transform:scale(1)}} /* SAVEPOP_V1 */
.bm-pop{animation:bmPop .4s cubic-bezier(.3,1.4,.5,1);transform-box:fill-box;transform-origin:center}
@keyframes csPad{from{padding-top:0;padding-bottom:0}} /* FEEDFOLD_V4 */
@keyframes csDet{from{grid-template-rows:0fr;opacity:0}}
@keyframes csFade{from{opacity:0}}
@keyframes chainIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}} /* FEEDFOLD_V2 */
.map-filter-bar{
  position:absolute;top:72px;left:0;right:0;
  display:flex;gap:6px;z-index:20;
  overflow-x:auto;scrollbar-width:none;
  flex-wrap:nowrap;
  padding:0 16px;
}
.map-filter-bar::-webkit-scrollbar{display:none}
.map-filter-bar{pointer-events:none}
.map-filter-bar .map-filter-btn{pointer-events:auto}
.map-filter-btn{
  padding:6px 14px;border-radius:20px;font-size:12px;
  font-family:inherit;border:none;cursor:pointer;
  background:var(--white);color:var(--text2);
  box-shadow:var(--sh-sm);transition:all .15s;white-space:nowrap;
  display:flex;align-items:center;gap:4px;font-weight:500
}
.map-filter-btn.on{background:#616168;color:#fff} /* COLORS_V1 */
.saved-panel{ /* SAVEDPANEL_V1 */
  position:absolute;bottom:0;left:0;right:0;
  background:var(--white);
  border-radius:var(--r-lg) var(--r-lg) 0 0;
  box-shadow:0 -4px 20px rgba(0,0,0,.12);
  max-height:min(560px,76vh);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-bottom:calc(24px + env(safe-area-inset-bottom));
  transform:translateY(0);transition:transform .3s cubic-bezier(.4,0,.2,1);z-index:29
}
.saved-panel.hidden{transform:translateY(110%)}
.saved-grab{width:34px;height:4px;border-radius:2px;background:#D8D8D5;margin:0 auto 10px;cursor:pointer}
.saved-panel-hd{
  display:block;
  padding:10px 16px 10px;
  position:sticky;top:0;background:var(--white);z-index:5
}
.saved-panel-hd h3{font-size:13px;font-weight:500;color:var(--text2)}
.saved-panel-close{background:none;border:none;cursor:pointer;color:var(--text3);font-size:20px}
.saved-item{
  display:flex;align-items:center;gap:12px;
  padding:12px 16px;border-bottom:1px solid var(--gray-50);
  cursor:pointer;transition:background .15s
}
.saved-item:active{background:var(--gray-50)}
.saved-item-icon{
  width:40px;height:40px;border-radius:8px;
  background:#ECECEA;flex-shrink:0;
  display:flex;align-items:center;justify-content:center;font-size:18px
}
.saved-item-info{flex:1;min-width:0}
.saved-item-info h4{font-size:13px;font-weight:500;color:var(--text);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.saved-item-info p{font-size:11px;color:var(--text2);margin-top:2px}
/* GREYPH_V1 */
.saved-empty{padding:32px 16px;text-align:center;color:var(--text3);font-size:13px}

.fab{
  position:fixed;bottom:calc(13px + env(safe-area-inset-bottom));right:calc(50% - min(358px, 100% - 32px) / 2);
  width:62px;height:62px;border-radius:50%;
  background:var(--red);color:var(--white);
  border:none;cursor:pointer;font-size:31px;
  display:flex;align-items:center;justify-content:center;
  line-height:1;padding:3px 0 4px 0;
  box-shadow:var(--sh-md);z-index:50;transition:transform .15s
}
.fab:active{transform:scale(.94)}
.fab-pop{position:fixed;z-index:1201;right:calc(50% - min(358px, 100% - 32px) / 2 + 26px);bottom:calc(13px + env(safe-area-inset-bottom) + 72px);background:#fff;border-radius:16px;box-shadow:0 4px 20px rgba(0,0,0,.22);width:176px} /* SPOTADD_V3 */
.fab-pop button{display:block;width:100%;text-align:left;padding:13px 16px;background:none;border:none;font-size:14px;font-weight:400;color:#1A1A18;cursor:pointer;font-family:inherit}
.fab-pop button+button{border-top:.5px solid #EBEBEB}
@media (min-width:601px){ .fab-pop{right:50px!important;bottom:96px!important} }
.fab-tip{
  position:fixed;bottom:calc(13px + 62px + 14px + env(safe-area-inset-bottom));right:calc(50% - min(358px, 100% - 32px) / 2);
  background:#1A1A18;color:#fff;font-size:13px;font-weight:500;padding:10px 14px;border-radius:12px;
  z-index:50;pointer-events:none;box-shadow:var(--sh-md);animation:tipfloat 2.4s ease-in-out infinite
}
.fab-tip::after{content:"";position:absolute;right:26px;bottom:-6px;width:12px;height:12px;background:#1A1A18;transform:rotate(45deg)}
@keyframes tipfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}

/* ══════ HOME ══════ */
.home-screen{flex:1;overflow-y:auto;padding-top:16px;padding-bottom:160px;background:var(--white);overscroll-behavior:contain}
.home-search{
  display:flex;align-items:center;gap:10px;margin:0;
  background:var(--white);padding:16px 16px 12px;
  position:sticky;top:0;z-index:10;border-bottom:1px solid var(--gray-50);
  box-sizing:border-box;width:100%;overflow:hidden
}
.home-search-box{
  display:flex;align-items:center;gap:8px;flex:1;
  background:var(--gray-50);border-radius:10px;padding:9px 12px;
  min-width:0;box-sizing:border-box
}
.home-search-box input{
  border:none;background:none;flex:1;font-size:14px;
  font-family:inherit;color:var(--text);outline:none
}
.home-search-box input::placeholder{color:var(--text3)}

.cats{
  display:flex;gap:4px;
  padding:10px 16px;
  overflow-x:auto;scrollbar-width:none;
  align-items:center
}
.cats::-webkit-scrollbar{display:none}
.cat-pill{
  padding:5px 12px;border-radius:20px;font-size:13px;
  font-family:inherit;border:none;
  background:none;cursor:pointer;color:var(--text2);white-space:nowrap;
  transition:all .15s;flex-shrink:0;font-weight:400
}
.cat-pill.on{background:#616168;color:#fff;padding:4px 12px 6px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:500}

/* Masonry-style 2-col grid — Figma: frame width 361px, centered */
.masonry-wrap{
  padding:8px 16px
}
.masonry{
  display:flex;
  gap:8px;
  align-items:flex-start
}
.masonry-col{
  display:flex;flex-direction:column;
  gap:24px;
  flex:1;min-width:0
}
.m-cell{
  cursor:pointer;
  display:flex;flex-direction:column;gap:8px
}
.m-cell-img{
  width:100%;
  border-radius:8px;
  overflow:hidden;
  background:var(--gray-100);
  flex-shrink:0
}
.m-cell-img img{
  width:100%;height:100%;object-fit:cover;display:block
}
.m-cell-label{
  font-size:11px;font-weight:400;
  color:var(--text2);
  line-height:1.4;
  padding:0;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis
}

/* ══════ MAP ══════ */
.map-screen{flex:1;position:relative;overflow:hidden;height:calc(844px - 68px)}
@media (min-width:601px){
  .map-screen{height:100dvh}
}
.map-canvas{position:absolute;inset:0;background:#E8EEF4}

.map-pin{
  position:absolute;transform:translate(-50%,-100%);
  cursor:pointer;transition:transform .15s;border:none;background:none;padding:0
}
.map-pin:hover{transform:translate(-50%,-112%)}
.pin-body{
  width:36px;height:42.478px;display:flex;align-items:flex-start;
  justify-content:center;position:relative
}
.pin-drop{
  width:36px;height:36px;border-radius:50% 50% 50% 0;
  transform:rotate(-45deg);
  display:flex;align-items:center;justify-content:center;
  border:2.5px solid var(--white);box-shadow:var(--sh-md)
}
.pin-drop.red{background:var(--red)}
.pin-inner{transform:rotate(45deg);color:#fff;display:flex;align-items:center;justify-content:center}

/* bottom sheet */
.bsheet{
  position:fixed;bottom:calc(90px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(390px,100%);
  display:flex;justify-content:center;
  z-index:60;padding:0 16px
}
.bsheet.hidden{display:none}
@keyframes bsheetIn{from{opacity:0;transform:translateY(24px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
.bsheet-card{animation:bsheetIn .28s cubic-bezier(.2,.8,.2,1)}
.bsheet.switching .bsheet-card:not(.closing){animation:none}
@keyframes bsheetOut{from{opacity:1;transform:translateY(0) scale(1)}to{opacity:0;transform:translateY(24px) scale(.97)}}
.bsheet-card.closing{animation:bsheetOut .2s ease-in forwards}
.bsheet-strip::-webkit-scrollbar{display:none}
.bsheet-card{
  width:361px;
  background:#FCFCFC;
  border-radius:8px;
  padding:16px 16px 16px;
  display:flex;flex-direction:column;
  gap:16px;
  box-shadow:var(--sh-md)
}
.bsheet-top{display:flex;gap:14px;align-items:flex-start}
.bsheet-thumb{
  width:72px;height:72px;border-radius:8px;
  background:#ECECEA;flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
  overflow:hidden;font-size:10px;color:var(--red)
}
.bsheet-info{flex:1;min-width:0;overflow:visible;width:0}
.bsheet-info h3{font-size:14px;font-weight:700;color:var(--text);line-height:1.4;word-break:break-all;white-space:normal;overflow-wrap:break-word}
.bsheet-info p{font-size:12px;color:var(--text2);margin-top:2px}
.checkin-count{display:flex;align-items:center;gap:4px;font-size:12px;color:#37383A;margin-top:4px}
.sheet-comment{font-size:12px;color:var(--text);line-height:1.5}
.sclose{
  background:#FCFCFC;border:none;
  cursor:pointer;color:var(--text3);font-size:18px;
  width:28px;height:28px;display:flex;align-items:center;justify-content:center;
  border-radius:50%;flex-shrink:0
}

/* ══════ OVERLAY ══════ */
.overlay{
  position:absolute;top:0;left:0;right:0;bottom:0;background:var(--white);
  z-index:200;overflow-y:auto;overflow-x:clip;-webkit-overflow-scrolling:touch;scroll-behavior:smooth;
  display:none
}
.overlay.open{display:flex;flex-direction:column;animation:ovSlideIn .28s ease-out;}
.overlay.open.closing{animation:ovSlideOut .22s ease-in forwards;}
.overlay.sd-sheet{top:12%;border-radius:20px 20px 0 0;box-shadow:0 -4px 20px rgba(0,0,0,.2)} /* DETAILSHEET_V1 */
.overlay.open.sd-sheet{animation:ciSlideUp .3s cubic-bezier(.2,.8,.2,1)}
.overlay.open.closing.sd-sheet{animation:ciSlideDown .22s ease-in forwards}
.overlay.sd-sheet::after{content:"";display:block;height:110px;flex-shrink:0}
@keyframes ovSlideOut{
  from{transform:translateX(0);opacity:1}
  to{transform:translateX(40px);opacity:0}
}
@keyframes ovSlideIn{
  from{transform:translateX(40px);opacity:0}
  to{transform:translateX(0);opacity:1}
}

.ov-maparea{height:160px;flex-shrink:0;background:#E8EEF4;position:relative;overflow:hidden}
.ov-sbar{
  position:absolute;top:12px;left:12px;right:12px;
  display:flex;align-items:center;gap:8px;
  background:var(--white);border-radius:10px;
  padding:8px 12px;box-shadow:var(--sh-sm)
}
.ov-sbar span{font-size:14px;color:var(--text3)}
.ov-back{
  position:absolute;top:10px;left:10px;background:none;
  border:none;cursor:pointer;color:var(--text2);font-size:22px;line-height:1
}

.ov-body{
  width:100%;max-width:393px;
  padding:0 16px 28px;
  display:flex;flex-direction:column;
  align-items:center;
  gap:12px;
  box-sizing:border-box;
  background:var(--white);
  border-radius:8px 8px 0 0;
}
.ov-name{font-size:18px;font-weight:700;color:var(--text);margin-top:40px}
.ov-sub{font-size:13px;color:var(--text2);margin-top:-8px}
.change-loc{font-size:12px;color:var(--red);margin-top:4px;cursor:pointer;display:block}

.input-card{
  background:var(--white);border:1px solid var(--border);
  border-radius:var(--r-md);padding:14px;margin-top:16px;
  box-sizing:border-box;width:100%
}
.input-card textarea{
  width:100%;border:none;background:none;resize:none;
  font-family:inherit;font-size:16px;color:var(--text);
  outline:none;min-height:60px;line-height:1.6
}
.input-card textarea::placeholder{color:var(--text3)}
.media-row{display:flex;gap:14px;margin-top:8px;padding-top:8px;border-top:1px solid var(--gray-50)}
.mbtn{
  background:none;border:none;cursor:pointer;color:var(--text2);
  display:flex;align-items:center;padding:4px;border-radius:6px;transition:background .15s
}
.mbtn:hover{background:var(--gray-50)}
.prev-wrap{margin-top:10px;position:relative;display:inline-block}
.prev-rm{
  position:absolute;top:-6px;right:-6px;
  width:18px;height:18px;background:#616168;
  color:#fff;border-radius:50%;border:none;cursor:pointer;
  font-size:11px;display:flex;align-items:center;justify-content:center
}

.limited-wrap{
  padding:14px 0;
}
.limited-toggle-row{
  display:flex;align-items:center;justify-content:space-between
}
.limited-toggle-row label{font-size:14px;color:var(--text);display:flex;align-items:center;gap:6px}
.limited-badge{flex-shrink:0;white-space:nowrap;/* BADGE_V1 */
  display:flex;align-items:center;justify-content:center;gap:10px;
  padding:4px 10px;border-radius:100px;
  background:rgba(240,240,240,0.85);color:#E65100;
  font-size:11px;font-weight:700;letter-spacing:.02em
}
.toggle-switch{
  position:relative;width:44px;height:26px;cursor:pointer
}
.toggle-switch input{opacity:0;width:0;height:0;position:absolute}
.toggle-track{
  position:absolute;inset:0;border-radius:13px;
  background:var(--gray-200);transition:background .2s
}
.toggle-switch input:checked + .toggle-track{background:var(--red)}
.toggle-thumb{
  position:absolute;top:3px;left:3px;
  width:20px;height:20px;border-radius:50%;
  background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);
  transition:transform .2s
}
.toggle-switch input:checked ~ .toggle-thumb{transform:translateX(18px)}
.limited-dates{
  display:grid;grid-template-columns:1fr 20px 1fr;align-items:end;gap:4px;background:var(--white);
  width:100%;box-sizing:border-box;margin-top:12px
}
.limited-date-field{display:flex;flex-direction:column;gap:4px;min-width:0;overflow:hidden}
.limited-date-label{font-size:11px;color:var(--text3);font-weight:500;letter-spacing:.03em}
.limited-date-input{
  border:1px solid var(--border);border-radius:8px;
  padding:8px 4px;font-size:16px;font-family:inherit;
  color:var(--text);outline:none;background:var(--white);
  transition:border-color .15s;width:100%;min-width:0;box-sizing:border-box
}
.limited-date-input:focus{border-color:var(--gray-400);background:var(--white)}
.limited-sep{color:var(--text3);font-size:13px;text-align:center;padding-bottom:10px}

.vis-row{
  display:flex;align-items:center;justify-content:space-between;
  padding:16px 0;
  box-sizing:border-box;width:100%
}
.vis-row label{font-size:14px;color:var(--text)}
.vis-tog{display:flex;border-radius:20px;overflow:hidden;border:1px solid var(--border)}
.vtbtn{
  padding:6px 16px;font-size:13px;border:none;cursor:pointer;
  font-family:inherit;background:none;color:var(--text2);transition:all .15s
}
.vtbtn.on{background:#616168;color:#fff}

.submit-btn{
  width:100%;padding:16px;background:#616168;color:#fff;
  border:none;border-radius:14px;font-size:16px;font-weight:700;
  font-family:inherit;cursor:pointer;margin-top:8px;letter-spacing:.05em;
  transition:opacity .15s
}
.submit-btn:active{opacity:.85}

.detail-meta{
  background:var(--gray-50);border-radius:var(--r-md);
  padding:14px;margin-top:20px;display:flex;flex-direction:column;gap:10px
}
.mrow{display:flex;align-items:flex-start;gap:10px;font-size:13px;color:var(--text2)}
.mic{color:var(--red);flex-shrink:0}

.reviews{margin-top:20px}
.rev-item{display:flex;gap:10px;padding:12px 0;border-bottom:1px solid var(--gray-50)}
.rev-av{
  width:32px;height:32px;border-radius:50%;
  background:var(--gray-100);flex-shrink:0;
  display:flex;align-items:center;justify-content:center;color:var(--text3)
}
.rev-body{flex:1}
.rev-user{font-size:12px;color:var(--text2);font-weight:500}
.rev-date{font-size:11px;color:var(--text3);margin-top:2px}
.rev-text{font-size:13px;color:var(--text);line-height:1.6}

.detail-hero{
  height:220px;
  border-radius:8px;
  display:flex;align-items:center;justify-content:center;
  font-size:13px;color:var(--text2);overflow:hidden;position:relative
}
.detail-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}

/* ══════ MYPAGE ══════ */
.mypage-screen{flex:1;overflow-y:auto;padding-bottom:120px;background:var(--white);height:calc(844px - 68px);position:relative /* MPSCROLL_V1 */}
.profile-hd{padding:88px 16px 0}
.prof-row{display:flex;align-items:center;gap:15px;align-self:stretch}
.avatar{
  width:56px;height:56px;border-radius:50%;
  background:var(--gray-100);border:1px solid var(--border);
  display:flex;align-items:center;justify-content:center;
  color:var(--text3);flex-shrink:0
}
.stats{display:flex;flex:1;justify-content:space-around}
.stat{text-align:center}
.snum{font-size:18px;font-weight:700;color:var(--text);display:block}
.slbl{font-size:11px;color:var(--text2)}
.prof-info{margin-top:14px;display:flex;flex-direction:row;align-items:flex-end;width:100%;padding:0}
.prof-name{font-size:20px;font-weight:700;color:var(--text)}
.prof-bio{font-size:13px;color:var(--text2);margin-top:4px;line-height:1.6}
.edit-btn{
  width:32px;height:32px;border-radius:50%;
  background:none;border:1px solid var(--border);
  cursor:pointer;color:var(--text2);
  display:flex;align-items:center;justify-content:center;
  flex-shrink:0
}

/* View toggle tabs */
.view-tabs{
  display:flex;
  align-items:flex-start;
  justify-content:flex-start;
  gap:0;
  width:361px;
  height:32px;
  margin:20px auto 0;
  padding:0;
  border-bottom:1px solid var(--border);
}
.vtab{
  flex:1;display:flex;align-items:flex-start;justify-content:center;
  height:32px;
  cursor:pointer;background:none;border:none;
  color:var(--text3);border-bottom:2px solid transparent;
  transition:all .15s;font-family:inherit;padding:0
}
.vtab.on{color:#616168;border-bottom-color:#616168}

/* Grid view */
.photo-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:12px;padding:0 16px}
.gcell{
  background:var(--gray-100);
  overflow:hidden;cursor:pointer;position:relative;
  border-radius:8px;
  display:flex;align-items:center;justify-content:center
}
.gcell img{width:100%;height:auto;object-fit:contain;display:block}

/* List view */
.list-view{display:flex;flex-direction:column;gap:8px;margin-top:12px;padding:0 16px}
.list-card{
  background:var(--gray-100);border-radius:8px;
  padding:0;cursor:pointer;overflow:hidden;
  height:120px;position:relative;
}
.list-card-label{
  position:absolute;bottom:0;left:0;right:0;z-index:2;
  padding:8px 12px;font-size:13px;font-weight:700;color:#fff;
  background:linear-gradient(to top,rgba(0,0,0,.6),transparent);
}

/* Archive overlay */
.spot-posts{margin-top:20px}
.spot-post-card{
  background:var(--gray-50);border-radius:8px;
  padding:14px;margin-bottom:12px;min-width:0;width:100%;overflow:hidden
}
.spot-post-header{
  display:flex;align-items:center;gap:10px;margin-bottom:10px
}
.spot-post-avatar{
  width:32px;height:32px;border-radius:50%;
  background:var(--gray-200);flex-shrink:0;
  display:flex;align-items:center;justify-content:center
}
.spot-post-meta h4{font-size:13px;font-weight:500;color:var(--text)}
.spot-post-meta p{font-size:11px;color:var(--text3);margin-top:1px}
.spot-post-text{font-size:13px;color:var(--text);line-height:1.6;margin-bottom:4px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.spot-post-text.expanded{display:block;overflow:visible}
.spot-post-imgs{
  display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;
  margin:0
}
.spot-post-imgs::-webkit-scrollbar{display:none}
.spot-post-img{
  width:100px;height:80px;border-radius:8px;
  background:var(--red-bg);flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
  font-size:32px;cursor:pointer;overflow:hidden
}
.spot-post-img:active{opacity:.8}
.spot-empty{
  padding:24px 16px;text-align:center;
  color:var(--text3);font-size:13px;width:100%
}

/* Photo viewer overlay */
.photo-viewer{
  position:fixed;inset:0;background:rgba(0,0,0,.92);
  z-index:1000;display:flex;align-items:center;justify-content:flex-start;
  flex-direction:column;gap:12px;
  overflow-y:auto;
  padding:calc(max(64px, env(safe-area-inset-top) + 16px) + 52px) 0 calc(24px + env(safe-area-inset-bottom));
  animation:pvFade .22s ease-out
}
@keyframes pvFade{from{opacity:0}to{opacity:1}}
.photo-viewer > *{flex-shrink:0}
.photo-viewer > :last-child{margin-bottom:auto}
@keyframes pvFadeOut{from{opacity:1}to{opacity:0}}
@keyframes pvZoomOut{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(.94)}}
.photo-viewer.closing{animation:pvFadeOut .2s ease-in forwards}
.photo-viewer.closing .photo-viewer-img{animation:pvZoomOut .2s ease-in forwards}
@keyframes pvZoom{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
/* WHITEBG_V1: 透過PNG(スキャン)は白背景で見せる */
img[src*="/object/public/photos/"][src$=".png"]{background:#fff}
.atlas-img,img.atlas-img[src]{background:transparent!important} /* ATLASMAP_V8 */
.photo-viewer-img{
  animation:pvZoom .26s ease-out;
  width:calc(100vw - 32px);max-width:480px;
  max-height:58vh;margin-top:auto;border-radius:12px;
  background:#000;display:flex;align-items:center;
  justify-content:center;font-size:80px;overflow:hidden
}
.photo-viewer-close{
  position:fixed;top:max(64px, calc(env(safe-area-inset-top) + 16px));right:20px;z-index:1;
  background:rgba(255,255,255,.15);border:none;cursor:pointer;
  color:#fff;width:36px;height:36px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;font-size:20px
}
.photo-viewer-nav{
  display:flex;gap:24px;align-items:center
}
.photo-nav-btn{
  background:rgba(255,255,255,.2);border:none;cursor:pointer;
  color:#fff;width:40px;height:40px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;font-size:20px
}
.photo-nav-btn:disabled{opacity:.3}
.photo-viewer-counter{color:rgba(255,255,255,.7);font-size:13px}
.photo-viewer-caption{color:#fff;font-size:13px;text-align:center;padding:0 24px;line-height:1.5}

.profile-edit-overlay{
  position:absolute;top:0;left:0;right:0;bottom:0;background:var(--white);
  z-index:998;
  display:none;
  flex-direction:column
}
.profile-edit-overlay.open{display:flex}
/* PROFSHEET_V1 */
@keyframes peUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
.profile-edit-overlay{position:fixed;top:auto;left:0;right:0;bottom:0;height:85dvh;max-width:480px;margin:0 auto;z-index:10050;border-radius:16px 16px 0 0;overflow:hidden}
.profile-edit-overlay.open{animation:peUp .25s ease-out}
.profile-edit-overlay::before{content:"";width:36px;height:4px;border-radius:2px;background:#D8D8D5;margin:8px auto 0;flex-shrink:0}
.profile-edit-overlay .pe-hd,.profile-edit-overlay .pe-hd.native{padding:12px 16px}
.profile-edit-overlay .pe-hd .arc-back{display:none}
.profile-edit-overlay .pe-body{padding-bottom:calc(24px + env(safe-area-inset-bottom))}
.pe-hd{
  display:flex;align-items:center;gap:12px;
  padding:16px;border-bottom:1px solid var(--border);
  position:sticky;top:0;background:var(--white);z-index:10
}
.pe-hd.native{padding-top:64px}
.pe-hd h2{font-size:16px;font-weight:700;flex:1}
.pe-save{
  background:var(--red);color:#fff;border:none;
  border-radius:8px;padding:7px 16px;font-size:14px;
  font-weight:700;font-family:inherit;cursor:pointer
}
.pe-body{padding:24px 16px;flex:1;overflow-y:auto}
.pe-avatar-area{
  display:flex;flex-direction:column;align-items:center;
  gap:10px;margin-bottom:28px
}
.pe-avatar{
  width:80px;height:80px;border-radius:50%;
  background:var(--gray-100);border:1px solid var(--border);
  display:flex;align-items:center;justify-content:center;
  color:var(--text3);position:relative;cursor:pointer
}
.pe-avatar-edit{
  position:absolute;bottom:0;right:0;
  width:24px;height:24px;border-radius:50%;
  background:var(--red);color:#fff;
  display:flex;align-items:center;justify-content:center;font-size:12px
}
.pe-change-photo{font-size:13px;color:var(--red);cursor:pointer}
.pe-field{margin-bottom:20px}
.pe-label{font-size:12px;color:var(--text3);font-weight:500;
  margin-bottom:6px;display:block;letter-spacing:.03em}
.pe-input{
  width:100%;border:1px solid var(--border);border-radius:10px;
  padding:12px 14px;font-size:15px;font-family:inherit;
  color:var(--text);outline:none;transition:border-color .15s
}
.pe-input:focus{border-color:var(--red)}
.pe-textarea{
  width:100%;border:1px solid var(--border);border-radius:10px;
  padding:12px 14px;font-size:16px;font-family:inherit;
  color:var(--text);outline:none;resize:none;
  min-height:80px;line-height:1.6;transition:border-color .15s
}
.pe-textarea:focus{border-color:var(--red)}
.pe-divider{height:1px;background:var(--border);margin:8px 0 20px}

.arc-overlay{
  position:absolute;top:0;left:0;right:0;bottom:0;background:var(--white);
  z-index:320;overflow-y:auto;
  display:none
}
.arc-overlay.open{display:block}
/* ARCCARD_V1 */
.arc-overlay{background:#EBEBEB}
/* ARCCARD_V2 */ /* ARCCARD_V4 */ /* ARCCARD_V3 */
.arc-overlay.open{display:flex;flex-direction:column;padding-bottom:110px;box-sizing:border-box}
.arc-overlay .arc-hd{flex:none}
.arc-overlay .arc-hd{background:#EBEBEB;border-bottom:none}
.arc-overlay .arc-back{width:36px;height:36px;border-radius:50%;background:#fff;align-items:center;justify-content:center;flex-shrink:0} /* ARCCLOSE_V1 */
@keyframes arcInL{from{transform:translateX(48px);opacity:0}to{transform:none;opacity:1}}
@keyframes arcInR{from{transform:translateX(-48px);opacity:0}to{transform:none;opacity:1}}
.arc-card.arc-in-l{animation:arcInL .22s ease-out}
.arc-card.arc-in-r{animation:arcInR .22s ease-out}

/* Group detail overlay */
.group-overlay{
  position:absolute;top:0;left:0;right:0;bottom:0;background:var(--white);
  z-index:310;overflow-y:auto;
  display:none
}
.group-overlay.open{display:block;animation:ovSlideIn .28s ease-out}
.group-overlay.open.closing{animation:ovSlideOut .22s ease-in forwards}
.group-hd{
  display:flex;align-items:center;gap:12px;
  padding:16px;border-bottom:1px solid var(--border);
  position:sticky;top:0;background:var(--white);z-index:10
}
.group-hd h2{font-size:16px;font-weight:700;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.group-count{font-size:12px;color:var(--text3)}
.group-masonry{
  display:flex;gap:8px;
  padding:12px 16px 100px;
  align-items:flex-start
}
.group-col{display:flex;flex-direction:column;gap:8px;flex:1;min-width:0}
@media (min-width:601px){
  .group-masonry{display:block;columns:5;column-gap:12px;padding:16px 24px 16px 16px}
  .group-col{display:contents}
  .group-cell{break-inside:avoid;margin-bottom:12px}
  .group-cell-img{height:auto!important;aspect-ratio:unset!important}
  .group-cell-img img{width:100%;height:auto!important;object-fit:contain!important;display:block}
}
.group-cell{
  cursor:pointer;position:relative
}
.group-cell-img{
  width:100%;aspect-ratio:1/1;display:flex;align-items:center;
  justify-content:center;font-size:36px;
  border-radius:8px;overflow:hidden
}
.group-cell-label{
  padding:6px 2px;font-size:11px;color:var(--text2);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  background:var(--white)
}
.arc-hd{
  display:flex;align-items:center;gap:12px;
  padding:16px;border-bottom:1px solid var(--border);
  position:sticky;top:0;background:var(--white);z-index:10
}
.arc-hd.native{padding-top:64px}
.arc-hd h2{font-size:16px;font-weight:700;flex:1}
.arc-back{background:none;border:none;cursor:pointer;color:var(--text2);display:flex}
.arc-img{
  width:100%;height:260px;background:var(--red-bg);
  border-radius:8px;
  display:flex;align-items:center;justify-content:center;font-size:80px
}
.arc-body{padding:20px 16px}
.arc-spot{font-size:17px;font-weight:700;color:var(--text)}
.arc-sub{font-size:13px;color:var(--text2);margin-top:3px}
.arc-date{font-size:12px;color:var(--text3);margin-top:6px}
.arc-note{font-size:14px;color:var(--text);line-height:1.7;margin-top:14px}
.tag-row{display:flex;gap:6px;flex-wrap:wrap;margin-top:14px}
.tag{padding:4px 12px;background:var(--red-bg);color:var(--red-dark);border-radius:20px;font-size:12px}

/* Folder create modal */
.modal-backdrop{
  position:absolute;inset:0;background:rgba(0,0,0,.3);
  z-index:400;display:flex;align-items:flex-end
}
.modal-sheet{
  background:var(--white);width:100%;
  border-radius:20px 20px 0 0;
  padding:0 0 40px;
  box-shadow:0 -4px 24px rgba(0,0,0,.08);
  max-height:80vh;overflow-y:auto
}
.modal-sheet-hd{
  display:flex;align-items:center;justify-content:space-between;
  padding:18px 16px 14px;
  border-bottom:1px solid var(--border)
}
.modal-sheet-hd h3{font-size:16px;font-weight:700;color:var(--text)}
.modal-sheet-hd button{
  background:none;border:none;cursor:pointer;
  color:var(--text3);font-size:20px;line-height:1;
  width:28px;height:28px;display:flex;align-items:center;justify-content:center;
  border-radius:50%
}
.modal-body{padding:20px 16px 0}
.modal-field-label{
  font-size:11px;font-weight:500;color:var(--text3);
  letter-spacing:.05em;margin-bottom:6px;display:block
}
.modal-input{
  width:100%;border:1px solid var(--border);border-radius:10px;
  padding:12px 14px;font-size:16px;font-family:inherit;
  color:var(--text);outline:none;margin-bottom:20px;
  background:var(--gray-50);transition:border-color .15s,background .15s
}
.modal-input:focus{border-color:var(--gray-400);background:var(--white)}
.modal-type-row{display:flex;gap:8px;margin-bottom:24px}
.modal-type-btn{
  flex:1;padding:10px 8px;border-radius:10px;
  border:1px solid var(--border);
  background:var(--gray-50);cursor:pointer;font-size:13px;font-family:inherit;
  color:var(--text2);transition:all .15s;
  display:flex;flex-direction:column;align-items:center;gap:4px
}
.modal-type-btn span.type-emoji{font-size:20px}
.modal-type-btn span.type-label{font-size:12px}
.modal-type-btn.on{
  border-color:var(--gray-800);background:#616168;
  color:#fff;font-weight:500
}
.modal-actions{display:flex;gap:8px}
.modal-cancel{
  flex:1;padding:14px;border-radius:12px;
  border:1px solid var(--border);
  background:none;cursor:pointer;font-size:14px;
  font-family:inherit;color:var(--text2);
  transition:background .15s
}
.modal-cancel:active{background:var(--gray-50)}
.modal-ok{
  flex:2;padding:14px;border-radius:12px;border:none;
  background:#616168;color:#fff;cursor:pointer;
  font-size:14px;font-weight:700;font-family:inherit;
  transition:opacity .15s
}
.modal-ok:active{opacity:.85}

/* New checkin search overlay *//* Map nearby search overlay */
.nearby-overlay{
  position:absolute;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.18);
  z-index:240;
  display:none;
  flex-direction:column;justify-content:flex-end /* MAPSEARCH_V1 */
}
.nearby-sheet{height:86%;background:var(--white);border-radius:20px 20px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -6px 24px rgba(0,0,0,.14);animation:qcUp .3s cubic-bezier(.2,.8,.2,1)}
.nearby-overlay.open{display:flex}
.nearby-search-top{
  padding:16px 16px 8px;
  background:var(--white);
  border-bottom:1px solid var(--border)
}
.nearby-search-input{
  display:flex;align-items:center;gap:10px;
  background:var(--gray-50);border-radius:10px;
  padding:10px 14px;
}
.nearby-search-input input{
  border:none;background:none;flex:1;font-size:16px;
  font-family:inherit;color:var(--text);outline:none
}
.nearby-search-input input::placeholder{color:var(--text3)}
.nearby-back{
  background:none;border:none;cursor:pointer;
  color:var(--text2);display:flex;padding:0;margin-bottom:12px;
  align-items:center;gap:6px;font-size:14px;font-family:inherit
}
.nearby-list{flex:1;overflow-y:auto;padding:8px 16px 100px}
.nearby-item{
  display:flex;align-items:center;gap:12px;
  padding:12px 0;border-bottom:1px solid var(--gray-50);
  cursor:pointer;transition:background .15s
}
.nearby-item:active{background:var(--gray-50)}
.nearby-icon{
  width:52px;height:52px;border-radius:10px;
  background:var(--gray-100);flex-shrink:0;
  display:flex;align-items:center;justify-content:center;font-size:20px;
  overflow:hidden;
}
.nearby-info{flex:1;min-width:0}
.nearby-info h4{font-size:14px;font-weight:500;color:var(--text);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nearby-info p{font-size:12px;color:var(--text2);margin-top:2px}
.nearby-dist{
  font-size:12px;color:var(--text3);font-weight:500;
  display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex-shrink:0
}
.nearby-dist span{font-size:10px;color:var(--text3);font-weight:400}
.nearby-section-label{
  font-size:11px;color:var(--text3);font-weight:500;
  padding:12px 0 4px;letter-spacing:.05em;text-transform:uppercase
}

.qc-sheet{animation:qcUp .34s cubic-bezier(.2,.8,.2,1)}
.qc-sheet.closing{animation:qcDown .23s ease-in forwards}
.qc-back{animation:qcFade .3s ease}
.qc-back.closing{animation:qcFadeOut .23s ease forwards}
@keyframes qcUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
@keyframes qcDown{from{transform:translateY(0)}to{transform:translateY(100%)}}
@keyframes qcFade{from{opacity:0}to{opacity:1}}
@keyframes qcFadeOut{from{opacity:1}to{opacity:0}}
/* New checkin search overlay */
.new-ci-overlay{
  position:absolute;top:0;left:0;right:0;bottom:0;background:var(--white);
  z-index:250;overflow-y:auto;
  display:none
}
.new-ci-overlay.open{display:block;animation:ciSlideUp .3s cubic-bezier(.2,.8,.2,1)}
.new-ci-overlay.pick-top{z-index:340} /* PLACEPICK_V1 */
.new-ci-overlay.pick-sheet{top:auto;height:72%;border-radius:20px 20px 0 0;box-shadow:0 -4px 20px rgba(0,0,0,.2);z-index:1200} /* SPOTADD_V4 */
.new-ci-overlay.pick-sheet .new-ci-hd,.new-ci-overlay.pick-sheet .new-ci-hd.native{padding-top:22px;border-radius:20px 20px 0 0}
.new-ci-overlay.pick-sheet .new-ci-hd::before{content:"";position:absolute;top:9px;left:50%;width:34px;height:4px;border-radius:2px;background:#D8D8D5;transform:translateX(-50%)}
.new-ci-overlay.pick-sheet .arc-back{display:none} /* SPOTADD_V5 */
.new-ci-overlay.open.closing{animation:ciSlideDown .22s ease-in forwards}
@keyframes ciSlideUp{from{transform:translateY(40px);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes ciSlideDown{from{transform:translateY(0);opacity:1}to{transform:translateY(40px);opacity:0}}
.new-ci-hd{
  display:flex;align-items:center;gap:12px;
  padding:16px;border-bottom:1px solid var(--border);
  position:sticky;top:0;background:var(--white);z-index:10
}
.new-ci-hd.native{padding-top:64px}
.new-ci-hd h2{font-size:16px;font-weight:700;flex:1}
.spot-search-box{
  display:flex;align-items:center;gap:10px;
  background:var(--gray-50);border-radius:10px;
  padding:10px 14px;margin:14px 16px 8px;
}
.spot-search-box input{
  border:none;background:none;flex:1;font-size:14px;
  font-family:inherit;color:var(--text);outline:none
}
.spot-search-box input::placeholder{color:var(--text3)}
.spot-list{padding:0 16px 100px}
.spot-list-item{
  display:flex;align-items:center;gap:12px;
  padding:12px 0;border-bottom:1px solid var(--gray-50);
  cursor:pointer;transition:background .15s
}
.spot-list-item:hover{background:var(--gray-50)}
.spot-list-icon{
  width:40px;height:40px;border-radius:50%;
  background:#ECECEA;flex-shrink:0;
  display:flex;align-items:center;justify-content:center;font-size:18px
}
.spot-list-info{flex:1;min-width:0}
.spot-list-info h4{font-size:14px;font-weight:500;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.spot-list-info p{font-size:12px;color:var(--text2);margin-top:2px}
.spot-list-count{font-size:12px;color:var(--text3);display:flex;align-items:center;gap:3px}

/* Toast */
.toast{
  position:absolute;bottom:calc(120px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%) translateY(16px);
  background:#616168;color:#fff;
  padding:10px 18px;border-radius:16px;font-size:13px;line-height:1.5;text-align:center;width:max-content;max-width:calc(100% - 32px);
  opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;
  white-space:normal;z-index:6000 /* TOAST_V1 */
}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
.toast.toast-top{bottom:auto;top:calc(176px + env(safe-area-inset-top));transform:translateX(-50%) translateY(-12px)} /* TOASTTOP_V1 */
.toast.toast-top.show{transform:translateX(-50%) translateY(0)}
.toast.ok{background:var(--red)}

::-webkit-scrollbar{width:0}
`;

// ══════════════════════════════════════════════
// SVG MAP BG
// ══════════════════════════════════════════════
function MapBg({ h = 700 }) {
  return (
    <svg width="390" height={h} viewBox={`0 0 390 ${h}`} preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg" style={{position:"absolute",inset:0}}>
      <rect width="390" height={h} fill="#E8EEF4"/>
      <rect width="390" height={h} fill="#DDE5EE" opacity=".4"/>
      <path d="M60,50 L340,50" stroke="#fff" strokeWidth="14" fill="none"/>
      <path d="M190,0 L190,700" stroke="#fff" strokeWidth="18" fill="none"/>
      <path d="M100,140 L300,140" stroke="#fff" strokeWidth="12" fill="none"/>
      <path d="M40,230 L360,230" stroke="#fff" strokeWidth="16" fill="none"/>
      <path d="M270,50 L270,700" stroke="#fff" strokeWidth="14" fill="none"/>
      <path d="M80,140 L80,350" stroke="#fff" strokeWidth="10" fill="none"/>
      <path d="M130,0 L80,350" stroke="#e8edf2" strokeWidth="7" fill="none"/>
      <path d="M160,230 L200,700" stroke="#e8edf2" strokeWidth="9" fill="none"/>
      <rect x="120" y="160" width="80" height="65" rx="4" fill="#D0DBE5" opacity=".7"/>
      <rect x="215" y="155" width="55" height="55" rx="4" fill="#D0DBE5" opacity=".6"/>
      <rect x="25" y="250" width="55" height="50" rx="4" fill="#D0DBE5" opacity=".5"/>
      <rect x="300" y="100" width="60" height="80" rx="4" fill="#D0DBE5" opacity=".55"/>
      <ellipse cx="196" cy={h-40} rx="70" ry="30" fill="#C5D3DF" opacity=".8"/>
    </svg>
  );
}

// ══════════════════════════════════════════════
// ICONS
// ══════════════════════════════════════════════
// ピンSVGコンポーネント
const PinSVG = ({ color = "#E8452A", width = 24, height = 29 }) => (
  <svg width={width} height={height} viewBox="0 0 36 43" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 0C27.9411 0 36 8.05887 36 18C36 23.1107 33.8698 27.7235 30.4492 31H30.5L27.0996 34.0479C24.5371 36.3453 22.1635 38.8451 20.001 41.5225C18.9715 42.7971 17.0285 42.7971 15.999 41.5225C13.8365 38.8451 11.4629 36.3453 8.90039 34.0479L5.5 31H5.55078C2.13023 27.7235 0 23.1107 0 18C0 8.05887 8.05887 0 18 0Z" fill={color}/>
    <mask id="mask0_pin" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="10" y="10" width="16" height="16">
      <rect x="10" y="10" width="16" height="16" fill="#D9D9D9"/>
    </mask>
    <g mask="url(#mask0_pin)">
      <path d="M12.6667 24.6667V20.6667C12.6667 20.3 12.7972 19.9861 13.0583 19.725C13.3194 19.4639 13.6333 19.3333 14 19.3333H22C22.3667 19.3333 22.6805 19.4639 22.9417 19.725C23.2028 19.9861 23.3333 20.3 23.3333 20.6667V24.6667H12.6667ZM14 22H22V20.6667H14V22ZM18 19.3333L14.6667 14.6667C14.6667 13.7445 14.9917 12.9583 15.6417 12.3083C16.2917 11.6583 17.0778 11.3333 18 11.3333C18.9222 11.3333 19.7083 11.6583 20.3583 12.3083C21.0083 12.9583 21.3333 13.7445 21.3333 14.6667L18 19.3333Z" fill="white"/>
    </g>
  </svg>
);
const CheckedPinSVG = ({ width = 27, height = 32 }) => (
  <svg width={width} height={height} viewBox="0 0 27 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M13.5 0C20.9558 0 27 6.04416 27 13.5C27 17.333 25.4023 20.7926 22.8369 23.25H22.875L20.3252 25.5361C18.4034 27.2591 16.6228 29.1337 15.001 31.1416C14.2288 32.0976 12.7712 32.0976 11.999 31.1416C10.3772 29.1337 8.59661 27.2591 6.6748 25.5361L4.125 23.25H4.16309C1.59767 20.7926 0 17.333 0 13.5C0 6.04416 6.04416 0 13.5 0Z" fill="#A5EB24"/>
    <mask id="mask0_ci" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="7" y="7" width="13" height="13">
      <rect x="7.5" y="7.5" width="12" height="12" fill="#D9D9D9"/>
    </mask>
    <g mask="url(#mask0_ci)">
      <path d="M12.8 16.05L16.325 12.525L15.625 11.825L12.8 14.65L11.375 13.225L10.675 13.925L12.8 16.05ZM13.5 18.75C12.8083 18.75 12.1583 18.6187 11.55 18.3562C10.9417 18.0937 10.4125 17.7375 9.9625 17.2875C9.5125 16.8375 9.15625 16.3083 8.89375 15.7C8.63125 15.0917 8.5 14.4417 8.5 13.75C8.5 13.0583 8.63125 12.4083 8.89375 11.8C9.15625 11.1917 9.5125 10.6625 9.9625 10.2125C10.4125 9.7625 10.9417 9.40625 11.55 9.14375C12.1583 8.88125 12.8083 8.75 13.5 8.75C14.1917 8.75 14.8417 8.88125 15.45 9.14375C16.0583 9.40625 16.5875 9.7625 17.0375 10.2125C17.4875 10.6625 17.8437 11.1917 18.1062 11.8C18.3687 12.4083 18.5 13.0583 18.5 13.75C18.5 14.4417 18.3687 15.0917 18.1062 15.7C17.8437 16.3083 17.4875 16.8375 17.0375 17.2875C16.5875 17.7375 16.0583 18.0937 15.45 18.3562C14.8417 18.6187 14.1917 18.75 13.5 18.75Z" fill="white"/>
    </g>
  </svg>
);
const CheckCircleSVG = ({ active = false }) => (
  <svg width="14" height="14" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <mask id="mask_cc" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="0" y="0" width="12" height="12">
      <rect width="12" height="12" fill="#D9D9D9"/>
    </mask>
    <g mask="url(#mask_cc)">
      <path d="M5.3 8.3L8.825 4.775L8.125 4.075L5.3 6.9L3.875 5.475L3.175 6.175L5.3 8.3ZM6 11C5.30833 11 4.65833 10.8687 4.05 10.6062C3.44167 10.3437 2.9125 9.9875 2.4625 9.5375C2.0125 9.0875 1.65625 8.55833 1.39375 7.95C1.13125 7.34167 1 6.69167 1 6C1 5.30833 1.13125 4.65833 1.39375 4.05C1.65625 3.44167 2.0125 2.9125 2.4625 2.4625C2.9125 2.0125 3.44167 1.65625 4.05 1.39375C4.65833 1.13125 5.30833 1 6 1C6.69167 1 7.34167 1.13125 7.95 1.39375C8.55833 1.65625 9.0875 2.0125 9.5375 2.4625C9.9875 2.9125 10.3437 3.44167 10.6062 4.05C10.8687 4.65833 11 5.30833 11 6C11 6.69167 10.8687 7.34167 10.6062 7.95C10.3437 8.55833 9.9875 9.0875 9.5375 9.5375C9.0875 9.9875 8.55833 10.3437 7.95 10.6062C7.34167 10.8687 6.69167 11 6 11Z" fill={active?"#fff":"#808080"}/>
    </g>
  </svg>
);
const BookmarkSVG = ({ active = false, size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <mask id="mask_bm" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="0" y="0" width="12" height="12">
      <rect width="12" height="12" fill="#D9D9D9"/>
    </mask>
    <g mask="url(#mask_bm)">
      <path d="M2.5 10.5V2.5C2.5 2.225 2.59792 1.98958 2.79375 1.79375C2.98958 1.59792 3.225 1.5 3.5 1.5H8.5C8.775 1.5 9.01042 1.59792 9.20625 1.79375C9.40208 1.98958 9.5 2.225 9.5 2.5V10.5L6 9L2.5 10.5Z" fill={active ? "#fff" : "#808080"}/>
    </g>
  </svg>
);
const UpdateSVG = ({ active = false }) => (
  <svg width="14" height="14" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <mask id="mask_upd" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="0" y="0" width="12" height="12">
      <rect width="12" height="12" fill="#D9D9D9"/>
    </mask>
    <g mask="url(#mask_upd)">
      <path d="M8.5 0.5C9.33333 0.5 10.0417 0.791667 10.625 1.375C11.2083 1.95833 11.5 2.66667 11.5 3.5C11.5 4.33333 11.2083 5.04167 10.625 5.625C10.0417 6.20833 9.33333 6.5 8.5 6.5C7.66667 6.5 6.95833 6.20833 6.375 5.625C5.79167 5.04167 5.5 4.33333 5.5 3.5C5.5 2.66667 5.79167 1.95833 6.375 1.375C6.95833 0.791667 7.66667 0.5 8.5 0.5ZM8.55 7.5125C8.79167 7.5125 9.02708 7.4875 9.25625 7.4375C9.48542 7.3875 9.70833 7.31667 9.925 7.225C9.75 8.31667 9.24583 9.21875 8.4125 9.93125C7.57917 10.6438 6.60833 11 5.5 11C4.875 11 4.28958 10.8813 3.74375 10.6438C3.19792 10.4063 2.72292 10.0854 2.31875 9.68125C1.91458 9.27708 1.59375 8.80208 1.35625 8.25625C1.11875 7.71042 1 7.125 1 6.5C1 5.39167 1.35625 4.42083 2.06875 3.5875C2.78125 2.75417 3.68333 2.25 4.775 2.075C4.68333 2.3 4.61458 2.53333 4.56875 2.775C4.52292 3.01667 4.5 3.25833 4.5 3.5C4.51667 4.61667 4.91667 5.56458 5.7 6.34375C6.48333 7.12292 7.43333 7.5125 8.55 7.5125Z" fill={active?"#fff":"#808080"}/>
    </g>
  </svg>
);
const Ic = {
  Search: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>,
  User: ({s=16}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Edit: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  Grid: ({active}) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <mask id="mg1" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#D9D9D9"/></mask>
      <g mask="url(#mg1)">
        <path d="M13 13H21V19C21 19.55 20.8042 20.0208 20.4125 20.4125C20.0208 20.8042 19.55 21 19 21H13V13ZM13 11V3H19C19.55 3 20.0208 3.19583 20.4125 3.5875C20.8042 3.97917 21 4.45 21 5V11H13ZM11 11H3V5C3 4.45 3.19583 3.97917 3.5875 3.5875C3.97917 3.19583 4.45 3 5 3H11V11ZM11 13V21H5C4.45 21 3.97917 20.8042 3.5875 20.4125C3.19583 20.0208 3 19.55 3 19V13H11Z" fill={active?"#616168":"#C9C9C9"}/>
      </g>
    </svg>
  ),
  List: ({active}) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <mask id="ml1" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#D9D9D9"/></mask>
      <g mask="url(#ml1)">
        <path d="M9 20H20C20.55 20 21.0208 19.8042 21.4125 19.4125C21.8042 19.0208 22 18.55 22 18V16H9V20ZM2 8H7V4H4C3.45 4 2.97917 4.19583 2.5875 4.5875C2.19583 4.97917 2 5.45 2 6V8ZM2 14H7V10H2V14ZM4 20H7V16H2V18C2 18.55 2.19583 19.0208 2.5875 19.4125C2.97917 19.8042 3.45 20 4 20ZM9 14H22V10H9V14ZM9 8H22V6C22 5.45 21.8042 4.97917 21.4125 4.5875C21.0208 4.19583 20.55 4 20 4H9V8Z" fill={active?"#616168":"#C9C9C9"}/>
      </g>
    </svg>
  ),
  Clock: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mic"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Pin: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mic"><path d="M20 10c0 6-8 13-8 13S4 16 4 10a8 8 0 0116 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  Stamp: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8H6a4 4 0 000 8h12a4 4 0 000-8z"/></svg>,
  Photo: () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
  Camera: () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  Back: () => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>,
  // Nav icons
  NavList: ({a}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
      <mask id="mask0_list" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#D9D9D9"/>
      </mask>
      <g mask="url(#mask0_list)">
        <path d="M8.7125 16.7125C8.90417 16.5208 9 16.2833 9 16C9 15.7167 8.90417 15.4792 8.7125 15.2875C8.52083 15.0958 8.28333 15 8 15C7.71667 15 7.47917 15.0958 7.2875 15.2875C7.09583 15.4792 7 15.7167 7 16C7 16.2833 7.09583 16.5208 7.2875 16.7125C7.47917 16.9042 7.71667 17 8 17C8.28333 17 8.52083 16.9042 8.7125 16.7125ZM8.7125 12.7125C8.90417 12.5208 9 12.2833 9 12C9 11.7167 8.90417 11.4792 8.7125 11.2875C8.52083 11.0958 8.28333 11 8 11C7.71667 11 7.47917 11.0958 7.2875 11.2875C7.09583 11.4792 7 11.7167 7 12C7 12.2833 7.09583 12.5208 7.2875 12.7125C7.47917 12.9042 7.71667 13 8 13C8.28333 13 8.52083 12.9042 8.7125 12.7125ZM8.7125 8.7125C8.90417 8.52083 9 8.28333 9 8C9 7.71667 8.90417 7.47917 8.7125 7.2875C8.52083 7.09583 8.28333 7 8 7C7.71667 7 7.47917 7.09583 7.2875 7.2875C7.09583 7.47917 7 7.71667 7 8C7 8.28333 7.09583 8.52083 7.2875 8.7125C7.47917 8.90417 7.71667 9 8 9C8.28333 9 8.52083 8.90417 8.7125 8.7125ZM11 17H17V15H11V17ZM11 13H17V11H11V13ZM11 9H17V7H11V9ZM5 21C4.45 21 3.97917 20.8042 3.5875 20.4125C3.19583 20.0208 3 19.55 3 19V5C3 4.45 3.19583 3.97917 3.5875 3.5875C3.97917 3.19583 4.45 3 5 3H19C19.55 3 20.0208 3.19583 20.4125 3.5875C20.8042 3.97917 21 4.45 21 5V19C21 19.55 20.8042 20.0208 20.4125 20.4125C20.0208 20.8042 19.55 21 19 21H5Z" fill={a?"#E8452A":"#808080"}/>
      </g>
    </svg>
  ),
  NavTimeline: ({a}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
      <mask id="m1" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#D9D9D9"/>
      </mask>
      <g mask="url(#m1)">
        <path d="M15.3 16.7L16.7 15.3L13 11.6V7H11V12.4L15.3 16.7ZM12 22C10.6167 22 9.31667 21.7375 8.1 21.2125C6.88333 20.6875 5.825 19.975 4.925 19.075C4.025 18.175 3.3125 17.1167 2.7875 15.9C2.2625 14.6833 2 13.3833 2 12C2 10.6167 2.2625 9.31667 2.7875 8.1C3.3125 6.88333 4.025 5.825 4.925 4.925C5.825 4.025 6.88333 3.3125 8.1 2.7875C9.31667 2.2625 10.6167 2 12 2C13.3833 2 14.6833 2.2625 15.9 2.7875C17.1167 3.3125 18.175 4.025 19.075 4.925C19.975 5.825 20.6875 6.88333 21.2125 8.1C21.7375 9.31667 22 10.6167 22 12C22 13.3833 21.7375 14.6833 21.2125 15.9C20.6875 17.1167 19.975 18.175 19.075 19.075C18.175 19.975 17.1167 20.6875 15.9 21.2125C14.6833 21.7375 13.3833 22 12 22Z" fill={a?"#E8452A":"#808080"}/>
      </g>
    </svg>
  ),
  NavMap: ({a}) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <mask id="mask_nm" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#D9D9D9"/>
      </mask>
      <g mask="url(#mask_nm)">
        <path d="M12 12C12.55 12 13.0208 11.8042 13.4125 11.4125C13.8042 11.0208 14 10.55 14 10C14 9.45 13.8042 8.97917 13.4125 8.5875C13.0208 8.19583 12.55 8 12 8C11.45 8 10.9792 8.19583 10.5875 8.5875C10.1958 8.97917 10 9.45 10 10C10 10.55 10.1958 11.0208 10.5875 11.4125C10.9792 11.8042 11.45 12 12 12ZM12 22C9.31667 19.7167 7.3125 17.5958 5.9875 15.6375C4.6625 13.6792 4 11.8667 4 10.2C4 7.7 4.80417 5.70833 6.4125 4.225C8.02083 2.74167 9.88333 2 12 2C14.1167 2 15.9792 2.74167 17.5875 4.225C19.1958 5.70833 20 7.7 20 10.2C20 11.8667 19.3375 13.6792 18.0125 15.6375C16.6875 17.5958 14.6833 19.7167 12 22Z" fill={a?"#E8452A":"#808080"}/>
      </g>
    </svg>
  ),
  NavUser: ({a}) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <mask id="mask_nu" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#D9D9D9"/>
      </mask>
      <g mask="url(#mask_nu)">
        <path d="M9.175 10.825C8.39167 10.0417 8 9.1 8 8C8 6.9 8.39167 5.95833 9.175 5.175C9.95833 4.39167 10.9 4 12 4C13.1 4 14.0417 4.39167 14.825 5.175C15.6083 5.95833 16 6.9 16 8C16 9.1 15.6083 10.0417 14.825 10.825C14.0417 11.6083 13.1 12 12 12C10.9 12 9.95833 11.6083 9.175 10.825ZM4 20V17.2C4 16.6333 4.14583 16.1125 4.4375 15.6375C4.72917 15.1625 5.11667 14.8 5.6 14.55C6.63333 14.0333 7.68333 13.6458 8.75 13.3875C9.81667 13.1292 10.9 13 12 13C13.1 13 14.1833 13.1292 15.25 13.3875C16.3167 13.6458 17.3667 14.0333 18.4 14.55C18.8833 14.8 19.2708 15.1625 19.5625 15.6375C19.8542 16.1125 20 16.6333 20 17.2V20H4Z" fill={a?"#E8452A":"#808080"}/>
      </g>
    </svg>
  ),
  // Stamp person pin icon
  StampPerson: ({s=18}) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="white" stroke="none">
      <circle cx="12" cy="6" r="3.5"/>
      <path d="M5 20c0-4 3.1-7 7-7s7 3 7 7" strokeWidth="0"/>
      <rect x="8" y="16" width="8" height="3" rx="1" fill="white" opacity=".9"/>
    </svg>
  ),
};

// ══════════════════════════════════════════════
// APP
// ══════════════════════════════════════════════
function AvatarCropper({ src, onCancel, onDone, labels }) {
  const S = 280;
  const [img, setImg] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef(null);

  useEffect(() => {
    const im = new window.Image();
    im.onload = () => setImg(im);
    im.src = src;
  }, [src]);

  const dims = (z) => {
    if (!img) return { w: S, h: S, max: { x: 0, y: 0 } };
    const base = Math.max(S / img.naturalWidth, S / img.naturalHeight);
    const w = img.naturalWidth * base * z;
    const h = img.naturalHeight * base * z;
    return { w, h, max: { x: Math.max(0, (w - S) / 2), y: Math.max(0, (h - S) / 2) } };
  };
  const clamp = (p, z) => {
    const { max } = dims(z);
    return { x: Math.min(max.x, Math.max(-max.x, p.x)), y: Math.min(max.y, Math.max(-max.y, p.y)) };
  };
  const { w, h } = dims(zoom);

  const onDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
  };
  const onMove = (e) => {
    if (!drag.current) return;
    setPos(clamp({ x: drag.current.ox + e.clientX - drag.current.sx, y: drag.current.oy + e.clientY - drag.current.sy }, zoom));
  };
  const onUp = () => { drag.current = null; };
  const onZoom = (v) => { setZoom(v); setPos((p) => clamp(p, v)); };

  const done = () => {
    if (!img) return;
    const OUT = 512, k = OUT / S;
    const c = document.createElement("canvas");
    c.width = OUT; c.height = OUT;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, OUT, OUT);
    ctx.drawImage(img, (S / 2 + pos.x - w / 2) * k, (S / 2 + pos.y - h / 2) * k, w * k, h * k);
    c.toBlob((b) => b && onDone(b), "image/jpeg", 0.9);
  };

  const btn = { background: "none", border: "none", color: "#fff", fontSize: 15, padding: "12px 16px", cursor: "pointer", fontFamily: "inherit" };
  const node = (
    <div style={{ position: "fixed", inset: 0, zIndex: 5000, background: "#000", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "max(env(safe-area-inset-top), 44px)" }}>
        <button style={btn} onClick={onCancel}>{labels.cancel}</button>
        <div style={{ color: "#fff", fontSize: 15, fontWeight: 600 }}>{labels.title}</div>
        <button style={{ ...btn, fontWeight: 700 }} onClick={done}>{labels.apply}</button>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", touchAction: "none" }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div style={{ position: "relative", width: S, height: S }}>
          {img && <img src={src} alt="" draggable={false} style={{ position: "absolute", left: "50%", top: "50%", width: w, height: h, maxWidth: "none", transform: `translate(-50%,-50%) translate(${pos.x}px,${pos.y}px)`, userSelect: "none", pointerEvents: "none" }} />}
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", boxShadow: "0 0 0 9999px rgba(0,0,0,0.62)", border: "1.5px solid rgba(255,255,255,0.9)", pointerEvents: "none" }} />
        </div>
      </div>
      <div style={{ padding: "8px 32px max(env(safe-area-inset-bottom), 32px)", textAlign: "center" }}>
        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, marginBottom: 10 }}>{labels.hint}</div>
        <input type="range" min="1" max="4" step="0.01" value={zoom} onChange={(e) => onZoom(parseFloat(e.target.value))} style={{ width: "100%" }} />
      </div>
    </div>
  );
  return createPortal(node, document.body);
}

// SCAN_V3: スキャン(影除去 + 切り抜き + 角度/奥行き/消しゴム/背景)
function scanWarp(bw, bh, src, ang, px, py, maxDim) {
  const th = ang*Math.PI/180, c = Math.cos(th), s = Math.sin(th);
  const Wo = (Math.abs(bw*c)+Math.abs(bh*s))*1.15, Ho = (Math.abs(bw*s)+Math.abs(bh*c))*1.15;
  const k = Math.min(1, maxDim/Math.max(Wo,Ho));
  const W = Math.max(1,Math.round(Wo*k)), H = Math.max(1,Math.round(Ho*k));
  const out = document.createElement("canvas"); out.width=W; out.height=H;
  const octx = out.getContext("2d"); const od = octx.createImageData(W,H); const o = od.data;
  const ax = px/100*0.6, ay = py/100*0.6, half = Math.max(W,H)/2;
  for(let j=0;j<H;j++){
    const dy = j+0.5-H/2;
    for(let i=0;i<W;i++){
      const dx = i+0.5-W/2;
      let w = 1+ax*dx/half+ay*dy/half; if(w<0.3) w=0.3;
      const qx = dx/w/k, qy = dy/w/k;
      const bx = qx*c+qy*s+bw/2-0.5, by = -qx*s+qy*c+bh/2-0.5;
      if(bx<0||by<0||bx>=bw-1||by>=bh-1) continue;
      const x0=bx|0, y0=by|0, fx=bx-x0, fy=by-y0;
      const i00=(y0*bw+x0)*4, i10=i00+4, i01=i00+bw*4, i11=i01+4;
      const w00=(1-fx)*(1-fy), w10=fx*(1-fy), w01=(1-fx)*fy, w11=fx*fy;
      const a00=src[i00+3]*w00, a10=src[i10+3]*w10, a01=src[i01+3]*w01, a11=src[i11+3]*w11;
      const A=a00+a10+a01+a11; if(A<=0.5) continue;
      const oi=(j*W+i)*4;
      o[oi]=(src[i00]*a00+src[i10]*a10+src[i01]*a01+src[i11]*a11)/A;
      o[oi+1]=(src[i00+1]*a00+src[i10+1]*a10+src[i01+1]*a01+src[i11+1]*a11)/A;
      o[oi+2]=(src[i00+2]*a00+src[i10+2]*a10+src[i01+2]*a01+src[i11+2]*a11)/A;
      o[oi+3]=A;
    }
  }
  octx.putImageData(od,0,0);
  return out;
}
function scanProcess(crop, strength) {
  // 影対策: 紙の明るさ(照明ムラ)を局所的に推定して割り、薄い影を平らにする
  const W=crop.W, H=crop.H, n=W*H;
  const cx=crop.c.getContext("2d",{willReadFrequently:true});
  const id=cx.getImageData(0,0,W,H); const d=id.data;
  const L=40, sc=L/Math.max(W,H); const sw=Math.max(2,Math.round(W*sc)), sh=Math.max(2,Math.round(H*sc));
  const small=document.createElement("canvas"); small.width=sw; small.height=sh;
  const sctx=small.getContext("2d",{willReadFrequently:true}); sctx.imageSmoothingQuality="high"; sctx.drawImage(crop.c,0,0,sw,sh);
  const sd=sctx.getImageData(0,0,sw,sh); const a=sd.data;
  const R=Math.max(2,Math.round(Math.max(sw,sh)*0.12));
  const tmp=new Uint8ClampedArray(a.length), mx=new Uint8ClampedArray(a.length);
  for(let y=0;y<sh;y++) for(let x=0;x<sw;x++) for(let ch=0;ch<3;ch++){ let m=0; for(let k=-R;k<=R;k++){ const xx=x+k; if(xx<0||xx>=sw) continue; const v=a[(y*sw+xx)*4+ch]; if(v>m)m=v; } tmp[(y*sw+x)*4+ch]=m; }
  for(let y=0;y<sh;y++) for(let x=0;x<sw;x++) for(let ch=0;ch<3;ch++){ let m=0; for(let k=-R;k<=R;k++){ const yy=y+k; if(yy<0||yy>=sh) continue; const v=tmp[(yy*sw+x)*4+ch]; if(v>m)m=v; } mx[(y*sw+x)*4+ch]=m; }
  for(let i=0;i<sw*sh;i++) mx[i*4+3]=255;
  const B=Math.max(1,Math.round(R/2)), bl=new Uint8ClampedArray(a.length);
  for(let y=0;y<sh;y++) for(let x=0;x<sw;x++) for(let ch=0;ch<3;ch++){ let sum=0,c=0; for(let dy=-B;dy<=B;dy++) for(let dx=-B;dx<=B;dx++){ const xx=x+dx, yy=y+dy; if(xx<0||yy<0||xx>=sw||yy>=sh) continue; sum+=mx[(yy*sw+xx)*4+ch]; c++; } bl[(y*sw+x)*4+ch]=sum/c; }
  for(let i=0;i<sw*sh;i++) bl[i*4+3]=255;
  const small2=document.createElement("canvas"); small2.width=sw; small2.height=sh;
  small2.getContext("2d").putImageData(new ImageData(bl,sw,sh),0,0);
  const big=document.createElement("canvas"); big.width=W; big.height=H;
  const bctx=big.getContext("2d",{willReadFrequently:true}); bctx.imageSmoothingEnabled=true; bctx.imageSmoothingQuality="high"; bctx.drawImage(small2,0,0,W,H);
  const pp=bctx.getImageData(0,0,W,H).data;
  const t0 = 0.06 + strength*0.30;
  for(let i=0;i<n;i++){
    const pr=Math.max(1,pp[i*4]), pg=Math.max(1,pp[i*4+1]), pb=Math.max(1,pp[i*4+2]);
    const rr=Math.min(1,d[i*4]/pr), gg=Math.min(1,d[i*4+1]/pg), bb=Math.min(1,d[i*4+2]/pb);
    const mn=Math.min(rr,gg,bb); const a0=1-mn;
    let al=(a0-t0)/0.5; al=al<0?0:al>1?1:al;
    if(al>0 && a0>0.001){
      const den=1-mn;
      d[i*4]=Math.max(0,Math.min(255,(rr-mn)/den*255));
      d[i*4+1]=Math.max(0,Math.min(255,(gg-mn)/den*255));
      d[i*4+2]=Math.max(0,Math.min(255,(bb-mn)/den*255));
    } else { d[i*4]=d[i*4+1]=d[i*4+2]=0; }
    d[i*4+3]=Math.round(al*255);
  }
  const out=document.createElement("canvas"); out.width=W; out.height=H;
  out.getContext("2d",{willReadFrequently:true}).putImageData(id,0,0);
  return scanTrim(out);
}
// SCAN_V5: スタンプを自動で検出して枠を合わせる
function scanMorph(src, w, h, rad, isMax) {
  const tmp = new Uint8Array(w*h), out = new Uint8Array(w*h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    let m = isMax?0:255;
    for(let k=-rad;k<=rad;k++){ const xx=x+k; if(xx<0||xx>=w) continue; const v=src[y*w+xx]; if(isMax? v>m : v<m) m=v; }
    tmp[y*w+x]=m;
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    let m = isMax?0:255;
    for(let k=-rad;k<=rad;k++){ const yy=y+k; if(yy<0||yy>=h) continue; const v=tmp[yy*w+x]; if(isMax? v>m : v<m) m=v; }
    out[y*w+x]=m;
  }
  return out;
}
function scanDetect(im) {
  try{
    const k = 240/Math.max(im.naturalWidth, im.naturalHeight);
    const w = Math.max(8,Math.round(im.naturalWidth*k)), h = Math.max(8,Math.round(im.naturalHeight*k));
    const c = document.createElement("canvas"); c.width=w; c.height=h;
    const cx = c.getContext("2d",{willReadFrequently:true}); cx.drawImage(im,0,0,w,h);
    const d = cx.getImageData(0,0,w,h).data;
    const n = w*h, g = new Uint8Array(n), sat = new Float32Array(n);
    for(let i=0;i<n;i++){ const r=d[i*4], gg=d[i*4+1], b=d[i*4+2]; const mn=Math.min(r,gg,b), mx=Math.max(r,gg,b); g[i]=mn; sat[i]=mx>0?(mx-mn)/mx:0; }
    const clo = scanMorph(scanMorph(g,w,h,3,true),w,h,3,false);
    const mask = new Uint8Array(n);
    for(let i=0;i<n;i++){ const th=clo[i]-g[i]; if(th>55 && (sat[i]>0.45 || g[i]<70)) mask[i]=1; }
    const dil = scanMorph(mask,w,h,4,true);
    const seen = new Uint8Array(n); let best=null;
    for(let i=0;i<n;i++){
      if(!dil[i] || seen[i]) continue;
      const st=[i]; seen[i]=1; let cnt=0, x0=w, y0=h, x1=-1, y1=-1;
      while(st.length){
        const p=st.pop(), px=p%w, py=(p/w)|0;
        if(mask[p]){ cnt++; if(px<x0)x0=px; if(px>x1)x1=px; if(py<y0)y0=py; if(py>y1)y1=py; }
        if(px>0 && dil[p-1] && !seen[p-1]){ seen[p-1]=1; st.push(p-1); }
        if(px<w-1 && dil[p+1] && !seen[p+1]){ seen[p+1]=1; st.push(p+1); }
        if(py>0 && dil[p-w] && !seen[p-w]){ seen[p-w]=1; st.push(p-w); }
        if(py<h-1 && dil[p+w] && !seen[p+w]){ seen[p+w]=1; st.push(p+w); }
      }
      if(cnt>=15 && (!best || cnt>best.cnt)) best={cnt,x0,y0,x1,y1};
    }
    if(!best) return null;
    const bw=best.x1-best.x0, bh=best.y1-best.y0, e=0.3;
    const cl=(v)=>Math.max(0,Math.min(1,v));
    const r = { x0:cl((best.x0-bw*e)/w), y0:cl((best.y0-bh*e)/h), x1:cl((best.x1+bw*e)/w), y1:cl((best.y1+bh*e)/h) };
    if(r.x1-r.x0<0.1 || r.y1-r.y0<0.1) return null;
    return r;
  }catch(e){ return null; }
}
function scanTrim(c) {
  const W=c.width, H=c.height;
  const d=c.getContext("2d",{willReadFrequently:true}).getImageData(0,0,W,H).data;
  let minX=W,minY=H,maxX=-1,maxY=-1;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ if(d[(y*W+x)*4+3]>40){ if(x<minX)minX=x; if(x>maxX)maxX=x; if(y<minY)minY=y; if(y>maxY)maxY=y; } }
  if(maxX<0) return c;
  const pad=Math.round(Math.max(maxX-minX,maxY-minY)*0.06);
  const x0=Math.max(0,minX-pad), y0=Math.max(0,minY-pad), x1=Math.min(W,maxX+pad+1), y1=Math.min(H,maxY+pad+1);
  const o=document.createElement("canvas"); o.width=x1-x0; o.height=y1-y0;
  o.getContext("2d").drawImage(c,x0,y0,x1-x0,y1-y0,0,0,x1-x0,y1-y0);
  return o;
}
function ScanModal({ src, onCancel, onRetake, onDone, L }) {
  const GREY = "#616168";
  const [img, setImg] = useState(null);
  const [rect, setRect] = useState(null);
  const [autoFrame, setAutoFrame] = useState(false);
  const [step, setStep] = useState("crop");
  const [tab, setTab] = useState("angle");
  const [bg, setBg] = useState("t");
  const [saved, setSaved] = useState(()=>{ try{ return (JSON.parse(localStorage.getItem("stamps_scan_colors")||"[]")||[]).slice(0,2); }catch(e){ return []; } });
  const [shadow, setShadow] = useState(25);
  const [ang, setAng] = useState(0);
  const [px, setPx] = useState(0);
  const [py, setPy] = useState(0);
  const [brush, setBrush] = useState(36);
  const [tool, setTool] = useState("erase");
  const [ver, setVer] = useState(0);
  const [cutVer, setCutVer] = useState(0);
  const [undoN, setUndoN] = useState(0);
  const cropRef = useRef(null), baseRef = useRef(null), geoRef = useRef(null), editRef = useRef(null), undoRef = useRef([]), dispRef = useRef(null), lastPt = useRef(null);
  const drag = useRef(null);
  const boxW = Math.min(typeof window!=="undefined"?window.innerWidth:400, 520) - 32;
  const boxH = Math.round((typeof window!=="undefined"?window.innerHeight:700) * 0.46);
  useEffect(()=>{
    const im = new Image();
    im.onload = ()=>{
      const sc = Math.min(boxW/im.naturalWidth, boxH/im.naturalHeight);
      const dw = im.naturalWidth*sc, dh = im.naturalHeight*sc;
      setImg({ el: im, sc, dw, dh });
      const det = scanDetect(im);
      if(det){ setRect({ x: det.x0*dw, y: det.y0*dh, w: (det.x1-det.x0)*dw, h: (det.y1-det.y0)*dh }); setAutoFrame(true); }
      else setRect({ x: dw*0.15, y: dh*0.15, w: dw*0.7, h: dh*0.7 });
    };
    im.src = src;
  },[src]);
  const MIN = 40;
  const down = (mode)=>(e)=>{
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { mode, sx:e.clientX, sy:e.clientY, r:{...rect} };
  };
  const move = (e)=>{
    const g = drag.current; if(!g || !img) return;
    const dx = e.clientX-g.sx, dy = e.clientY-g.sy, r = g.r;
    let { x, y, w, h } = r;
    const cl = (v,a,b)=>Math.max(a,Math.min(b,v));
    if(g.mode==="move"){ x = cl(r.x+dx,0,img.dw-r.w); y = cl(r.y+dy,0,img.dh-r.h); }
    else {
      let x1=r.x, y1=r.y, x2=r.x+r.w, y2=r.y+r.h;
      if(g.mode.includes("l")) x1 = cl(r.x+dx,0,x2-MIN);
      if(g.mode.includes("r")) x2 = cl(x2+dx,x1+MIN,img.dw);
      if(g.mode.includes("t")) y1 = cl(r.y+dy,0,y2-MIN);
      if(g.mode.includes("b")) y2 = cl(y2+dy,y1+MIN,img.dh);
      x=x1; y=y1; w=x2-x1; h=y2-y1;
    }
    setRect({x,y,w,h});
  };
  const up = ()=>{ drag.current=null; };

  const cutOut = ()=>{
    if(!img||!rect) return;
    const sx = rect.x/img.sc, sy = rect.y/img.sc, sw = rect.w/img.sc, sh = rect.h/img.sc;
    const k = Math.min(1, 1024/Math.max(sw,sh));
    const W = Math.max(1,Math.round(sw*k)), H = Math.max(1,Math.round(sh*k));
    const c = document.createElement("canvas"); c.width=W; c.height=H;
    const cx = c.getContext("2d", { willReadFrequently:true });
    cx.drawImage(img.el, sx, sy, sw, sh, 0, 0, W, H);
    cropRef.current = { c, W, H };
    const t = scanProcess(cropRef.current, shadow/100);
    baseRef.current = { canvas:t, data:t.getContext("2d",{willReadFrequently:true}).getImageData(0,0,t.width,t.height).data };
    setAng(0); setPx(0); setPy(0); setTab("shadow"); setBg("t");
    setCutVer(v=>v+1); setStep("edit");
  };

  // 影の除去(強さ変更時に再計算)
  useEffect(()=>{
    if(step!=="edit" || !cropRef.current) return;
    const id = setTimeout(()=>{
      const t = scanProcess(cropRef.current, shadow/100);
      baseRef.current = { canvas:t, data:t.getContext("2d",{willReadFrequently:true}).getImageData(0,0,t.width,t.height).data };
      setCutVer(v=>v+1);
    }, 150);
    return ()=>clearTimeout(id);
  },[shadow]);

  // 幾何補正(角度・奥行き)
  useEffect(()=>{
    if(step!=="edit" || !baseRef.current) return;
    const b = baseRef.current;
    const raf = requestAnimationFrame(()=>{
      let g;
      if(ang===0 && px===0 && py===0){ g=document.createElement("canvas"); g.width=b.canvas.width; g.height=b.canvas.height; g.getContext("2d").drawImage(b.canvas,0,0); }
      else g = scanWarp(b.canvas.width,b.canvas.height,b.data,ang,px,py,800);
      geoRef.current = g;
      const e = document.createElement("canvas"); e.width=g.width; e.height=g.height; e.getContext("2d").drawImage(g,0,0);
      editRef.current = e; undoRef.current = []; setUndoN(0); setVer(v=>v+1);
    });
    return ()=>cancelAnimationFrame(raf);
  },[step,ang,px,py,cutVer]);

  const redraw = ()=>{
    const cv = dispRef.current, e = editRef.current; if(!cv || !e) return;
    if(cv.width!==e.width || cv.height!==e.height){ cv.width=e.width; cv.height=e.height; }
    const cx = cv.getContext("2d"); cx.clearRect(0,0,cv.width,cv.height);
    if(bg!=="t"){ cx.fillStyle=bg; cx.fillRect(0,0,cv.width,cv.height); }
    cx.drawImage(e,0,0);
  };
  useEffect(()=>{ if(step==="edit") redraw(); },[ver,bg,tab,step]);

  // 消しゴム
  const pt = (e)=>{
    const cv=dispRef.current, r=cv.getBoundingClientRect();
    const sc=Math.min(r.width/cv.width, r.height/cv.height);
    const ox=(r.width-cv.width*sc)/2, oy=(r.height-cv.height*sc)/2;
    return { x:(e.clientX-r.left-ox)/sc, y:(e.clientY-r.top-oy)/sc, sc };
  };
  const dab = (x,y,rad)=>{
    const e=editRef.current, cx=e.getContext("2d");
    cx.save(); cx.beginPath(); cx.arc(x,y,rad,0,Math.PI*2);
    if(tool==="erase"){ cx.globalCompositeOperation="destination-out"; cx.fill(); }
    else { cx.clip(); cx.clearRect(0,0,e.width,e.height); cx.drawImage(geoRef.current,0,0); }
    cx.restore();
  };
  const eDown = (e)=>{
    if(tab!=="erase" || !editRef.current) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const c0=document.createElement("canvas"); c0.width=editRef.current.width; c0.height=editRef.current.height; c0.getContext("2d").drawImage(editRef.current,0,0);
    undoRef.current.push(c0); if(undoRef.current.length>8) undoRef.current.shift(); setUndoN(undoRef.current.length);
    const p=pt(e); lastPt.current=p; dab(p.x,p.y,(brush/2)/p.sc); redraw();
  };
  const eMove = (e)=>{
    if(tab!=="erase" || !lastPt.current) return;
    const p=pt(e), l=lastPt.current, rad=(brush/2)/p.sc;
    const dist=Math.hypot(p.x-l.x,p.y-l.y), step_=Math.max(1,rad/3), n=Math.ceil(dist/step_);
    for(let i=1;i<=n;i++) dab(l.x+(p.x-l.x)*i/n, l.y+(p.y-l.y)*i/n, rad);
    lastPt.current=p; redraw();
  };
  const eUp = ()=>{ lastPt.current=null; };
  const resetErase = ()=>{ // SCAN_V4
    if(!editRef.current || !geoRef.current) return;
    const c0=document.createElement("canvas"); c0.width=editRef.current.width; c0.height=editRef.current.height; c0.getContext("2d").drawImage(editRef.current,0,0);
    undoRef.current.push(c0); if(undoRef.current.length>8) undoRef.current.shift(); setUndoN(undoRef.current.length);
    const e=document.createElement("canvas"); e.width=geoRef.current.width; e.height=geoRef.current.height; e.getContext("2d").drawImage(geoRef.current,0,0);
    editRef.current=e; redraw();
  };
  const undo = ()=>{ const u=undoRef.current.pop(); if(!u) return; editRef.current=u; setUndoN(undoRef.current.length); redraw(); };

  const use = ()=>{
    if(!editRef.current) return;
    const c0 = scanTrim(editRef.current);
    const c = document.createElement("canvas"); c.width=c0.width; c.height=c0.height;
    const cx = c.getContext("2d");
    if(bg!=="t"){ cx.fillStyle=bg; cx.fillRect(0,0,c.width,c.height); }
    cx.drawImage(c0,0,0);
    const isPreset = ["#ffffff","#f2eee4","#e4e4e1","#1a1a18"].includes(bg.toLowerCase());
    if(bg!=="t" && !isPreset){
      try{ const nl=[bg, ...saved.filter(x=>x.toLowerCase()!==bg.toLowerCase())].slice(0,2); localStorage.setItem("stamps_scan_colors", JSON.stringify(nl)); }catch(e){}
    }
    const png = bg==="t";
    c.toBlob(blob=>{
      if(!blob) return;
      const f = new File([blob], `scan_${Date.now()}.${png?"png":"jpg"}`, { type: png?"image/png":"image/jpeg" });
      onDone({ url: c.toDataURL(png?"image/png":"image/jpeg",0.88), file: f });
    }, png?"image/png":"image/jpeg", 0.88);
  };

  const chk = "repeating-conic-gradient(#e4e4e1 0 25%,#fff 0 50%) 0 0/16px 16px";
  const chkS = "repeating-conic-gradient(#e4e4e1 0 25%,#fff 0 50%) 0 0/10px 10px";
  const PRESETS = [["t",L.bgT],["#ffffff",L.bgW],["#F2EEE4",L.bgC],["#E4E4E1",L.bgG],["#1A1A18",L.bgB]];
  const allKeys = [...PRESETS.map(p=>p[0]), ...saved];
  const isCustom = bg!=="t" && !allKeys.some(k=>k.toLowerCase()===bg.toLowerCase());
  const handle = (m, style) => (
    <div key={m} onPointerDown={down(m)} style={{position:"absolute",width:44,height:44,touchAction:"none",...style}}>
      <div style={{position:"absolute",width:22,height:22,borderColor:"#fff",borderStyle:"solid",borderWidth:0,
        ...(m.includes("t")?{top:22,borderTopWidth:4}:{bottom:22,borderBottomWidth:4}),
        ...(m.includes("l")?{left:22,borderLeftWidth:4}:{right:22,borderRightWidth:4})}}/>
    </div>
  );
  const dot = (k,name,key)=>{ const on=bg.toLowerCase()===k.toLowerCase(); return (
    <button key={key||k} onClick={()=>setBg(k)} style={{background:"none",border:"none",padding:0,cursor:"pointer",textAlign:"center",fontFamily:"inherit",fontSize:12,color:on?GREY:"#616168",fontWeight:on?700:400}}>
      <i style={{display:"block",width:42,height:42,borderRadius:"50%",boxSizing:"border-box",margin:"0 auto",border:on?`3px solid ${GREY}`:"1px solid #D8D8D5",background:k==="t"?chkS:k}}/>
    </button>); };
  const slider = (label,val,set,min,max,step_,unit)=>(
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
      {label ? <span style={{width:46,fontSize:14,color:"#1A1A18"}}>{label}</span> : null}
      <input type="range" min={min} max={max} step={step_} value={val} onChange={e=>set(parseFloat(e.target.value))} style={{flex:1,accentColor:GREY}}/>
    </div>
  );
  const pill = (on)=>({flexShrink:0,padding:"7px 11px",borderRadius:999,fontSize:13,border:"none",background:on?GREY:"#EBEBEB",color:on?"#fff":"#616168",fontWeight:on?700:400,cursor:"pointer",fontFamily:"inherit"});
  const tbtn = (on,dis)=>({padding:"9px 13px",borderRadius:12,fontSize:14,background:"#fff",border:`1px solid ${on?GREY:"#D8D8D5"}`,color:dis?"#C8C8C5":(on?GREY:"#1A1A18"),fontWeight:on?700:400,cursor:"pointer",fontFamily:"inherit"});
  return (
    <div style={{position:"fixed",inset:0,zIndex:1300,background:step==="crop"?"#111":"#fff",display:"flex",flexDirection:"column",color:step==="crop"?"#fff":"#1A1A18",fontFamily:"inherit"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"calc(env(safe-area-inset-top) + 14px) 16px 12px"}}>
        <button onClick={step==="crop"?onCancel:()=>setStep("crop")} style={{background:"none",border:"none",color:"inherit",fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>{L.cancel}</button>
        <div style={{fontWeight:700,fontSize:16}}>{step==="crop"?L.title:L.result}</div>
        <div style={{width:60}}/>
      </div>
      {step==="crop" && img && rect && (
        <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center"}}>
          <div style={{fontSize:12,opacity:.8,marginBottom:8}}>{autoFrame ? L.hintAuto : L.hint}</div>
          <div onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{position:"relative",width:img.dw,height:img.dh,touchAction:"none",userSelect:"none"}}>
            <img src={src} draggable={false} style={{width:img.dw,height:img.dh,display:"block",pointerEvents:"none"}}/>
            <div onPointerDown={down("move")} style={{position:"absolute",left:rect.x,top:rect.y,width:rect.w,height:rect.h,border:"2px solid #fff",borderRadius:4,boxShadow:"0 0 0 999px rgba(0,0,0,.45)",touchAction:"none"}}/>
            {handle("tl", {left:rect.x-22,top:rect.y-22})}
            {handle("tr", {left:rect.x+rect.w-22,top:rect.y-22})}
            {handle("bl", {left:rect.x-22,top:rect.y+rect.h-22})}
            {handle("br", {left:rect.x+rect.w-22,top:rect.y+rect.h-22})}
          </div>
          <div style={{marginTop:"auto",width:"100%",boxSizing:"border-box",padding:"12px 16px calc(env(safe-area-inset-bottom) + 18px)"}}>
            <button onClick={cutOut} style={{width:"100%",padding:11,background:GREY,color:"#fff",border:"none",borderRadius:14,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{L.next}</button>
          </div>
        </div>
      )}
      {step==="edit" && (
        <div style={{flex:1,display:"flex",flexDirection:"column",minHeight:0}}>
          <div style={{margin:"0 20px",flex:1,minHeight:0,borderRadius:16,border:"1px solid #EBEBEB",background:bg==="t"?chk:"#F7F7F5",overflow:"hidden",position:"relative"}}>
            <canvas ref={dispRef} onPointerDown={eDown} onPointerMove={eMove} onPointerUp={eUp} onPointerCancel={eUp}
              style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"contain",touchAction:tab==="erase"?"none":"auto"}}/>
          </div>
          <div style={{display:"flex",justifyContent:"center",gap:6,margin:"12px 0 10px",padding:"0 8px",overflowX:"auto"}}>
            {[["shadow",L.tShadow],["angle",L.tAngle],["persp",L.tPersp],["erase",L.tErase],["bg",L.tBg]].map(([k,n])=>(
              <button key={k} onClick={()=>setTab(k)} style={pill(tab===k)}>{n}</button>))}
          </div>
          <div style={{minHeight:112,padding:"0 24px",boxSizing:"border-box"}}>
            {tab==="shadow" && (<>{slider("",shadow,setShadow,0,100,1)}<div style={{fontSize:12,color:"#616168",textAlign:"center"}}>{L.hintShadow}</div></>)}
            {tab==="angle" && (<>{slider("",ang,setAng,-45,45,0.5)}<div style={{fontSize:12,color:"#616168",textAlign:"center",marginTop:8}}>{L.hintGeo}</div></>)}
            {tab==="persp" && (<>{slider(L.vert,py,setPy,-50,50,1,"")}{slider(L.horz,px,setPx,-50,50,1,"")}<div style={{fontSize:12,color:"#616168",textAlign:"center"}}>{L.hintGeo}</div></>)}
            {tab==="erase" && (<>
              <div style={{display:"flex",background:"#EBEBEB",borderRadius:12,padding:3,marginBottom:10}}>
                {[["erase",L.toolErase],["restore",L.toolRestore]].map(([k,n])=>(
                  <button key={k} onClick={()=>setTool(k)} style={{flex:1,padding:"8px 0",border:"none",borderRadius:10,fontSize:14,fontFamily:"inherit",cursor:"pointer",background:tool===k?GREY:"transparent",color:tool===k?"#fff":"#616168",fontWeight:tool===k?700:400}}>{n}</button>))}
              </div>
              {slider("",brush,setBrush,12,90,1)}
              <div style={{display:"flex",justifyContent:"space-between",padding:"2px 4px 0"}}>
                <button onClick={undo} disabled={undoN===0} style={{background:"none",border:"none",padding:"8px 4px",fontSize:14,fontFamily:"inherit",cursor:"pointer",color:undoN===0?"#C8C8C5":GREY}}>{L.undo}</button>
                <button onClick={resetErase} disabled={undoN===0} style={{background:"none",border:"none",padding:"8px 4px",fontSize:14,fontFamily:"inherit",cursor:"pointer",color:undoN===0?"#C8C8C5":GREY}}>{L.reset}</button>
              </div>
            </>)}
            {tab==="bg" && (
              <div style={{display:"flex",justifyContent:"center",gap:14,flexWrap:"wrap",marginTop:8}}>
                {PRESETS.map(([k,n])=>dot(k,n))}
                {saved.map((k,i)=>dot(k,"",`s${i}`))}
                <label style={{position:"relative",cursor:"pointer",textAlign:"center",fontSize:12,color:isCustom?GREY:"#616168",fontWeight:isCustom?700:400}}>
                  <i style={{display:"flex",alignItems:"center",justifyContent:"center",width:42,height:42,borderRadius:"50%",boxSizing:"border-box",margin:"0 auto",fontStyle:"normal",fontSize:24,color:"#9B9B97",
                    border:isCustom?`3px solid ${GREY}`:"1px dashed #9B9B97",background:isCustom?bg:"#fff"}}>{isCustom?"":"+"}</i>
                  <input type="color" value={isCustom?bg:"#F4C7C3"} onChange={e=>setBg(e.target.value)} style={{position:"absolute",left:0,top:0,width:42,height:42,opacity:0,cursor:"pointer"}}/>
                </label>
              </div>)}
          </div>
          <div style={{padding:"10px 16px calc(env(safe-area-inset-bottom) + 20px)"}}>
            <button onClick={use} style={{width:"100%",padding:11,background:GREY,color:"#fff",border:"none",borderRadius:14,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit",marginBottom:8}}>{L.use}</button>
            <button onClick={onRetake} style={{width:"100%",padding:11,background:"#fff",color:"#1A1A18",border:"1px solid #D8D8D5",borderRadius:14,fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{L.retake}</button>
          </div>
        </div>
      )}
    </div>
  );
}


// ===== BOOK_V1: 地図の位置関係でランダム配置するスタンプ帳 =====
function bookLayout(pts, seed){
  const W=360,H=480;
  let st=(seed*9301+49297)>>>0; const R=()=>{ st=(st*1664525+1013904223)>>>0; return st/4294967296; };
  const n=pts.length; if(!n) return [];
  const k=Math.cos(35*Math.PI/180);
  const xs=pts.map(p=>p.lng*k), ys=pts.map(p=>-p.lat);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const w=Math.max(x1-x0,0.3), h=Math.max(y1-y0,0.3);
  const sc=Math.min(W*0.86/w, H*0.86/h); // ATLAS_V2: 実際の地図スケール
  const cx=(x0+x1)/2, cy=(y0+y1)/2;
  const s0=W*0.075;
  const P=pts.map((p,i)=>{ const sz=s0*(0.85+R()*0.35); const tx=W/2+(xs[i]-cx)*sc, ty=H/2+(ys[i]-cy)*sc; return { p, s:sz, rot:(R()-.5)*14, tx, ty, x:tx+(R()-.5)*s0*0.1, y:ty+(R()-.5)*s0*0.1 }; });
  for(let it=0;it<30;it++){
    for(let a=0;a<n;a++) for(let b=a+1;b<n;b++){
      const dx=P[b].x-P[a].x, dy=P[b].y-P[a].y, dist=Math.hypot(dx,dy)||0.1, m=(P[a].s+P[b].s)*0.5*0.5; /* ATLASACC_V1 */
      if(dist<m){ const f=(m-dist)/2/dist; P[a].x-=dx*f; P[a].y-=dy*f; P[b].x+=dx*f; P[b].y+=dy*f; }
    }
    P.forEach(q=>{ const ddx=q.x-q.tx, ddy=q.y-q.ty, dd=Math.hypot(ddx,ddy), mx=q.s*0.4; if(dd>mx){ q.x=q.tx+ddx/dd*mx; q.y=q.ty+ddy/dd*mx; } q.x=Math.min(W-q.s/2,Math.max(q.s/2,q.x)); q.y=Math.min(H-q.s/2,Math.max(q.s/2,q.y)); });
  }
  const out=P.map(q=>({ p:q.p, l:(q.x-q.s/2)/W*100, t:(q.y-q.s/2)/H*100, w:q.s/W*100, h:q.s/H*100, rot:q.rot }));
  out.proj={k,sc,cx,cy,W,H};
  return out;
}
function BookView({ archives, thumb, thumbErr, onOpen, t }){
  const KEY="stamps_book_v1";
  const [pages,setPages]=useState([{id:1,seed:7}]);
  const [idx,setIdx]=useState(0);
  const [z,setZ]=useState({s:1,x:0,y:0});
  const boxRef=useRef(null); const gRef=useRef({moved:false});
  const zRef=useRef(z); zRef.current=z;
  useEffect(()=>{ try{ localStorage.removeItem(KEY); }catch(e){} },[]); // ATLASSEED_V1 固定配置（共有ページと同じ）
  const save=(pg,i)=>{ try{ localStorage.setItem(KEY,JSON.stringify({pages:pg,idx:i})); }catch(e){} };
  const all=archives.filter(a=>a.photos&&a.photos.length>0);
  const pts=all.filter(a=>a.lat!=null&&a.lng!=null&&!isNaN(Number(a.lat))&&!isNaN(Number(a.lng))).map(a=>({...a,lat:Number(a.lat),lng:Number(a.lng)}));
  const hidden=all.length-pts.length;
  const ptsKey=pts.map(p=>p.id).join(",");
  const layouts=useMemo(()=>pages.map(pg=>bookLayout(pts,pg.seed)),[ptsKey,pages]); // eslint-disable-line
  const cur=layouts[idx]||[];
  const landD=useMemo(()=>landPath(cur.proj),[layouts,idx]); // eslint-disable-line
  const landRef=useRef(null);
  useEffect(()=>{ const c=landRef.current; if(!c) return; try{ const A=document.createElement("canvas"); A.width=450; A.height=600; const ga=A.getContext("2d"); ga.scale(0.25,0.25); ga.translate(720,960); ga.fillStyle="#E2E2DF"; ga.fill(new Path2D(landD)); const gb=c.getContext("2d"); gb.clearRect(0,0,225,300); gb.imageSmoothingQuality="high"; gb.drawImage(A,0,0,225,300); }catch(e){} },[landD,pts.length]); // ATLASMAP_V3
  const go=(i)=>{ setIdx(i); setZ({s:1,x:0,y:0}); save(pages,i); };
  const shuffle=()=>{ const np=pages.map((pg,i)=>i===idx?{...pg,seed:Math.floor(Math.random()*1e6)+1}:pg); setPages(np); setZ({s:1,x:0,y:0}); save(np,idx); };
  const addPage=()=>{ const np=[...pages,{id:Date.now(),seed:Math.floor(Math.random()*1e6)+1}]; setPages(np); setIdx(np.length-1); setZ({s:1,x:0,y:0}); save(np,np.length-1); };
  const delPage=()=>{ if(pages.length<2) return; if(!confirm(t('bookDelConfirm'))) return; const np=pages.filter((_,i)=>i!==idx); const ni=Math.max(0,idx-1); setPages(np); setIdx(ni); setZ({s:1,x:0,y:0}); save(np,ni); };
  // ピンチ・ドラッグ・ホイール
  useEffect(()=>{
    const el=boxRef.current; if(!el) return;
    const clamp=(s,x,y)=>{ const r=el.getBoundingClientRect(); const lx=Math.min(0,r.width*(1-s)), hx=Math.max(0,r.width*(1-s)), ly=Math.min(0,r.height*(1-s)), hy=Math.max(0,r.height*(1-s)); return {s, x:Math.min(hx,Math.max(lx,x)), y:Math.min(hy,Math.max(ly,y))}; };
    const g=gRef.current;
    const dist=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
    const ts=(e)=>{ const r=el.getBoundingClientRect(); g.moved=false;
      if(e.touches.length===2){ const [a,b]=e.touches; g.mode="pinch"; g.d0=dist(a,b); g.z0={...zRef.current}; g.cx=(a.clientX+b.clientX)/2-r.left; g.cy=(a.clientY+b.clientY)/2-r.top; }
      else if(e.touches.length===1){ g.mode="pan"; g.sx=e.touches[0].clientX; g.sy=e.touches[0].clientY; g.z0={...zRef.current}; } };
    const tm=(e)=>{
      if(g.mode==="pinch"&&e.touches.length===2){ e.preventDefault(); g.moved=true; const [a,b]=e.touches; const s=Math.min(20,Math.max(0.35,g.z0.s*dist(a,b)/g.d0)); const wx=(g.cx-g.z0.x)/g.z0.s, wy=(g.cy-g.z0.y)/g.z0.s; setZ(clamp(s,g.cx-wx*s,g.cy-wy*s)); }
      else if(g.mode==="pan"&&e.touches.length===1&&g.z0.s!==1){ const dx=e.touches[0].clientX-g.sx, dy=e.touches[0].clientY-g.sy; if(Math.abs(dx)+Math.abs(dy)>4){ e.preventDefault(); g.moved=true; setZ(clamp(g.z0.s,g.z0.x+dx,g.z0.y+dy)); } } };
    const te=()=>{ g.mode=null; setTimeout(()=>{g.moved=false;},60); };
    const wh=(e)=>{ e.preventDefault(); const r=el.getBoundingClientRect(); const z0=zRef.current; const s=Math.min(20,Math.max(0.35,z0.s*(e.deltaY<0?1.15:1/1.15))); const cx=e.clientX-r.left, cy=e.clientY-r.top; const wx=(cx-z0.x)/z0.s, wy=(cy-z0.y)/z0.s; setZ(clamp(s,cx-wx*s,cy-wy*s)); };
    el.addEventListener("touchstart",ts,{passive:true}); el.addEventListener("touchmove",tm,{passive:false}); el.addEventListener("touchend",te); el.addEventListener("touchcancel",te); el.addEventListener("wheel",wh,{passive:false});
    return ()=>{ el.removeEventListener("touchstart",ts); el.removeEventListener("touchmove",tm); el.removeEventListener("touchend",te); el.removeEventListener("touchcancel",te); el.removeEventListener("wheel",wh); };
  },[pts.length]);
  const gb={border:"1.5px solid #9B9B97",borderRadius:999,padding:"7px 14px",fontSize:12,fontWeight:700,color:"#616168",background:"#fff",cursor:"pointer",fontFamily:"inherit"};
  if(pts.length===0) return (<div style={{padding:"40px 24px 120px",textAlign:"center",color:"#9B9B97",fontSize:13,lineHeight:1.7}}>{t('bookEmpty')}</div>);
  return (
    <div style={{padding:"20px 16px 120px"}}>
      <div ref={boxRef} data-zoom={z.s!==1?"1":"0"} style={{position:"relative",marginTop:0,width:"100%",aspectRatio:"3 / 4",background:"#fff",border:"1px solid #E3E3E0",borderRadius:14,overflow:"hidden",touchAction:z.s!==1?"none":"pan-y",userSelect:"none",WebkitUserSelect:"none"}}>
        <div style={{position:"absolute",inset:0,transformOrigin:"0 0",transform:`translate(${z.x}px,${z.y}px) scale(${z.s})`}}>
          <canvas ref={landRef} width={225} height={300} style={{position:"absolute",left:"-200%",top:"-200%",width:"500%",height:"500%",pointerEvents:"none",opacity:.5}}/>
          {cur.map(q=>(
            <div key={q.p.id} onClick={()=>{ if(gRef.current.moved) return; onOpen(q.p); }} style={{position:"absolute",left:q.l+"%",top:q.t+"%",width:q.w+"%",height:q.h+"%",transform:`rotate(${q.rot}deg) scale(${Math.pow(Math.max(z.s,1),-0.75)})`,cursor:"pointer",background:"transparent"}}> {/* ATLASMAP_V4 */} {/* ATLASMAP_V6 */}
              <KeyImg className="atlas-img" src={(z.s>6||/\.png(\?.*)?$/i.test(q.p.photos[0]))?q.p.photos[0]:thumb(q.p.photos[0])} onError={thumbErr(q.p.photos[0])} draggable={false} loading="lazy" style={{width:"100%",height:"100%",objectFit:"contain",display:"block",pointerEvents:"none"}}/>
            </div>
          ))}
        </div>
        <div style={{position:"absolute",left:0,right:0,bottom:6,textAlign:"center",fontSize:10,color:"#B5B5B0",pointerEvents:"none"}}></div>
      </div>
      <div style={{fontSize:11,color:"#9B9B97",marginTop:10,textAlign:"center"}}>{t('bookHint')}{hidden>0 && <><br/>{t('bookHidden')}（{hidden}）</>}</div>
      {/* ATLAS_V3 */}
    </div>
  );
}
export default function App({ initialUserId } = {}) { // SHARELANDING_V1
  const isNative = Capacitor.getPlatform() !== 'web';
  const [tab, setTab]             = useState("map");
  const [selSpot, setSelSpot]     = useState(null);
  const [overlay, setOverlay]     = useState(null); // "form"|"detail"
  const [ciText, setCiText]       = useState("");
  const [ciVis, setCiVis]         = useState("public");
  const [ciCat, setCiCat]         = useState("");
  const [ciLimited, setCiLimited]   = useState(false);
  const [ciDateFrom, setCiDateFrom] = useState("");
  const [ciDateTo, setCiDateTo]     = useState("");
  const [ciEventName, setCiEventName] = useState("");
  const [ciPeriodOpen, setCiPeriodOpen] = useState(false);
  const [spotInfoOpen, setSpotInfoOpen] = useState(false);
  const [hoursInput, setHoursInput] = useState(false);
  const [locInput, setLocInput] = useState(false);
  const [rallyInput, setRallyInput] = useState(false);
  const [rallyCards, setRallyCards] = useState([]); /* RALLYLIST_V1 */
  const [rallyOpen, setRallyOpen] = useState(null);
  const [rallyPosts, setRallyPosts] = useState(null);
  const [pinLv, setPinLv] = useState(1); /* PINZOOM_V1 */
  const [infoEdit, setInfoEdit] = useState(false);
  const [editPeriodOpen, setEditPeriodOpen] = useState(false);
  const [eventSuggestions, setEventSuggestions] = useState([]);
  const [activeEventTags, setActiveEventTags] = useState([]);
  const [ciHours, setCiHours] = useState("");
  const [ciLocation, setCiLocation] = useState("");
  const [showSpotEdit, setShowSpotEdit] = useState(false);
  const [showAllPosts, setShowAllPosts] = useState(false);
  const [expandedPosts, setExpandedPosts] = useState([]);
  const [timelineMenu, setTimelineMenu] = useState(null); // item.id
  const [editingCheckin, setEditingCheckin] = useState(null);
  const [editNote, setEditNote] = useState("");
  const [editDt, setEditDt] = useState(""); // ARCEDIT_V1
  const [editPhotos, setEditPhotos] = useState([]);
  const [editLimited, setEditLimited] = useState(false);
  const [editEventName, setEditEventName] = useState("");
  const [editDateFrom, setEditDateFrom] = useState("");
  const [editDateTo, setEditDateTo] = useState("");
  const [editHours, setEditHours] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [dbSpots, setDbSpots] = useState([]);
  const [scanSrc, setScanSrc] = useState(null); // SCAN_V1
  const scanInputRef = useRef(null);
  const [qcOpen, setQcOpen] = useState(false); // QUICK_V1
  const [mpTab, setMpTab] = useState("all"); // BOOK_V1
  // SWIPE_MP_V1: マイページのタブを横スワイプで切替 / 詳細を左右スワイプで前後の投稿へ
  const [userFrameOk, setUserFrameOk] = useState(null);
  const mpSw = useRef({x:null});
  const mpTs = (e) => { if(e.touches.length!==1){ mpSw.current={x:null}; return; } const tt=e.touches[0]; mpSw.current={x:tt.clientX,y:tt.clientY,skip:!!(e.target.closest && e.target.closest('[data-zoom="1"]'))}; };
  const mpTe = (e) => { const sw=mpSw.current; if(sw.x==null||sw.skip) return; const tt=e.changedTouches[0]; const dx=tt.clientX-sw.x, dy=tt.clientY-sw.y; mpSw.current={x:null}; if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.6) return; const order=["all","folders"]; /* ATLASOFF_V1 */ const i=order.indexOf(mpTab); const n=dx<0?i+1:i-1; if(n<0||n>=order.length) return; setMpTab(order[n]); };
  const arcSw = useRef({x:null});
  const arcDir = useRef("n");
  const [arcOther, setArcOther] = useState(null); /* OTHERARC_V1 */
  const arcTs = (e) => { if(e.touches.length!==1){ arcSw.current={x:null}; return; } const tt=e.touches[0]; arcSw.current={x:tt.clientX,y:tt.clientY,skip:!!(e.target.closest && e.target.closest('[data-noswipe="1"]'))}; };
  const arcTe = (e) => { const sw=arcSw.current; if(sw.x==null||sw.skip||!selArc) return; const tt=e.changedTouches[0]; const dx=tt.clientX-sw.x, dy=tt.clientY-sw.y; arcSw.current={x:null}; if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.6) return;
    const base=arcOther ? arcOther.list : ((selGroup && selGroup.id!=="all" && selGroup.items && selGroup.items.length>0) ? selGroup.items : archives);
    const seq=base.filter(a=>a.photos&&a.photos.length>0); const i=seq.findIndex(a=>a.id===selArc.id); if(i<0) return;
    const n=dx<0?i+1:i-1; if(n<0||n>=seq.length) return;
    arcDir.current=dx<0?"l":"r"; setSelArc(seq[n]); const el=document.querySelector(".arc-overlay"); if(el&&el.scrollTo) el.scrollTo(0,0); };
  const [qcSpot, setQcSpot] = useState(null);
  const [qcInfoEditFor, setQcInfoEditFor] = useState(""); /* QCINFO_V2 */
  const [qcSearching, setQcSearching] = useState(false); /* QCSEARCH_V1 */
  const [qcQ, setQcQ] = useState("");
  const [qcRes, setQcRes] = useState([]);
  const [qcLoad, setQcLoad] = useState(false);
  useEffect(()=>{ setCiHours(""); setCiLocation(""); setHoursInput(false); setLocInput(false); setQcInfoEditFor(""); },[qcSpot?.id, qcSpot?.name]); /* QCINFO_V3 */
  const [qcAuto, setQcAuto] = useState(false);
  const [qcFull, setQcFull] = useState(false);
  const [qcDy, setQcDy] = useState(0);
  const [qcDragging, setQcDragging] = useState(false);
  const [pickFor, setPickFor] = useState(null);
  const [fabMenu, setFabMenu] = useState(false); /* SPOTADD_V1 */
  const [siSpot, setSiSpot] = useState(null);
  const [siHours, setSiHours] = useState("");
  const [siLoc, setSiLoc] = useState("");
  const [siEdit, setSiEdit] = useState(false);
  const [siSaving, setSiSaving] = useState(false);
  const [placeConfirm, setPlaceConfirm] = useState(null); /* PLACECONFIRM_V1 */
  const qcDrag = useRef(null);
  const scanInputRef2 = useRef(null);
  const [savedSpots, setSavedSpots] = useState([]);
  const [mapFilter, setMapFilter]   = useState("all"); // "all"|"saved"|"checkedin"
  const [showSaved, setShowSaved]   = useState(false);
  const [hasPrev, setHasPrev]     = useState(false);
  const [ciPhotos, setCiPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [checkins, setCheckins]   = useState(0);
  const [viewMode, setViewMode]   = useState("grid"); // "grid"|"list"
  const [selArc, setSelArc]       = useState(null);
  useEffect(()=>{ if(!selArc) setArcOther(null); },[selArc]); /* ARCOWN_V2 */
  const [selGroup, setSelGroup]   = useState(null); // {title, items[]}
  const [archives, setArchives]   = useState([]);
  const [archivesReady, setArchivesReady] = useState(false); // CITIP_V1
  const [spotCheckins, setSpotCheckins] = useState([]);
  const [viewUser, setViewUser] = useState(null);
  const [shareLanding, setShareLanding] = useState(!!initialUserId);
  const landedRef = useRef(false); /* SHARELANDING_V3 */
  useEffect(()=>{ if(initialUserId){ openUserProfile(initialUserId); } },[]); // eslint-disable-line
  useEffect(()=>{ if(overlay==="user"){ landedRef.current=true; } else if(landedRef.current){ setShareLanding(false); } },[overlay]);
  const [viewUserPosts, setViewUserPosts] = useState([]);
  const [catSel, setCatSel]       = useState("All");
  const [searchQ, setSearchQ]     = useState("");
  const [newCiOpen, setNewCiOpen] = useState(false);
  const [spotSearch, setSpotSearch] = useState("");
  const [nearbyOpen, setNearbyOpen] = useState(false);
  const [nearbySearch, setNearbySearch] = useState("");
  const [nearbyGeoResults, setNearbyGeoResults] = useState([]);
const [nearbyGeoLoading, setNearbyGeoLoading] = useState(false);
  const [geoResults, setGeoResults] = useState([]);
const [geoLoading, setGeoLoading] = useState(false);
const [sessionToken] = useState(()=>crypto.randomUUID());
const [user, setUser] = useState(null);
  const [blockedIds, setBlockedIds] = useState([]);
  const [feedTab, setFeedTab] = useState("all");
  const [feed, setFeed] = useState([]);
  const [saveCounts, setSaveCounts] = useState({}); /* SAVECOUNT_V1 */
  useEffect(()=>{
    const ids=[...new Set(feed.map(x=>x.spot_id).filter(Boolean).map(String))].filter(i=>!i.startsWith("pub-"));
    if(!ids.length) return;
    supabase.rpc("spot_save_counts",{ids}).then(({data,error})=>{
      if(error||!data) return;
      const m={}; data.forEach(r=>{ m[String(r.spot_id)]=Number(r.cnt)||0; });
      setSaveCounts(m);
    });
  },[feed]);
  const [likeCounts, setLikeCounts] = useState({}); /* LIKE_V1 */
  const [likedSet, setLikedSet] = useState({});
  const [likePop, setLikePop] = useState(null);
  useEffect(()=>{
    const ids=[...new Set(feed.map(x=>String(x.id)))];
    if(!ids.length) return;
    supabase.rpc("checkin_like_counts",{ids}).then(({data,error})=>{
      if(error||!data) return;
      const m={}; data.forEach(r=>{ m[String(r.checkin_id)]=Number(r.cnt)||0; });
      setLikeCounts(m);
    });
    if(user){
      supabase.from("checkin_likes").select("checkin_id").eq("user_id",user.id).in("checkin_id",ids).then(({data,error})=>{
        if(error||!data) return;
        const m={}; data.forEach(r=>{ m[String(r.checkin_id)]=true; });
        setLikedSet(m);
      });
    } else setLikedSet({});
  },[feed, user?.id]);
  const [reactCounts, setReactCounts] = useState({}); /* REACTIONS_V1 */
  const [myReacts, setMyReacts] = useState({});
  const [reactPicker, setReactPicker] = useState(null);
  useEffect(()=>{
    const ids=[...new Set(feed.map(x=>String(x.id)))];
    if(!ids.length) return;
    supabase.rpc("checkin_reaction_counts",{ids}).then(({data,error})=>{
      if(error||!data) return;
      const m={}; data.forEach(r=>{ const k=String(r.checkin_id); (m[k]=m[k]||{})[r.emoji]=Number(r.cnt)||0; });
      setReactCounts(m);
    });
    if(user){
      supabase.from("checkin_reactions").select("checkin_id,emoji").eq("user_id",user.id).in("checkin_id",ids).then(({data,error})=>{
        if(error||!data) return;
        const m={}; data.forEach(r=>{ const k=String(r.checkin_id); (m[k]=m[k]||{})[r.emoji]=true; });
        setMyReacts(m);
      });
    } else setMyReacts({});
  },[feed, user?.id]);
  const [feedLimit, setFeedLimit] = useState(30);
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedHasMore, setFeedHasMore] = useState(false);
  const [feedBarHidden, setFeedBarHidden] = useState(false);
  const feedLastY = useRef(0);
  const homeScrollY = useRef(0);
  const feedTrack = useRef(null);
  const feedTouch = useRef(null);
  const [feedAnimating, setFeedAnimating] = useState(false);
  useEffect(()=>{
    setFeedAnimating(true);
    const tm = setTimeout(()=>setFeedAnimating(false), 330);
    return ()=>clearTimeout(tm);
  },[feedTab]);
  const feedTS = (e)=>{
    const p = e.touches[0];
    feedTouch.current = { x:p.clientX, y:p.clientY, t:e.target, mode:null, w:e.currentTarget.clientWidth, dx:0 };
  };
  const feedTM = (e)=>{
    const s = feedTouch.current; if(!s) return;
    const p = e.touches[0];
    const dx = p.clientX - s.x, dy = p.clientY - s.y;
    if(s.mode===null){
      if(Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      let el = s.t, blocked = false;
      while(el && el !== e.currentTarget){
        if(el.scrollWidth > el.clientWidth+2 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)){ blocked = true; break; }
        el = el.parentElement;
      }
      s.mode = (!blocked && Math.abs(dx) > Math.abs(dy)*1.3) ? "h" : "v";
      if(s.mode==="h"){
        setFeedAnimating(true);
        if(feedTrack.current) feedTrack.current.style.transition = "none";
      }
    }
    if(s.mode!=="h" || !feedTrack.current) return;
    s.dx = dx;
    const base = feedTab==="mine" ? -s.w : 0;
    let v = base + dx;
    if(v > 0) v = v*0.3;
    if(v < -s.w) v = -s.w + (v + s.w)*0.3;
    feedTrack.current.style.transform = `translateX(${v}px)`;
  };
  const feedTE = ()=>{
    const s = feedTouch.current; feedTouch.current = null;
    if(!s || s.mode!=="h" || !feedTrack.current) return;
    let target = feedTab;
    if(s.dx < -s.w*0.25 && feedTab==="all") target = "mine";
    if(s.dx > s.w*0.25 && feedTab==="mine") target = "all";
    feedTrack.current.style.transition = "transform .28s cubic-bezier(.3,.8,.3,1)";
    feedTrack.current.style.transform = target==="mine" ? "translateX(-50%)" : "translateX(0)";
    setFeedTab(target);
    setTimeout(()=>setFeedAnimating(false), 320);
  };
  const [userLocation, setUserLocation] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [photoViewer, setPhotoViewer] = useState(null);
  const closeAnimated = (selector, doClose) => {
    const el = document.querySelector(selector);
    if(!el){ doClose(); return; }
    el.classList.add("closing");
    setTimeout(()=>{ doClose(); el.classList.remove("closing"); }, 220);
  };
  useEffect(()=>{ if(selSpot) setShowSaved(false); },[selSpot]); /* SAVEDPOP_V1 */
  useEffect(()=>{ /* NAVSHRINK_V1 */
    const last = new WeakMap();
    const setSmall = (on)=>{
      const n=document.querySelector(".bnav"), f=document.querySelector(".fab");
      if(n) n.classList.toggle("nav-small",on);
      if(f) f.classList.toggle("fab-small",on);
    };
    setSmall(false);
    if(tab==="map") return;
    const onScroll = (e)=>{
      const el=e.target;
      if(!el || typeof el.scrollTop!=="number" || !el.closest) return;
      if(el.closest(".saved-panel,.bsheet,.overlay,.new-ci-overlay")) return;
      const y=el.scrollTop, prev=last.get(el)??y;
      const d=y-prev;
      if(d>8 && y>40){ setSmall(true); last.set(el,y); }
      else if(d<-8 || y<=40){ setSmall(false); last.set(el,y); }
    };
    document.addEventListener("scroll", onScroll, true);
    return ()=>{ document.removeEventListener("scroll", onScroll, true); setSmall(false); };
  },[tab]);
  useEffect(()=>{ /* SWIPECLOSE_V1 */
    const SHEETS = ".overlay.sd-sheet.open,.saved-panel:not(.hidden),.new-ci-overlay.pick-sheet,.si-sheet";
    let g = null;
    const getScroller = (t, sheet)=>{
      let e = t;
      while(e && e !== sheet.parentElement){
        if(e.scrollHeight > e.clientHeight + 2){
          const oy = getComputedStyle(e).overflowY;
          if(oy==="auto" || oy==="scroll") return e;
        }
        if(e === sheet) break;
        e = e.parentElement;
      }
      return null;
    };
    const closeFor = (sheet)=>{
      let el = null;
      if(sheet.matches(".saved-panel")) el = sheet.querySelector(".saved-grab");
      else {
        const all = document.querySelectorAll(".sheet-bd");
        el = all[all.length-1] || null;
      }
      if(el) el.click();
    };
    const onStart = (e)=>{
      const t = e.target; if(!t || !t.closest) return;
      const sheet = t.closest(SHEETS);
      if(!sheet || e.touches.length!==1){ g=null; return; }
      const sc = getScroller(t, sheet);
      g = { sheet, y:e.touches[0].clientY, x:e.touches[0].clientX, top: !sc || sc.scrollTop<=0, t:Date.now() };
    };
    const onEnd = (e)=>{
      if(!g) return;
      const c = e.changedTouches[0]; const dy = c.clientY - g.y, dx = Math.abs(c.clientX - g.x);
      const quick = (Date.now()-g.t) < 700;
      if(g.top && dy>(quick?36:70) && dx < dy*0.8) closeFor(g.sheet);
      g = null;
    };
    document.addEventListener("touchstart", onStart, {passive:true});
    document.addEventListener("touchend", onEnd, {passive:true});
    return ()=>{ document.removeEventListener("touchstart", onStart); document.removeEventListener("touchend", onEnd); };
  },[]);
  const [mapSearchOpen, setMapSearchOpen] = useState(false); /* SEARCHREG_V1 */
  const [mapSearchQ, setMapSearchQ] = useState("");
  const [spotSort, setSpotSort] = useState("near");
  const [sortMenu, setSortMenu] = useState(false);
  const [mapSearchMounted, setMapSearchMounted] = useState(false); /* SEARCHREG_V2 */
  const searchInputRef = useRef(null);
  const openMapSearch = () => {
    setMapSearchMounted(true); setMapSearchOpen(true); setSortMenu(false);
    if(!userLocation && navigator.geolocation) navigator.geolocation.getCurrentPosition(pos=>setUserLocation({lat:pos.coords.latitude,lng:pos.coords.longitude}),()=>{});
    setTimeout(()=>{ try{ searchInputRef.current && searchInputRef.current.focus(); }catch(e){} }, 320);
  };
  const closeMapSearch = () => {
    setSortMenu(false); setMapSearchOpen(false); setMapSearchQ("");
    try{ searchInputRef.current && searchInputRef.current.blur(); }catch(e){}
    setTimeout(()=>setMapSearchMounted(false), 280);
  };
  const askLoc = () => {
    if(userLocation || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(pos=>setUserLocation({lat:pos.coords.latitude,lng:pos.coords.longitude}),()=>{});
  };
  const sortSpots = (list) => {
    const a = [...list];
    if(spotSort==="new") a.sort((x,y)=>String(y.spot_created_at||"").localeCompare(String(x.spot_created_at||"")));
    else if(spotSort==="count") a.sort((x,y)=>spotCount(y.id,y.name)-spotCount(x.id,x.name));
    else if(userLocation) { const d=(z)=>(z.lat&&z.lng)?calcDist(userLocation.lat,userLocation.lng,z.lat,z.lng):1e9; a.sort((x,y)=>d(x)-d(y)); }
    return a;
  };
  const pickSearchSpot = (sp) => {
    closeMapSearch(); setShowSaved(false);
    if(window.__mapboxFlyTo) window.__mapboxFlyTo(sp.lng, sp.lat);
    if(selSpot) setSheetSwitch(true);
    if(mapFilter==="all") setSheetList(nearSpots(sp)); else { setMapFilter("all"); setSheetList([sp]); }
    setSelSpot(sp);
  };
  const closeSheet = () => {
    const els = Array.from(document.querySelectorAll(".bsheet-card"));
    els.forEach(el=>el.classList.add("closing"));
    const el = els[0];
    setTimeout(()=>{ if(el && el.isConnected && el.classList.contains("closing")) setSelSpot(null); }, 200);
  };
  const [pvDrag, setPvDrag] = useState(0);
  const [pvDragging, setPvDragging] = useState(false);
  const [pvZoom, setPvZoom] = useState({s:1,x:0,y:0}); // PINCH_V1
  const pvG = useRef({mode:"",lastTap:0,cw:300,ch:300,cx:0,cy:0,d0:1,s0:1,x0:0,y0:0,r0x:0,r0y:0,sx:0,sy:0,ox:0,oy:0,moved:false});
  useEffect(()=>{ setPvZoom({s:1,x:0,y:0}); },[photoViewer?.imgIdx, photoViewer?.postIdx, !!photoViewer]);
  const closePhotoViewer = () => {
    const el = document.querySelector(".photo-viewer");
    if(el) el.classList.add("closing");
    setTimeout(()=>setPhotoViewer(null), 200);
  };
  const [detailPhotoIdx, setDetailPhotoIdx] = useState(0);
  const [profile, setProfile] = useState({
    name:"", location:"", bio:"", avatar_url:"", handle:""
  });
  const [profileEditOpen, setProfileEditOpen] = useState(false);
  const [profHintOff, setProfHintOff] = useState(true); /* PROFHINT_V1 */
  useEffect(()=>{ try{ setProfHintOff(localStorage.getItem("stamps_prof_hint_off")==="1"); }catch(e){ setProfHintOff(false); } },[]);
  const [editDraft, setEditDraft] = useState({name:"",location:"",bio:"",avatar_url:"",handle:""});
  const [cropSrc, setCropSrc] = useState(null); // {posts:[], postIdx:0, imgIdx:0}
const [creatorAvatar, setCreatorAvatar] = useState("");
  const [folders, setFolders]       = useState([]);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [folderCoverFile, setFolderCoverFile] = useState(null);
  const [folderCoverPreview, setFolderCoverPreview] = useState(null);
  const [folderCoverRemoved, setFolderCoverRemoved] = useState(false);
  const [folderName, setFolderName]   = useState("");
  const [folderPhotos, setFolderPhotos] = useState([]); // mock photo list
  const [editingFolderId, setEditingFolderId] = useState(null);
  const [folderMenuOpen, setFolderMenuOpen] = useState(null);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showFolderPicker, setShowFolderPicker] = useState(false);
  const [toast, setToast]         = useState({msg:"",type:""});
  const [toastOn, setToastOn]     = useState(false);
  const [celebrate, setCelebrate] = useState(null); /* CELEBRATE_V1 */
  const prevCelebrate = useRef(null); /* REVIEW_V1 */
  useEffect(()=>{
    const was = prevCelebrate.current; prevCelebrate.current = celebrate;
    if(!(was && !celebrate)) return;
    if(!isNative || !user || archives.length < 5) return;
    let last = 0; try{ last = parseInt(localStorage.getItem("stamps_review_asked")||"0",10)||0; }catch(e){}
    if(last && Date.now()-last < 120*24*3600*1000) return;
    setTimeout(()=>{ try{ localStorage.setItem("stamps_review_asked", String(Date.now())); }catch(e){} try{ Promise.resolve(InAppReviewNative.requestReview()).catch(()=>{}); }catch(e){} }, 800);
  },[celebrate]);
  const [cropIdx, setCropIdx] = useState(null); /* CROP_V1 */
  const [fbOpen, setFbOpen] = useState(false); /* FEEDBACK_V1 */
  const [pageSheet, setPageSheet] = useState(null); /* PAGESHEET_V1 */
  const [chainOpen, setChainOpen] = useState({}); /* FEEDFOLD_V1 */
  const [bmPop, setBmPop] = useState(null); /* SAVEPOP_V1 */
  useEffect(()=>{ /* SHEETUNIFY_V1 modal-sheet swipe-down */
    let st=null;
    const ts=(e)=>{ const sh=e.target.closest&&e.target.closest(".modal-sheet,.profile-edit-overlay"); if(!sh||e.target.closest("textarea,input")){ st=null; return; } let el=e.target, sc=sh.scrollTop>0; while(!sc&&el&&el!==sh){ if(el.scrollHeight>el.clientHeight+1&&el.scrollTop>0) sc=true; el=el.parentElement; } st=sc?null:{y:e.touches[0].clientY,sh,dy:0}; };
    const tm=(e)=>{ if(!st) return; const d=e.touches[0].clientY-st.y; st.dy=d>0?d:0; st.sh.style.transition="none"; st.sh.style.transform=`translateY(${st.dy}px)`; };
    const te=()=>{ if(!st) return; const {sh,dy}=st; st=null; sh.style.transition="transform .2s"; sh.style.transform=""; if(dy>70){ const bd=sh.closest(".modal-backdrop")||document.querySelector("[data-sheet-bd]"); if(bd) bd.click(); } };
    document.addEventListener("touchstart",ts,{passive:true});
    document.addEventListener("touchmove",tm,{passive:true});
    document.addEventListener("touchend",te);
    return ()=>{ document.removeEventListener("touchstart",ts); document.removeEventListener("touchmove",tm); document.removeEventListener("touchend",te); };
  },[]);
  const [fbCat, setFbCat] = useState(0);
  const [fbText, setFbText] = useState("");
  const [fbSending, setFbSending] = useState(false);
  const [editCropQ, setEditCropQ] = useState([]); /* EDITPHOTO_V1 */
  const [sheetList, setSheetList] = useState([]); /* MAPCARDS_V1 */
  const [sheetSwitch, setSheetSwitch] = useState(false); /* PINSWITCH_V2 */
  const nearSpots = (sel) => {
    if(!(sel && sel.lat && sel.lng)) return [sel];
    const f = dbSpots.filter(x=>x.lat&&x.lng&&x.id!==sel.id&&x.name!==sel.name).filter(x=>{
      if(mapFilter==="saved") return isSaved(x);
      if(mapFilter==="checkedin") return isCheckedIn(x);
      if(mapFilter==="updated") return isStampUpdated(x);
      return true;
    });
    f.sort((a,b)=>calcDist(sel.lat,sel.lng,a.lat,a.lng)-calcDist(sel.lat,sel.lng,b.lat,b.lng));
    return [sel,...f.slice(0,9)];
  };
  useEffect(()=>{ if(selSpot && !sheetList.find(x=>x.id===selSpot.id)) setSheetList(nearSpots(selSpot)); },[selSpot]);
  useEffect(()=>{ if(!selSpot) setSheetSwitch(false); },[selSpot]);
  const sendFeedback = async () => {
    if(fbSending) return;
    if(!fbText.trim()){ showToast(t('fbEmpty')); return; }
    setFbSending(true);
    try{
      const FB=["使いにくい","不具合","こうしてほしい","その他"];
      const info=[`user_id: ${user?.id||"未ログイン"}`,`name: ${profile.name||""}`,`handle: ${profile.handle||""}`,`app: ${isNative?"iOS app":"web"}`,`UA: ${navigator.userAgent}`].join("\n");
      const res = await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({purpose:"ご意見（アプリ内）／"+FB[fbCat],name:profile.name||"",email:"",message:fbText.trim()+"\n\n---\n"+info})});
      if(res.ok){ showToast(t('fbThanks'),"ok"); setFbOpen(false); setFbText(""); setFbCat(0); }
      else showToast(t('fbFail'));
    }catch(e){ showToast(t('fbFail')); }
    setFbSending(false);
  };
  const [otpEmail, setOtpEmail]   = useState("");
  const [menuOpen, setMenuOpen]   = useState(false);
  const [selArcFolderName, setSelArcFolderName] = useState("");
  const [arcMenuOpen, setArcMenuOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [otpOpen, setOtpOpen]     = useState(false);
  const [otpCode, setOtpCode]     = useState("");
  const [mounted, setMounted]     = useState(false);
  // ブラウザの言語設定から表示言語を自動判定（ja/en/zh。それ以外はja）
  const [lang] = useState(()=>{
    const bl = (typeof navigator!=="undefined" ? navigator.language||navigator.userLanguage||"" : "").toLowerCase();
    if(bl.startsWith("en")) return "en";
    if(bl.startsWith("zh")) return "zh";
    return "ja";
  });
  const t = (key, vars) => {
    let s = T[key]?.[lang] ?? T[key]?.ja ?? key;
    if(vars) Object.entries(vars).forEach(([k,v])=>{ s = s.replace(`{${k}}`, v); });
    return s;
  };
  const catLabel = (cat) => {
    if(!cat) return "";
    const v = CATEGORY_LABELS[lang]?.[cat] || CATEGORY_LABELS.ja[cat]; if(v) return v; return /^[a-z0-9_]+$/.test(cat) ? "" : cat;
  };
useEffect(()=>{ setMounted(true); setIsDesktop(window.innerWidth>768); },[]);
const [listDragging, setListDragging] = useState(false);
const listTouch = useRef(null);
const listTrack = useRef(null);
const listBusy = useRef(false);
useEffect(()=>{ /* RALLYLIST_V1 */
  supabase.from("checkins").select("event_name,date_to,spot_id,spot_name,user_id,photo_urls,created_at").not("event_name","is",null).order("created_at",{ascending:false}).limit(2000)
    .then(({data})=>{
      const today = new Date().toISOString().slice(0,10);
      const g = {};
      (data||[]).forEach(d=>{
        if(!d.event_name) return;
        const r = g[d.event_name] || (g[d.event_name] = {name:d.event_name,spots:new Set(),users:new Set(),cover:"",to:"",latest:d.created_at||""});
        r.spots.add(String(d.spot_id||d.spot_name||d.created_at));
        if(d.user_id) r.users.add(d.user_id);
        if(!r.cover && d.photo_urls && d.photo_urls[0]) r.cover = d.photo_urls[0];
        if(d.date_to && d.date_to > r.to) r.to = d.date_to;
      });
      const arr = Object.values(g).map(r=>({name:r.name,spots:r.spots.size,users:r.users.size,cover:r.cover,ended:!!r.to&&r.to<today,latest:r.latest}));
      arr.sort((a,b)=>(Number(a.ended)-Number(b.ended))||(b.latest>a.latest?1:-1));
      setRallyCards(arr);
    });
},[]);
useEffect(()=>{
  const el = document.querySelector('[data-listtag="'+catSel+'"]');
  if(el && el.scrollIntoView) el.scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"});
},[catSel]);
useEffect(()=>{
  supabase.from("checkins").select("event_name,date_from,date_to,spot_id").not("event_name","is",null)
    .then(({data})=>{
      const today = new Date().toISOString().slice(0,10);
      const grouped = {};
      (data||[]).forEach(d=>{
        if(!d.event_name || !d.spot_id) return;
        if(d.date_from && d.date_from > today) return;
        if(d.date_to && d.date_to < today) return;
        if(!grouped[d.event_name]) grouped[d.event_name] = new Set();
        grouped[d.event_name].add(String(d.spot_id));
      });
      setActiveEventTags(Object.entries(grouped).map(([name,ids])=>({name, spotIds:ids})));
    });
},[]);
useEffect(()=>{
    supabase.auth.getSession().then(({data:{session}})=>{
      setUser(session?.user ?? null);
      if(session?.user){ loadCheckins(session.user.id); loadProfile(session.user.id); loadFolders(session.user.id); loadSavedSpots(session.user.id);
        supabase.from("blocked_users").select("blocked_id").eq("blocker_id", session.user.id)
          .then(({data})=> setBlockedIds((data||[]).map(d=>d.blocked_id)));
      }
    });
    loadSpots();
    if(navigator.geolocation){
      navigator.geolocation.getCurrentPosition(
        pos=>setUserLocation({lat:pos.coords.latitude,lng:pos.coords.longitude}),
        ()=>{}
      );
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_ev,session)=>{
      if(_ev==="SIGNED_IN"){ try{ const r=sessionStorage.getItem("loginFromSheet"); if(r){ sessionStorage.removeItem("loginFromSheet"); window.gtag && window.gtag("event","login_from_prompt",{reason:r}); } }catch(e){} }
      setUser(session?.user ?? null);
      if(session?.user && session.user.id !== user?.id){ loadCheckins(session.user.id); loadProfile(session.user.id); loadFolders(session.user.id); loadSavedSpots(session.user.id); }
      else { setArchives([]); setArchivesReady(true); }
    });
    return () => subscription.unsubscribe();
  },[]);

  useEffect(()=>{
    if(!selSpot?.created_by){ setCreatorAvatar(""); return; }
    supabase.from("profiles").select("avatar_url").eq("id", selSpot.created_by).single()
      .then(({data})=> setCreatorAvatar(data?.avatar_url||""));
  },[selSpot?.created_by]);

  useEffect(()=>{
    if(!selSpot?.id){ setSpotCheckins([]); return; }
    (async()=>{
      const { data:raw } = await supabase.from("checkins").select("*").eq("spot_id", String(selSpot.id)).order("created_at",{ascending:false});
      const data = (raw||[]).filter(d=>!blockedIds.includes(d.user_id));
      if(!data.length){ setSpotCheckins([]); return; }
      const userIds = [...new Set(data.map(d=>d.user_id).filter(Boolean))];
      let nameMap = {};
      let avatarMap = {};
      if(userIds.length>0){
        const { data: profiles } = await supabase.from("profiles").select("id,name,avatar_url").in("id", userIds);
        nameMap = Object.fromEntries((profiles||[]).map(p=>[p.id,p.name]));
        avatarMap = Object.fromEntries((profiles||[]).map(p=>[p.id,p.avatar_url]));
      }
      setSpotCheckins(data.map(d=>({
        id: d.id,
        user_id: d.user_id,
        spot_id: d.spot_id,
        user: nameMap[d.user_id] || t('guestUser'),
        avatar_url: avatarMap[d.user_id] || null,
        date: d.created_at ? new Date(d.created_at).toLocaleString("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}).replace(/\//g,"/") : "",
        note: d.note||"",
        emoji: d.emoji||"",
        hasImg: (d.photo_urls||[]).length>0,
        photos: d.photo_urls||[],
        color: d.color||"#E1F5EE",
        limited: d.limited||false,
        eventName: d.event_name||"",
        dateFrom: d.date_from||"",
        dateTo: d.date_to||"",
      })));
    })();
  },[selSpot?.id]);

  useEffect(()=>{
    if(tab!=="home" || feedTab!=="all") return;
    let cancelled = false;
    (async()=>{
      setFeedLoading(true);
      const { data:raw } = await supabase.from("checkins").select("*").order("created_at",{ascending:false}).limit((user?feedLimit:10)+1);
      if(cancelled) return;
      const rows = raw||[];
      setFeedHasMore(rows.length>(user?feedLimit:10));
      const data = rows.slice(0,user?feedLimit:10).filter(d=>!blockedIds.includes(d.user_id));
      const userIds = [...new Set(data.map(d=>d.user_id).filter(Boolean))];
      let pmap = {};
      if(userIds.length>0){
        const { data: profiles } = await supabase.from("profiles").select("id,name,avatar_url,handle").in("id", userIds);
        pmap = Object.fromEntries((profiles||[]).map(p=>[p.id,p]));
      }
      if(cancelled) return;
      setFeed(data.map(d=>{
        const p = pmap[d.user_id]||{};
        const dt = d.created_at ? new Date(d.created_at) : null;
        const pad = (n)=>String(n).padStart(2,"0");
        return {
          id: d.id, user_id: d.user_id, spot_id: d.spot_id||"", spot: d.spot_name||"",
          note: d.note||"", photos: d.photo_urls||[], hasImg: (d.photo_urls||[]).length>0,
          name: p.name||t('guestUser'), handle: p.handle||"", avatar_url: p.avatar_url||"",
          date: dt ? `${dt.getFullYear()}/${pad(dt.getMonth()+1)}/${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}` : "",
        };
      }));
      setFeedLoading(false);
    })();
    return ()=>{ cancelled = true; };
  },[tab, feedTab, feedLimit, blockedIds, user]);

  const loadCheckins = async (userId) => {
    const { data, error } = await supabase
      .from("checkins")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if(error || !data) return;
    setArchivesReady(true);
    setArchives(data.map(d=>({
      id: d.id,
      spot_id: d.spot_id||"",
      spot: d.spot_name,
      sub: `${catLabel(d.category)}　${d.area||""}`,
      date: d.created_at ? new Date(d.created_at).toLocaleString("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}).replace(/\//g,"/") : "",
      note: d.note||"",
      emoji: d.emoji||"",
      hasImg: (d.photo_urls||[]).length>0,
      photos: d.photo_urls||[],
      color: d.color||"#E1F5EE",
      category: d.category||"",
      tags: [],
      limited: d.limited||false,
      eventName: d.event_name||"",
      dateFrom: d.date_from||"",
      dateTo: d.date_to||"",
      lat: d.lat,
      lng: d.lng,
    })));
  };
  const loadProfile = async (userId) => {
    const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();
    if(data) setProfile({ name: data.name||"", location: data.location||"", bio: data.bio||"", avatar_url: data.avatar_url||"", handle: data.handle||"" });
    else if(error && error.code==="PGRST116"){ // AUTOPROFILE_V1 初回ログイン時にプロフィールを自動作成
      const WORDS=["Stamper","Wanderer","Traveler","Explorer","Collector","Ranger","Voyager","Rambler","Roamer","Tripper"]; const nm = WORDS[Math.floor(Math.random()*WORDS.length)] + String(Math.floor(1000 + Math.random()*9000)); // AUTOPROFILE_V2
      const { error: e2 } = await supabase.from("profiles").insert({ id: userId, name: nm });
      if(!e2) setProfile({ name: nm, location: "", bio: "", avatar_url: "", handle: "" });
    }
  };
  const loadFolders = async (userId) => {
    const { data } = await supabase.from("folders").select("*").eq("user_id", userId);
    if(data) setFolders(data.map(f=>({id:f.id, title:f.title, type:"custom", ids:f.checkin_ids||[], cover_url:f.cover_url||null})));
  };
  const loadSavedSpots = async (userId) => {
    const { data: saved } = await supabase.from("saved_spots").select("spot_id").eq("user_id", userId);
    if(!saved || saved.length===0){ setSavedSpots([]); return; }
    const ids = saved.map(d=>d.spot_id);
    const { data: spotsData } = await supabase.from("spots").select("*").in("id", ids);
    setSavedSpots((spotsData||[]).map(s=>({
      id: s.id, name: s.name, lat: s.lat, lng: s.lng,
      category: s.category||"", area: s.area||"",
      hours: s.hours||"", location: s.location||"",
      creator_name: s.creator_name||"", created_by: s.created_by||"",
      spot_created_at: s.created_at||"", spot_updated_at: s.updated_at||"",
      checkins: 0, reviews: [], comment: "",
      stampUpdatedAt: null, stampUpdatedBy: null,
    })));
  };
  const loadSpots = async () => {
    const { data } = await supabase.from("spots").select("*");
    const { data: ciData } = await supabase.from("checkins").select("spot_id,spot_name,lat,lng,photo_urls").order("created_at",{ascending:false});
    const photoMap = {};
    (ciData||[]).forEach(c=>{
      if(!photoMap[c.spot_name] && c.photo_urls && c.photo_urls.length>0) photoMap[c.spot_name] = c.photo_urls[0];
    });
    window.__publicPhotos = photoMap;
    const cById={}, cByName={};
    (ciData||[]).forEach(c=>{ if(c.spot_id) cById[c.spot_id]=(cById[c.spot_id]||0)+1; if(c.spot_name) cByName[c.spot_name]=(cByName[c.spot_name]||0)+1; });
    window.__spotCounts={byId:cById,byName:cByName};
    const spotsFromCi = (ciData||[])
      .filter(c=>c.lat&&c.lng)
      .reduce((acc,c)=>{
        if(!acc.find(s=>s.name===c.spot_name)) acc.push({id:"pub-"+c.spot_name, name:c.spot_name, lat:c.lat, lng:c.lng, category:"", area:"", checkins:0, hours:"", location:"", reviews:[], comment:"", stampUpdatedAt:null, stampUpdatedBy:null});
        return acc;
      },[]);
    const spotsFromDb = (data||[]).map(s=>({
      id: s.id, name: s.name, lat: s.lat, lng: s.lng,
      category: s.category||"", area: s.area||"",
      hours: s.hours||"", location: s.location||"",
      creator_name: s.creator_name||"", created_by: s.created_by||"",
      spot_created_at: s.created_at||"", spot_updated_at: s.updated_at||"",
      cover_url: s.cover_url||"",
      checkins: 0, reviews: [], comment: "",
      stampUpdatedAt: null, stampUpdatedBy: null,
    }));
    if(data) window.__spotsCache = Object.fromEntries(data.map(s=>[s.name, s]));
    const merged = [...spotsFromDb, ...spotsFromCi.filter(c=>!spotsFromDb.find(s=>s.name===c.name))];
    setDbSpots(merged);
  };
  const loadPublicPins = async () => {
    const { data } = await supabase.from("checkins").select("spot_name,lat,lng").not("lat","is",null);
    if(data) setDbSpots(prev=>{
      const extra = data
        .filter(c=>c.lat&&c.lng&&!prev.find(s=>s.name===c.spot_name))
        .map(c=>({id:"pub-"+c.spot_name, name:c.spot_name, lat:c.lat, lng:c.lng, category:"", area:"", checkins:0, hours:"", location:"", reviews:[], comment:"", stampUpdatedAt:null, stampUpdatedBy:null}));
      return [...prev, ...extra];
    });
  };
  /* DELSPOT_V1: チェックイン削除時、他に誰も使っていない場所のピンも消す(判定はDB関数 cleanup_orphan_spot) */
  const delCheckinAndSpot = async (cid) => {
    const { data: ci } = await supabase.from("checkins").select("spot_id,created_at").eq("id", cid).maybeSingle();
    await supabase.from("checkins").delete().eq("id", cid);
    if(ci && ci.spot_id){
      try{ await supabase.rpc("cleanup_orphan_spot", { sid: String(ci.spot_id), ts: ci.created_at }); await loadSpots(); }catch(e){}
    }
  };
  const showToast = (msg, type="") => {
    setToast({msg,type}); setToastOn(true);
    setTimeout(()=>setToastOn(false), Math.min(2200+Math.max(0,String(msg).length-20)*60, 6000));
  };
const searchGeo = async (q) => {
    setSpotSearch(q);
    if(q.trim().length < 2){ setGeoResults([]); return; }
    setGeoLoading(true);
    try {
      const res = await fetch(`/api/places?q=${encodeURIComponent(q)}${userLocation ? `&lat=${userLocation.lat}&lng=${userLocation.lng}` : ""}`);
      const data = await res.json();
      setGeoResults(data.predictions || []);
    } catch(e) {
      setGeoResults([]);
    } finally {
      setGeoLoading(false);
    }
  };
  const openForm = (spot) => { if(!requireLogin("checkin")) return; setSelSpot(spot); setCiText(""); setHasPrev(false); setCiCat(""); setCiLimited(false); setCiEventName(""); setCiPeriodOpen(false); setSpotInfoOpen(false); setHoursInput(false); setLocInput(false); setRallyInput(false); setInfoEdit(false); setCiDateFrom(""); setCiDateTo(""); setCiHours(""); setCiLocation(""); setShowSpotEdit(!isCheckedIn(spot)); setOverlay("form");
    supabase.from("checkins").select("event_name,date_from,date_to").not("event_name","is",null).order("created_at",{ascending:false}).limit(100)
      .then(({data})=>{
        const seen = new Set();
        const _td = new Date().toLocaleDateString("sv-SE"); // CHECKININFO_V1
        const unique = (data||[]).filter(d=>{
          if(!d.event_name || seen.has(d.event_name)) return false;
          seen.add(d.event_name);
          return !(d.date_to && d.date_to < _td);
        });
        unique.splice(12);
        setEventSuggestions(unique);
      });
  };
  const openDetail = (spot) => {
    const cached = window.__spotsCache?.[spot.name];
    setSelSpot(cached ? {...spot, hours:cached.hours||spot.hours, location:cached.location||spot.location, creator_name:cached.creator_name||"", spot_created_at:cached.created_at||"", created_by:cached.created_by||""} : spot);
    setOverlay("detail");
  };
  // ===== QUICK_V1: クイックチェックイン(下からシート)・場所はあとから =====
  const openQuick = () => {
    if(!requireLogin("checkin")) return;
    setCiText(""); setCiPhotos([]); setCiHours(""); setCiLocation(""); setCiEventName(""); setCiDateFrom(""); setCiDateTo("");
    let auto = null;
    if(userLocation){
      let best=null, bd=1e9;
      for(const sp of dbSpots){ if(!sp.lat||!sp.lng) continue; const dk=calcDist(userLocation.lat,userLocation.lng,sp.lat,sp.lng); if(dk<bd){ bd=dk; best=sp; } }
      if(best && bd<=0.05) auto=best;
    }
    setQcSpot(auto); setQcAuto(!!auto); setQcFull(false); setQcDy(0); setQcOpen(true);
  };
  const closeQuick = () => {
    const el=document.querySelector(".qc-sheet"), bk=document.querySelector(".qc-back");
    if(!el){ closeQuickNow(); return; }
    el.classList.add("closing"); if(bk) bk.classList.add("closing");
    setTimeout(closeQuickNow,230);
  };
  const closeQuickNow = () => { setQcOpen(false); setQcSpot(null); setQcAuto(false); setCiPhotos([]); setCiText(""); setCiHours(""); setCiLocation(""); setHoursInput(false); setLocInput(false); setQcInfoEditFor(""); setQcSearching(false); setQcDy(0); setQcFull(false); };
  const openPlacePicker = (target) => { setPickFor(target); setSpotSearch(""); setGeoResults([]); setNewCiOpen(true); };
  const assignPlace = async (id, spot) => {
    const patch = { spot_name: spot.name, spot_id: String(spot.id||""), category: spot.category||"", area: spot.area||"", lat: spot.lat ?? null, lng: spot.lng ?? null };
    const { error } = await supabase.from("checkins").update(patch).eq("id", id).eq("user_id", user.id);
    if(error){ showToast(t('saveFailed')); return; }
    setArchives(a=>a.map(x=>x.id===id ? {...x, spot: spot.name, sub: `${catLabel(spot.category)}　${spot.area||""}`, category: spot.category||"", lat: spot.lat, lng: spot.lng, spot_id: String(spot.id||"")} : x));
    setFeed(f=>f.map(x=>x.id===id ? {...x, spot: spot.name, spot_id: String(spot.id||"")} : x));
    setSelArc(a=>a && a.id===id ? {...a, spot: spot.name, sub: `${catLabel(spot.category)}　${spot.area||""}`, category: spot.category||"", lat: spot.lat, lng: spot.lng, spot_id: String(spot.id||"")} : a);
    showToast(t('placeSetDone'),"ok");
  };
  const handlePickSpot = (spot) => {
    if(pickFor==="spotadd"){ /* SPOTADD_V1 */ setPickFor(null); const _l0=spot.location||""; const _lv=(_l0 && _l0!==spot.address && _l0!==spot.formatted_address)?_l0:""; setSiSpot(spot); setSiHours(spot.hours||""); setSiLoc(_lv); setSiEdit(!(spot.hours||_lv)); return; }
    if(pickFor==="quick"){ setQcSpot(spot); setQcAuto(false); setQcFull(true); setPickFor(null); return; }
    if(pickFor && pickFor.later){ const id=pickFor.later; setPickFor(null); const cur=archives.find(x=>x.id===id); setPlaceConfirm({id, spot, from:(cur&&cur.spot)||""}); return; }
    openForm(spot);
  };
  const submitQuick = async () => {
    if(submitting) return;
    if(ciPhotos.length===0 && !ciText.trim() && !qcSpot){ showToast(t('qcEmpty')); return; }
    setSubmitting(true);
    if(!requireLogin("checkin")){ setSubmitting(false); return; }
    const photoUrls = [];
    for(const p of ciPhotos){
      const ext = p.file?.name?.split(".").pop() || "jpg";
      const path = `checkins/${user.id}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from("photos").upload(path, p.file, {cacheControl:"31536000"});
      if(!error){
        const { data } = supabase.storage.from("photos").getPublicUrl(path);
        await uploadThumb(path, p.file);
        photoUrls.push(data.publicUrl);
      }
    }
    const sp = qcSpot;
    const { data, error } = await supabase.from("checkins").insert({
      user_id: user.id,
      spot_name: sp ? sp.name : "",
      spot_id: sp ? String(sp.id||"") : "",
      category: sp ? (sp.category||"") : "",
      area: sp ? (sp.area||"") : "",
      lat: sp ? (sp.lat ?? null) : null,
      lng: sp ? (sp.lng ?? null) : null,
      note: ciText||"",
      photo_urls: photoUrls,
      emoji: "",
      color: "#E1F5EE",
      limited: false,
      event_name: null,
      date_from: null,
      date_to: null,
    }).select().single();
    if(sp){
      await supabase.from("spots").upsert({
        id: String(sp.id||sp.name),
        name: sp.name,
        category: sp.category||"",
        area: sp.area||"",
        ...(ciHours ? {hours: ciHours} : {}),
        ...((ciLocation||ciHours) ? {...(ciLocation?{location: ciLocation}:{}), creator_name: profile.name || user?.email || "", created_by: user?.id || "", updated_at: new Date().toISOString()} : (!sp.creator_name ? {creator_name: profile.name || user?.email || "", created_by: user?.id || ""} : {})),
        lat: sp.lat||null,
        lng: sp.lng||null,
      }, { onConflict:"id" });
      await loadSpots();
    }
    if(!error && data){
      setArchives(a=>[{
        id: data.id,
        spot: data.spot_name,
        sub: sp ? `${catLabel(data.category)}　${data.area}` : "",
        date: data.created_at ? new Date(data.created_at).toLocaleString("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}) : "",
        note: data.note,
        emoji: data.emoji,
        hasImg: photoUrls.length>0,
        photos: photoUrls,
        color: data.color,
        category: data.category,
        tags: [],
        limited: false,
        dateFrom: "",
        dateTo: "",
        lat: data.lat,
        lng: data.lng,
        spot_id: data.spot_id,
      },...a]);
      setCheckins(c=>c+1);
      trackEv("checkin_saved",{method:"quick",is_first:archives.length===0?"yes":"no"}); /* GAEV_V1 */
      setCelebrate({photo:photoUrls[0]||"",name:data.spot_name||"",sub:sp?`${catLabel(data.category)}　${data.area}`:"",date:data.created_at ? new Date(data.created_at).toLocaleString("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}) : "",note:data.note||""});
    }
    closeQuick();
    if(error) showToast(t('saveFailed'),"");
    if(!error && sp?.lat && sp?.lng){
      setTab("map");
      setTimeout(()=>{ if(window.__mapboxFlyTo) window.__mapboxFlyTo(sp.lng, sp.lat); }, 100);
    }
    setSubmitting(false);
  };
  useEffect(()=>{ if(qcOpen && ciPhotos.length>0) setQcFull(true); },[ciPhotos.length]);
  const qcDown = (e)=>{ e.currentTarget.setPointerCapture?.(e.pointerId); qcDrag.current={y:e.clientY}; setQcDragging(true); };
  const qcMove = (e)=>{ if(qcDrag.current) setQcDy(e.clientY-qcDrag.current.y); };
  const qcUp = ()=>{
    const dy=qcDy; qcDrag.current=null; setQcDragging(false);
    if(dy>140){ if(qcFull){ setQcFull(false); setQcDy(0); } else closeQuick(); }
    else if(dy>60 && qcFull){ setQcFull(false); setQcDy(0); }
    else if(dy<-50){ setQcFull(true); setQcDy(0); }
    else setQcDy(0);
  };

  const closeOv = () => setOverlay(null);
  const closeDetail = () => {
    const el = document.querySelector(".overlay.open");
    if(!el){ setOverlay(null); return; }
    el.classList.add("closing");
    setTimeout(()=>{ setOverlay(null); el.classList.remove("closing"); }, 220);
  };
  // LOGINSHEET_V1
  const [loginSheet, setLoginSheet] = useState(null);
  useEffect(()=>{ if(user) setLoginSheet(null); },[user]);
  const trackEv = (name, params) => { try{ window.gtag && window.gtag("event", name, params||{}); }catch(e){} };
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  useEffect(()=>{
    if((!nearbyOpen && !qcSearching) || !userLocation) return;
    let off=false;
    (async()=>{
      try{
        const r = await fetch(`/api/places/nearby?lat=${userLocation.lat}&lng=${userLocation.lng}`);
        const d = await r.json();
        if(!off) setNearbyPlaces(d.places||[]);
      }catch(e){ if(!off) setNearbyPlaces([]); }
    })();
    return ()=>{ off=true; };
  },[nearbyOpen, qcSearching, userLocation?.lat, userLocation?.lng]);
  const openQcSearch = () => {
    setQcQ(""); setQcRes([]); setQcSearching(true);
    if(!userLocation && typeof navigator!=="undefined" && navigator.geolocation){
      navigator.geolocation.getCurrentPosition(pos=>setUserLocation({lat:pos.coords.latitude,lng:pos.coords.longitude}),()=>{});
    }
  };
  const qcSearchRun = async (q) => {
    setQcQ(q);
    if(q.trim().length<2){ setQcRes([]); return; }
    setQcLoad(true);
    try{
      const locParam = userLocation ? "&lat="+userLocation.lat+"&lng="+userLocation.lng : "";
      const r = await fetch("/api/places?q="+encodeURIComponent(q)+locParam);
      const d = await r.json();
      setQcRes(d.predictions||[]);
    }catch(e){ setQcRes([]); }
    finally{ setQcLoad(false); }
  };
  const qcPickPlace = async (pl) => {
    try{
      const reg = dbSpots.find(x=>String(x.id)===String(pl.place_id));
      if(reg){ setQcSpot(reg); setQcAuto(false); setQcFull(true); setQcSearching(false); return; }
      const res = await fetch(`/api/places/details?place_id=${pl.place_id}`);
      const data = await res.json();
      const result = data.result;
      if(!result) return;
      const spot = {
        id: pl.place_id,
        name: pl.name || pl.structured_formatting?.main_text || result.name,
        address: result.formatted_address || "",
        lat: result.geometry.location.lat,
        lng: result.geometry.location.lng,
        category: result.types?.[0] || "place",
        area: result.address_components?.find(c=>c.types?.includes("locality"))?.long_name || "",
        checkins: 0, hours: "", location: result.formatted_address || "", reviews: [], comment: "",
      };
      const { data: _ex } = await supabase.from("spots").select("*").eq("id", spot.id).maybeSingle();
      if(_ex){ Object.assign(spot, _ex); } else { await supabase.from("spots").upsert(spot, { onConflict: "id" }); }
      setQcSpot(spot); setQcAuto(false); setQcFull(true); setQcSearching(false);
    }catch(e){}
  };
  const pickNearbyPlace = async (pl) => {
    try{
      const res = await fetch(`/api/places/details?place_id=${pl.place_id}`);
      const data = await res.json();
      const result = data.result;
      if(!result) return;
      const spot = {
        id: pl.place_id,
        name: pl.name || result.name,
        address: result.formatted_address || "",
        lat: result.geometry.location.lat,
        lng: result.geometry.location.lng,
        category: result.types?.[0] || "place",
        area: result.address_components?.find(c=>c.types?.includes("locality"))?.long_name || "",
        checkins: 0, hours: "", location: result.formatted_address || "", reviews: [], comment: "",
      };
      const { data: _ex } = await supabase.from("spots").select("*").eq("id", spot.id).maybeSingle();
      if(_ex){ Object.assign(spot, _ex); } else { await supabase.from("spots").upsert(spot, { onConflict: "id" }); }
      setNearbyOpen(false); setNearbySearch(""); setNearbyGeoResults([]);
      if(window.__mapboxFlyTo) window.__mapboxFlyTo(spot.lng, spot.lat);
      setSelSpot(spot); setTab("map");
    }catch(e){}
  };
  useEffect(()=>{
    const onMsg = async (e) => {
      if(e.origin!==window.location.origin) return;
      const d=e.data; if(!d || d.type!=="stamps_open_post" || !d.id) return;
      const uid = viewUser?.id; if(!uid) return;
      const { data } = await supabase.from("checkins").select("*").eq("user_id", uid).order("created_at",{ascending:false}).limit(300);
      const pad=(n)=>String(n).padStart(2,"0");
      const list=(data||[]).map(c=>{ const dt=c.created_at?new Date(c.created_at):null; return {
        id:c.id, user_id:c.user_id, spot:c.spot_name||"", sub:c.spot_name?`${catLabel(c.category)}　${c.area||""}`:"",
        date: dt?`${dt.getFullYear()}/${pad(dt.getMonth()+1)}/${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`:"",
        note:c.note||"", emoji:c.emoji||"", hasImg:(c.photo_urls||[]).length>0, photos:c.photo_urls||[], color:c.color||"#E1F5EE",
        category:c.category||"", tags:[], limited:!!c.limited, eventName:c.event_name||"", dateFrom:c.date_from||"", dateTo:c.date_to||"",
        lat:c.lat, lng:c.lng, spot_id:c.spot_id };
      }).filter(a=>a.photos.length>0);
      const hit=list.find(a=>String(a.id)===String(d.id)); if(!hit) return;
      arcDir.current="n"; setArcOther({list, uid}); setSelArc(hit);
    };
    window.addEventListener("message", onMsg);
    return ()=>window.removeEventListener("message", onMsg);
  },[viewUser?.id]);
  const requireLogin = (reason) => {
    if(user) return true;
    trackEv("login_prompt_shown", {reason});
    setLoginSheet(reason);
    return false;
  };
  const socialBtnStyle = {width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:"14px 24px",background:"#616168",color:"#fff",border:"none",borderRadius:14,fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit"};
  const googleIcon = <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>;
  const appleIcon = <svg width="16" height="18" viewBox="0 0 814 1000"><path fill="#fff" d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-157.5 123.1s-88.1-40.7-168.8-40.7c-78.6 0-106.5 42-170.3 42s-108.3-57-159.5-127C42.5 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 68.6 0 125.6 42.6 169.8 42.6 42.1 0 106.2-45.9 185.5-45.9 30.4 0 139.6 2.8 212 105.9zM554.1 159.4c32.6-38.6 55.8-92.2 55.8-145.8 0-7.4-.6-14.9-1.9-21C556.7 1.8 489 42.8 448.9 85.5c-29.8 31.3-57.9 84.9-57.9 139.3 0 8.1 1.2 16.2 1.9 18.9 3.2.6 8.4 1.3 13.7 1.3 46.2 0 104.4-30.9 139.9-85.6z"/></svg>;
  const doSocialLogin = async (provider) => {
    try{
      if(Capacitor.getPlatform()==='web'){
        await supabase.auth.signInWithOAuth({provider, options:{redirectTo:'https://stampsapp.vercel.app/auth/callback'}});
        return;
      }
      const rawNonce = Array.from(crypto.getRandomValues(new Uint8Array(32))).map(b=>b.toString(16).padStart(2,'0')).join('');
      const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawNonce));
      const nonce = Array.from(new Uint8Array(hashBuffer)).map(b=>b.toString(16).padStart(2,'0')).join('');
      if(provider==='google') await SocialLogin.initialize({google:{webClientId:'368587032324-v1vbgkruufbgc13fedfr4pt0ef4em4qd.apps.googleusercontent.com',iOSClientId:'368587032324-pp8j5cuq1s5223kj6501btrh29k8qvg9.apps.googleusercontent.com',mode:'online'}});
      else await SocialLogin.initialize({apple:{}});
      const r = await SocialLogin.login({provider, options: provider==='google' ? {scopes:['email','profile'],nonce} : {scopes:['email','name'],nonce}});
      const idToken = r.result?.idToken;
      if(idToken){
        const {error} = await supabase.auth.signInWithIdToken({provider, token:idToken, nonce:rawNonce});
        if(error){ console.error(error); showToast(t("loginFailed")); }
      }
    }catch(e){
      console.error(e);
      if(!(e && /cancel|dismiss|1001/i.test(String(e.message||e.code||e)))){ showToast(t("loginFailed")); }
    }
  };
  const [blockedOpen, setBlockedOpen] = useState(false); // UNBLOCK_V1
  const [blockedList, setBlockedList] = useState([]);
  const [blockedLoading, setBlockedLoading] = useState(false);
  const openBlocked = async () => {
    setBlockedOpen(true);
    if(!blockedIds.length){ setBlockedList([]); return; }
    setBlockedLoading(true);
    const { data } = await supabase.from("profiles").select("id,name,handle,avatar_url").in("id", blockedIds);
    const map = Object.fromEntries((data||[]).map(x=>[x.id,x]));
    setBlockedList(blockedIds.map(id=>map[id]||{id,name:"",handle:"",avatar_url:""}));
    setBlockedLoading(false);
  };
  const unblockUser = async (id) => {
    if(!user) return;
    const { error } = await supabase.from("blocked_users").delete().eq("blocker_id", user.id).eq("blocked_id", id);
    if(error){ showToast(t('saveFailed')); return; }
    setBlockedIds(b=>b.filter(x=>x!==id));
    setBlockedList(l=>l.filter(x=>x.id!==id));
    showToast(t('unblocked'),"ok");
  };
  const [routeInfo, setRouteInfo] = useState(null); // ROUTE_V1
  const [mapsChooser, setMapsChooser] = useState(false); // ROUTECHOOSE_V1
  useEffect(()=>{ if(selSpot) setRouteInfo(null); },[selSpot]);
  const startRoute = async (spot) => {
    if(!userLocation){ showToast(t('routeNoLoc')); return; }
    const km = calcDist(userLocation.lat,userLocation.lng,spot.lat,spot.lng);
    closeSheet();
    if(km>10){ setRouteInfo({spot, far:true, km}); return; }
    setRouteInfo({spot, loading:true, km});
    try{
      const u = `https://api.mapbox.com/directions/v5/mapbox/walking/${userLocation.lng},${userLocation.lat};${spot.lng},${spot.lat}?geometries=geojson&overview=full&access_token=${process.env.NEXT_PUBLIC_MAPBOX_TOKEN}`;
      const r = await (await fetch(u)).json();
      const rt = r.routes && r.routes[0];
      if(!rt) throw new Error("no route");
      setRouteInfo({spot, coords:rt.geometry.coordinates, dist:rt.distance, dur:rt.duration, km});
    }catch(e){ console.error(e); setRouteInfo({spot, far:true, km}); showToast(t('routeFail')); }
  };
  const openMapsApp = (spot, app) => {
    const url = app === "google"
      ? `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}&travelmode=transit`
      : `https://maps.apple.com/?daddr=${spot.lat},${spot.lng}&dirflg=r`;
    setMapsChooser(false);
    window.open(url, "_blank");
  };
  const [qrOpen, setQrOpen] = useState(false); // QR_V1
  const [qrUrl, setQrUrl] = useState("");
  const openQr = async () => {
    if(!profile.handle){ showToast(t('setHandleFirst')); return; }
    setQrUrl(""); setQrOpen(true);
    try{
      const QR = (await import("qrcode")).default;
      const d = await QR.toDataURL("https://www.stampsjp.com/@"+profile.handle, {margin:1, width:480, color:{dark:"#1A1A18", light:"#ffffff"}});
      setQrUrl(d);
    }catch(e){ console.error(e); }
  };
  const copyProfileLink = async () => {
    const url = "https://www.stampsjp.com/@" + profile.handle;
    try { await navigator.clipboard.writeText(url); showToast(t('linkCopied'),"ok"); }
    catch(e){ window.prompt("URL", url); }
  };
  const shareProfile = async () => {
    if(!profile.handle){ showToast(t('setHandleFirst')); return; }
    const url = "https://www.stampsjp.com/@" + profile.handle;
    try {
      if(navigator.share){ await navigator.share({ title: (profile.name||"") + " | Stamps.", url }); return; }
    } catch(e){ if(e && e.name==="AbortError") return; }
    try { await navigator.clipboard.writeText(url); showToast(t('linkCopied'),"ok"); }
    catch(e){ window.prompt("URL", url); }
  };

  const openUserProfile = async (uid) => {
    if(!uid) return;
    setViewUser({id:uid, loading:true});
    setUserFrameOk(null);
    setViewUserPosts([]);
    setOverlay("user");
    const { data:p } = await supabase.from("profiles").select("id,name,location,bio,avatar_url,handle").eq("id", uid).single(); // USERSPEED_V1
    setViewUser({id:uid, loading:false, name:p?.name||"", location:p?.location||"", bio:p?.bio||"", avatar_url:p?.avatar_url||"", handle:p?.handle||""});
  };

  // THUMB_V1: 一覧用の縮小版（xxx_t.jpg）
  const thumb = (u) => (typeof u==="string" && /\/object\/public\/photos\/(checkins|photos)\//.test(u) && !/_t\.jpg(\?.*)?$/.test(u)) ? u.replace(/\.[A-Za-z0-9]+(\?.*)?$/,"_t.jpg") : u;
  const thumbErr = (u) => (e) => { e.currentTarget.onerror=null; if(u) e.currentTarget.src=u; };
  const makeThumb = (src) => new Promise((resolve)=>{
    try{
      const url = URL.createObjectURL(src);
      const img = new Image();
      img.onload = () => {
        const M = 480; let w=img.width, h=img.height;
        if(w>M||h>M){ if(w>h){ h=Math.round(h*M/w); w=M; } else { w=Math.round(w*M/h); h=M; } }
        const c = document.createElement("canvas"); c.width=w; c.height=h;
        const cx = c.getContext("2d"); cx.fillStyle="#fff"; cx.fillRect(0,0,w,h); /* SCAN_V1 */ cx.drawImage(img,0,0,w,h);
        URL.revokeObjectURL(url);
        c.toBlob(b=>resolve(b),"image/jpeg",0.7);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    }catch(e){ resolve(null); }
  });
  const uploadThumb = async (path, src) => {
    try{
      const tb = await makeThumb(src);
      if(tb) await supabase.storage.from("photos").upload(path.replace(/\.[A-Za-z0-9]+$/,"")+"_t.jpg", tb, {contentType:"image/jpeg", cacheControl:"31536000", upsert:true});
    }catch(e){}
  };

  const resizeImage = (file) => new Promise((resolve)=>{
    const img = new Image();
    const reader = new FileReader();
    reader.onload = ev => {
      img.onload = () => {
        const maxSize = 1280; // COMPRESS_V1
        let { width, height } = img;
        if(width>maxSize||height>maxSize){
          if(width>height){ height=Math.round(height*maxSize/width); width=maxSize; }
          else{ width=Math.round(width*maxSize/height); height=maxSize; }
        }
        const canvas = document.createElement("canvas");
        canvas.width=width; canvas.height=height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img,0,0,width,height);
        canvas.toBlob(blob=>{
          const newFile = new File([blob], file.name.replace(/\.\w+$/,".jpg"), {type:"image/jpeg"});
          resolve({url:canvas.toDataURL("image/jpeg",0.75), file:newFile});
        }, "image/jpeg", 0.75);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
  const submit = async () => {
    if(submitting) return;
    setSubmitting(true);
    if(!requireLogin("checkin")) return;

    // 写真をSupabase Storageにアップロード
    const photoUrls = [];
    for(const p of ciPhotos){
      const ext = p.file?.name?.split(".").pop() || "jpg";
      const path = `checkins/${user.id}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from("photos").upload(path, p.file, {cacheControl:"31536000"});
      if(!error){
        const { data } = supabase.storage.from("photos").getPublicUrl(path);
        await uploadThumb(path, p.file);
        photoUrls.push(data.publicUrl);
      }
    }

    // Supabaseに保存
    const { data, error } = await supabase.from("checkins").insert({
      user_id: user.id,
      spot_name: selSpot.name,
      spot_id: String(selSpot.id||""),
      category: selSpot.category||"",
      area: selSpot.area||"",
      lat: selSpot.lat,
      lng: selSpot.lng,
      note: ciText||"",
      photo_urls: photoUrls,
      emoji: "",
      color: "#E1F5EE",
      limited: !!(ciDateFrom||ciDateTo),
      event_name: ciEventName||null,
      date_from: ciDateFrom||null,
      date_to: ciDateTo||null,
    }).select().single();
    // スポット情報を更新（毎回category/areaは保存。hours/locationは入力時のみ。creator_nameは未設定時のみ）
    const { error: spotsErr } = await supabase.from("spots").upsert({
      id: String(selSpot.id||selSpot.name),
      name: selSpot.name,
      category: selSpot.category||"",
      area: selSpot.area||"",
      ...(ciHours ? {hours: ciHours} : {}),
      ...(ciLocation ? {location: ciLocation} : {}),
      ...((ciHours||ciLocation) ? {creator_name: profile.name || user?.email || "", created_by: user?.id || "", updated_at: new Date().toISOString()} : (!selSpot.creator_name ? {creator_name: profile.name || user?.email || "", created_by: user?.id || ""} : {})),
      lat: selSpot.lat||null,
      lng: selSpot.lng||null,
    }, { onConflict:"id" });
    console.log("spotsErr:", spotsErr, "creator_name送信値:", !selSpot.creator_name ? (profile.name || user?.email || "") : "(スキップ)");
    if(ciHours||ciLocation){
      // selSpotに即時反映
      setSelSpot(s=>s ? {...s, hours:ciHours||s.hours, location:ciLocation||s.location, creator_name:profile.name||user?.email||"", spot_updated_at:new Date().toISOString()} : s);
    }
    await loadSpots();

    if(!error && data){
      setArchives(a=>[{
        id: data.id,
        spot: data.spot_name,
        sub: `${catLabel(data.category)}　${data.area}`,
        date: data.created_at ? new Date(data.created_at).toLocaleString("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}).replace(/\//g,"/") : "",
        note: data.note,
        emoji: data.emoji,
        hasImg: photoUrls.length>0,
        photos: photoUrls,
        color: data.color,
        category: data.category,
        tags: [],
        limited: data.limited,
        dateFrom: data.date_from||"",
        dateTo: data.date_to||"",
        lat: data.lat,
        lng: data.lng,
      },...a]);
      setCheckins(c=>c+1);
      trackEv("checkin_saved",{method:"full",is_first:archives.length===0?"yes":"no"}); /* GAEV_V1 */
      setCelebrate({photo:photoUrls[0]||"",name:data.spot_name||"",sub:`${catLabel(data.category)}　${data.area}`,date:data.created_at ? new Date(data.created_at).toLocaleString("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}) : "",note:data.note||""});
    }
    setOverlay(null); setSelSpot(null); setCiPhotos([]); setCiEventName("");
    if(error) showToast(t('saveFailed'),"");
    if(!error && selSpot?.lat && selSpot?.lng){
      setTab("map");
      setTimeout(()=>{ if(window.__mapboxFlyTo) window.__mapboxFlyTo(selSpot.lng, selSpot.lat); }, 100);
    }
    setSubmitting(false);
  };

  const switchTab = (t) => {
    setTab(t); setOverlay(null); setSelSpot(null); setSelGroup(null);
    setNearbyOpen(false); setNearbySearch("");
    setNewCiOpen(false); setSpotSearch("");
    setSelArc(null);
    setProfileEditOpen(false);
    setShowFolderModal(false);
    setShowFolderPicker(false);
  };
  const navTap = (k) => { /* NAVTOP_V1 */
    const sel = {home:".home-screen", list:".list-panel", mypage:".mypage-screen"}[k];
    if(k===tab && sel && !overlay && !selSpot && !selArc && !selGroup && !profileEditOpen){
      const el = document.querySelector(sel);
      if(el){ el.scrollTo({top:0,behavior:"smooth"}); return; }
    }
    switchTab(k);
  };
  const toggleReaction = async (item, emoji) => { /* REACTIONS_V1 */
    if(!requireLogin("like")) return;
    const id = String(item.id);
    const already = !!(myReacts[id] && myReacts[id][emoji]);
    setReactPicker(null);
    if(!already){ try{ Promise.resolve(HapticsNative.impact({style:'LIGHT'})).catch(()=>{}); }catch(e){} }
    setMyReacts(m=>({...m,[id]:{...(m[id]||{}),[emoji]:!already}}));
    setReactCounts(c=>({...c,[id]:{...(c[id]||{}),[emoji]:Math.max(0,((c[id]||{})[emoji]||0)+(already?-1:1))}}));
    if(already) await supabase.from("checkin_reactions").delete().eq("user_id",user.id).eq("checkin_id",id).eq("emoji",emoji);
    else await supabase.from("checkin_reactions").insert({user_id:user.id, checkin_id:id, emoji});
  };
  const toggleLike = async (item) => {
    if(!requireLogin("like")) return;
    const id = String(item.id);
    const already = !!likedSet[id];
    if(!already){ setLikePop(id); setTimeout(()=>setLikePop(null),450); try{ Promise.resolve(HapticsNative.impact({style:'LIGHT'})).catch(()=>{}); }catch(e){} }
    setLikedSet(m=>({...m,[id]:!already}));
    setLikeCounts(c=>({...c,[id]:Math.max(0,(c[id]||0)+(already?-1:1))}));
    if(already) await supabase.from("checkin_likes").delete().eq("user_id",user.id).eq("checkin_id",id);
    else await supabase.from("checkin_likes").insert({user_id:user.id, checkin_id:id});
  };
  const toggleSave = async (spot) => {
    if(!requireLogin("save")) return;
    const already = savedSpots.some(x=>x.id===spot.id);
    if(!already){ setBmPop(String(spot.id)); setTimeout(()=>setBmPop(null),450); try{ Promise.resolve(HapticsNative.impact({style:'LIGHT'})).catch(()=>{}); }catch(e){} }
    setSaveCounts(c=>({...c,[String(spot.id)]:Math.max(0,(c[String(spot.id)]||0)+(already?-1:1))}));
    setSavedSpots(s=>
      already ? s.filter(x=>x.id!==spot.id) : [...s, spot]
    );
    if(!user) return;
    if(already) await supabase.from("saved_spots").delete().eq("user_id", user.id).eq("spot_id", spot.id);
    else await supabase.from("saved_spots").insert({user_id:user.id, spot_id:spot.id});
  };
  // RALLY_V1
  const isEnded = (to) => !!to && to < new Date().toLocaleDateString("sv-SE");
  const isSaved = (spot) => savedSpots.some(x=>x.id===spot.id);
  const isCheckedIn = (spot) => archives.some(a=>a.spot===spot.name);
  // スタンプ更新日が自分の最終訪問より新しいか
  const isExpired = (spot) => {
  if(!spot.limited || !spot.dateTo) return false;
  return new Date(spot.dateTo) < new Date();
};
　const isStampUpdated = (spot) => {
    if(!spot.stampUpdatedAt) return false;
    const myVisits = archives.filter(a=>a.spot===spot.name);
    if(myVisits.length===0) return false; // 未訪問は対象外
    const lastVisit = myVisits.map(a=>a.date.slice(0,10)).sort().reverse()[0];
    return spot.stampUpdatedAt > lastVisit;
  };
  const updatedCount = MAP_SPOTS.filter(s=>isStampUpdated(s)).length;

  // ── render ──
  return (
    <>
      <style>{S}</style>
      <div className="frame">

        {/* ════ HOME ════ */}
        {tab==="home" && (
          <div className="home-screen" style={{paddingTop:0}}
          ref={el=>{ if(el && !el._restored){ el._restored = true; el.scrollTop = homeScrollY.current; } }}
          onScroll={e=>{
            const y = e.currentTarget.scrollTop;
            homeScrollY.current = y;
            const d = y - feedLastY.current;
            if(y < 60) setFeedBarHidden(false);
            else if(d > 8) setFeedBarHidden(true);
            else if(d < -8) setFeedBarHidden(false);
            if(Math.abs(d) > 8) feedLastY.current = y;
          }}
          onTouchStart={feedTS} onTouchMove={feedTM} onTouchEnd={feedTE} onTouchCancel={feedTE}>
            {/* Timeline */}
            <div style={{position:"sticky",top:0,zIndex:10,background:"var(--white)",padding:`${isNative?66:26}px 16px 18px`,display:"flex",alignItems:"center",justifyContent:"space-between" /* FEEDTOPRIGHT_V1 FEEDTOGGLE_V3 FEEDLOGO_V1 */,transform:feedBarHidden?"translateY(-110%)":"translateY(0)",transition:"transform .25s ease",pointerEvents:feedBarHidden?"none":"auto"}}>
              <span style={{fontSize:22,fontWeight:700,letterSpacing:"-.015em" /* LOGOKERN_V1 MARGINS2_V1 */,color:"#1A1A18"}}>Stamps.</span>
              <div className="feed-seg-track" style={{position:"relative",display:"inline-flex",background:"#F4F4F2",borderRadius:999,padding:3}}> {/* FEEDTOGGLE_V2 */}
                <div className="feed-seg-thumb" style={{position:"absolute",top:3,bottom:3,left:3,width:"calc(50% - 3px)",background:"#fff",borderRadius:999,transform:feedTab==="all"?"translateX(0)":"translateX(100%)",transition:"transform .25s cubic-bezier(.3,.8,.3,1)"}}/>
                {[["all",t('feedAll')],["mine",t('feedMine')]].map(([k,label])=>(
                  <button key={k} /* FEEDICON_V1 */ aria-label={label} onPointerDown={()=>setFeedTab(k)} onClick={()=>setFeedTab(k)}
                    style={{position:"relative",flex:"0 0 auto",padding:"6px 18px",display:"flex",justifyContent:"center",alignItems:"center",border:"none",touchAction:"manipulation",WebkitTapHighlightColor:"transparent",background:"none",borderRadius:999,fontSize:14,fontWeight:feedTab===k?700:500,cursor:"pointer",fontFamily:"inherit",
                      color:feedTab===k?"#616168":"#C8C8C5",transition:"color .2s"}}>{k==="all" ? <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="none" /* DOTICONS_V1 */><circle cx="12" cy="6.5" r="4.2"/><circle cx="6.2" cy="16.5" r="4.2"/><circle cx="17.8" cy="16.5" r="4.2"/></svg> : <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="12" cy="12" r="6"/></svg>}</button>
                ))}
              </div>
            </div>
            <div style={{overflow:"hidden"}}>
            <div ref={feedTrack} style={{display:"flex",width:"200%",transform:feedTab==="mine"?"translateX(-50%)":"translateX(0)",transition:"transform .28s cubic-bezier(.3,.8,.3,1)"}}>
            <div style={{flex:"0 0 50%",minWidth:0,height:(feedTab==="all"||feedAnimating)?"auto":0,overflow:(feedTab==="all"||feedAnimating)?"visible":"hidden"}}>
            {(
              <div style={{padding:"0 0 100px"}}>
                {feed.length===0 && !feedLoading && (
                  <div style={{padding:"48px 24px",textAlign:"center",color:"var(--text3)",fontSize:14}}>{t('feedEmpty')}</div>
                )}
                {(()=>{ const _row=(item,_fi,_asRow)=>{ /* FEEDFOLD_V3 */
                  const _all = [...MAP_SPOTS, ...dbSpots]; /* FEEDSAVE_V2 */ const matchSpot = _all.find(s=>String(s.id)===String(item.spot_id)) || _all.find(s=>s.name===item.spot);
                  const isMine = user && item.user_id===user.id;
                  const mk = "f"+item.id;
                  const _ts=(x)=>{ const m=String(x&&x.date||"").match(/(\d{4})\/(\d{1,2})\/(\d{1,2})\D+(\d{1,2}):(\d{2})/); return m? new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime() : null; }; /* FEEDCHAIN_V1 */
                  const _link=(x,y)=>{ if(!x||!y||!x.user_id||x.user_id!==y.user_id) return false; const ta=_ts(x), tb=_ts(y); return ta!=null&&tb!=null&&Math.abs(ta-tb)<=3*3600*1000; };
                  const isCont = _fi>0 && _link(feed[_fi-1], item);
                  const hasNext = _fi<feed.length-1 && _link(item, feed[_fi+1]);
                  let _s0=_fi; while(_s0>0 && _link(feed[_s0-1],feed[_s0])) _s0--;
                  let _e0=_fi; while(_e0<feed.length-1 && _link(feed[_e0],feed[_e0+1])) _e0++;
                  const _gn=_e0-_s0+1, _gk=String(feed[_s0].id), _gOpen=!!chainOpen[_gk]; /* FEEDFOLD_V1 */
                  const _cmp = _gn>=3 && !_gOpen; /* FEEDFOLD_V6 */
                  const _stk = ((_gn>=3 && _fi===_e0) ? feed.slice(_s0,_e0+1).filter(x=>x.hasImg && x.photos && x.photos[0]) : []);
                  const _stkShow = _stk.slice(0,4).reverse();
                  return (
                    <div key={item.id} onClickCapture={_cmp?(e)=>{ if(e.target.closest && e.target.closest("[data-prof]")) return; e.stopPropagation(); setChainOpen(o=>({...o,[_gk]:true})); }:undefined} style={{display:"flex",gap:12,padding:"0 16px",borderBottom:hasNext?"none":"1px solid var(--gray-100)",cursor:_cmp?"pointer":undefined}}>
                      <div style={{width:38,flexShrink:0,display:"flex",flexDirection:"column",alignItems:"center",paddingTop:isCont?0:14,position:"relative"}}>
                        {!isCont && <div data-prof="1" onClick={()=>item.user_id && openUserProfile(item.user_id)}
                          style={{width:38,height:38,borderRadius:"50%",background:"var(--gray-100)",overflow:"hidden",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
                          {item.avatar_url ? <img src={item.avatar_url} style={{width:"100%",height:"100%",objectFit:"cover"}}/> : <Ic.User s={18}/>}
                        </div>}
                        {(isCont||hasNext) && <div style={{position:"absolute",left:"50%",marginLeft:-1,width:2,background:"#E4E4E1",top:isCont?0:58,bottom:hasNext?-2:"auto",height:hasNext?"auto":24}}/>} {/* FEEDCHAIN_V2 FEEDCHAIN_V3 */}
                      </div>
                      <div style={{flex:1,minWidth:0,padding:_cmp?(isCont?"2px 0 3px":"14px 0 3px"):(isCont?"5px 0 12px":"14px 0"),transition:"padding .5s cubic-bezier(.22,1,.36,1)"}}>
                        <div style={{display:"flex",alignItems:isCont?"flex-start":"center",justifyContent:isCont?"flex-end":"space-between",gap:8,height:isCont?0:undefined}}> {/* FEEDCHAIN_V6 */}
                          {isCont ? null : <div data-prof="1" onClick={()=>item.user_id && openUserProfile(item.user_id)} style={{minWidth:0,cursor:"pointer",display:"flex",alignItems:"baseline",gap:6}}>
                            <span style={{fontWeight:700,fontSize:14,lineHeight:"18px",color:"var(--text)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{item.name}</span>
                          </div>}
                          {user && !isMine && (
                            <div style={{position:"relative",flexShrink:0,marginTop:isCont?5:0,opacity:_cmp?0:1,pointerEvents:_cmp?"none":"auto",transition:"opacity .3s ease .2s"}}>
                              <button onClick={()=>setTimelineMenu(m=>m===mk?null:mk)}
                                style={{background:"none",border:"none",cursor:"pointer",color:"var(--text3)",padding:"0 4px",fontSize:18,lineHeight:1}}>•••</button>
                              {timelineMenu===mk && (
                                <BottomSheet onClose={()=>setTimelineMenu(null)} cancel={t('cancel')}>
                                  <button onClick={async()=>{
                                    await supabase.from("reports").insert({reporter_id:user.id,target_type:"checkin",target_id:String(item.id),reason:"user_report"});
                                    setTimelineMenu(null);
                                    showToast(t('reportSent'));
                                  }} style={{display:"block",width:"100%",padding:"16px",background:"none",border:"none",textAlign:"center",fontSize:15,cursor:"pointer",fontFamily:"inherit"}}>{t('reportPost')}</button>
                                  <button onClick={async()=>{
                                    if(!item.user_id) return;
                                    if(!confirm(t('confirmBlockUser'))) return;
                                    await supabase.from("blocked_users").insert({blocker_id:user.id,blocked_id:item.user_id});
                                    setBlockedIds(b=>[...b,item.user_id]);
                                    setTimelineMenu(null);
                                    showToast(t('userBlocked'));
                                  }} style={{display:"block",width:"100%",padding:"16px",background:"none",border:"none",textAlign:"center",fontSize:15,color:"var(--red)",cursor:"pointer",fontFamily:"inherit"}}>{t('blockUser')}</button>
                                </BottomSheet>
                              )}
                            </div>
                          )}
                        </div>
                        {!isCont && (item.handle || !item.spot || _gn>=3) && <div style={{fontSize:12,lineHeight:"16px",color:"var(--text3)",marginTop:0}}>{item.handle ? "@"+item.handle : ""}{!item.spot && <span style={{fontSize:11,marginLeft:item.handle?8:0}}>{item.date}</span>}{_gn>=3 && (_cmp ? <span style={{marginLeft:10,fontSize:11}}>{_gn}件</span> : <button onClick={()=>setChainOpen(o=>({...o,[_gk]:false}))} style={{marginLeft:10,background:"none",border:"none",padding:0,fontSize:11,color:"#616168",cursor:"pointer",fontFamily:"inherit"}}>たたむ</button>)}</div>}
                        {item.spot && (
                          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,marginTop:isCont?(_cmp?0:14):14 /* FEEDCHAIN_V9 FEEDGAP_V1 */,paddingRight:(isCont&&user&&!isMine)?26:0,position:"relative"}}>{(isCont||hasNext) && <span style={{position:"absolute",left:-35,top:6,width:8,height:8,borderRadius:"50%",background:"#C8C8C5"}}/>} {/* FEEDDOT_V1 */} {/* FEEDSAVE_V1 FEEDCHAIN_V5 */}
                            <div style={{display:"flex",flexDirection:"column",alignItems:"flex-start",gap:0,minWidth:0}}><div onClick={()=>{ if(matchSpot){ setSelSpot(matchSpot); setOverlay("detail"); } }}
                              style={{fontSize:14,fontWeight:700,color:"var(--text)",cursor:matchSpot?"pointer":"default",minWidth:0}}>{item.spot}</div><span style={{fontSize:11,lineHeight:1.4,color:"var(--text3)",flexShrink:0}}>{isCont ? String(item.date).slice(11) : item.date}</span></div> {/* FEEDCHAIN_V7 FEEDCHAIN_V8 */}
                            
                          </div>
                        )}
                        {!item.spot && (<div style={{marginTop:6,fontSize:13,color:"#9B9B97",display:"flex",alignItems:"center"}}>{t('placeUnset')}{isMine && <button onClick={(e)=>{ e.stopPropagation(); openPlacePicker({later:item.id}); }} style={{marginLeft:8,padding:"3px 10px",borderRadius:999,border:"1px solid #D8D8D5",background:"#fff",color:"#616168",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{t('placeSet')}</button>}</div>)}
                        {item.note && <div style={{fontSize:14,color:"rgba(28,27,31,1)",lineHeight:1.6,marginTop:4,whiteSpace:_cmp?"nowrap":"pre-wrap",overflow:_cmp?"hidden":undefined,textOverflow:_cmp?"ellipsis":undefined}}>{item.note}</div>}
                        <div style={{display:"grid",gridTemplateRows:_cmp?"0fr":"1fr",opacity:_cmp?0:1,transition:_cmp?"grid-template-rows .4s cubic-bezier(.22,1,.36,1), opacity .2s ease":"grid-template-rows .55s cubic-bezier(.22,1,.36,1) .22s, opacity .4s ease .3s"}}><div style={{minHeight:0,overflow:"hidden"}}>
                        {item.hasImg && (
                          <div style={{display:"flex",gap:6,marginTop:8,overflowX:"auto"}}>
                            {item.photos.map((url,i)=>(
                              <img key={i} src={thumb(url)} onError={thumbErr(url)} loading="lazy" style={{width:120,height:120 /* FEEDPHOTO_V1 */,borderRadius:8,objectFit:"cover",flexShrink:0,display:"block",cursor:"pointer"}}
                                onClick={()=>setPhotoViewer({posts:[item],postIdx:0,imgIdx:i})}/>
                            ))}
                          </div>
                        )}
                        <div style={{display:"flex",alignItems:"center",gap:12,marginTop:14}}> {/* LIKE_V1 LIKEADJ_V1 LIKEADJ_V2 */}
                          {(()=>{ /* REACTIONS_V1 */
                            const _id = String(item.id), rc = reactCounts[_id]||{}, mine = myReacts[_id]||{};
                            const shown = REACT_EMOJIS.filter(e=>(rc[e]||0)>0 || mine[e]);
                            return (
                              <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",position:"relative"}}>
                                {shown.map(e=>(
                                  <button key={e} onClick={()=>toggleReaction(item,e)}
                                    style={{display:"inline-flex",alignItems:"center",gap:4,height:28,padding:"0 10px",borderRadius:14,border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:13,background:mine[e]?"#DEDEDA":"#F1F1EF",color:mine[e]?"#2A2A28":"#616168",fontWeight:mine[e]?500:400}}> {/* REACTIONS_V2 REACTIONS_V3 */}
                                    <span style={{fontSize:14,lineHeight:1}}>{e}</span><span>{rc[e]||0}</span>
                                  </button>
                                ))}
                                <button aria-label="reaction" onClick={()=>setReactPicker(p=>p===_id?null:_id)}
                                  style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:28,height:28,borderRadius:14,border:"0.5px solid var(--border-strong)",background:"none",cursor:"pointer",color:"#9B9B97",padding:0}}>
                                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.985 12.486a9 9 0 1 0 -8.463 8.504"/><path d="M16 19h6M19 16v6"/><path d="M9 10h.01M15 10h.01"/><path d="M9.5 15a3.5 3.5 0 0 0 5 0"/></svg>
                                </button>
                                {reactPicker===_id && <>
                                  <div onClick={()=>setReactPicker(null)} style={{position:"fixed",inset:0,zIndex:29}}/>
                                  <div style={{position:"absolute",bottom:36,left:0,zIndex:30,background:"#fff",borderRadius:24,boxShadow:"0 2px 14px rgba(0,0,0,.18)",padding:"6px 8px",display:"flex",gap:2}}>
                                    {REACT_EMOJIS.map(e=>(
                                      <button key={e} onClick={()=>toggleReaction(item,e)} style={{width:40,height:40,borderRadius:20,border:"none",background:mine[e]?"#E4E4E1":"none",fontSize:22,cursor:"pointer",padding:0,lineHeight:1}}>{e}</button>
                                    ))}
                                  </div>
                                </>}
                              </div>
                            );
                          })()}
                          {matchSpot && !String(matchSpot.id).startsWith("pub-") && (()=>{
                              const sv = isSaved(matchSpot);
                              const col = sv ? "#185FA5" : "var(--text3)";
                              return (
                                <button aria-label={t('saveAction')} onClick={()=>toggleSave(matchSpot)}
                                  style={{background:"none",border:"none",padding:4,margin:"-4px 0",cursor:"pointer",display:"flex",alignItems:"center",gap:3,flexShrink:0}}>
                                  <svg className={bmPop===String(matchSpot.id)?"bm-pop":""} width="17" height="17" viewBox="0 0 24 24" fill={sv?"#185FA5":"none"} stroke={sv?"#185FA5":"#9B9B97"} strokeWidth="2" strokeLinejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg>
                                  {(saveCounts[String(matchSpot.id)]||0)>0 && <span style={{fontSize:11,fontWeight:600,color:col}}>{saveCounts[String(matchSpot.id)]}</span>}
                                </button>
                              );
                            })()}
                        </div>
                        </div></div>
                        {_stkShow.length>0 && (
                          <div style={{display:"grid",gridTemplateRows:_cmp?"1fr":"0fr",opacity:_cmp?1:0,transition:_cmp?"grid-template-rows .45s cubic-bezier(.22,1,.36,1) .3s, opacity .3s ease .35s":"grid-template-rows .4s cubic-bezier(.22,1,.36,1), opacity .18s ease",pointerEvents:"none"}}><div style={{minHeight:0,overflow:"hidden"}}>
                            <div style={{position:"relative",height:146,margin:"12px 0 0"}}>
                              {_stkShow.map((x,i)=>(
                                <img key={x.id} src={thumb(x.photos[0])} onError={thumbErr(x.photos[0])} loading="lazy"
                                  style={{position:"absolute",left:i*44,top:[10,4,8,2][i%4],width:100,height:120,objectFit:"cover",borderRadius:10,border:"2px solid var(--white)",background:"var(--gray-100)",transform:`rotate(${[-4,2,-2,3][i%4]}deg)`,boxShadow:"0 1px 3px rgba(0,0,0,.12)"}}/>
                              ))}
                              {_stk.length>4 && <span style={{position:"absolute",left:3*44+70,top:112,background:"rgba(26,26,24,.75)",color:"#fff",fontSize:11,padding:"2px 8px",borderRadius:999}}>+{_stk.length-4}</span>}
                            </div>
                          </div></div>
                        )}
                      </div>
                    </div>
                  );
                }; return feed.map((item,_fi)=>_row(item,_fi,false)); })()}
                {feedHasMore && (
                  <div style={{textAlign:"center",padding:"16px"}}>
                    <button onClick={()=>{ if(!requireLogin("feed")) return; setFeedLimit(n=>n+30); }} disabled={feedLoading}
                      style={{background:"none",border:"1px solid var(--gray-100)",borderRadius:999,padding:"8px 20px",fontSize:13,color:"var(--text2)",cursor:"pointer",fontFamily:"inherit"}}>{user?t('feedMore'):t('feedGuestMore')}</button>
                  </div>
                )}
              </div>
            )}
            </div>
            <div style={{flex:"0 0 50%",minWidth:0,height:(feedTab==="mine"||feedAnimating)?"auto":0,overflow:(feedTab==="mine"||feedAnimating)?"visible":"hidden"}}>
            {(()=>{
              // モックタイムラインデータ (feedSwipe)
              const TIMELINE_MOCK = [];

              // archivesをタイムライン形式に変換してマージ
              const arcItems = archives.map(a=>({
                id: a.id,
                spot_id: a.spot_id||"",
                spot: a.spot,
                category: a.sub||"",
                area: "",
                date: a.date,
                dateKey: a.date?.slice(0,10)||"",
                dateLabel: (()=>{
                  const d = new Date(a.date?.slice(0,10));
                  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
                  return `${a.date?.slice(0,10).replace(/-/g,"/")} (${days[d.getDay()]})`;
                })(),
                emoji: a.emoji||"",
                color: a.color||"var(--gray-100)",
                note: a.note||"",
                hasImg: a.hasImg||false,
                photos: a.photos||[],
                limited: a.limited||false,
                eventName: a.eventName||"",
                dateFrom: a.dateFrom||"",
                dateTo: a.dateTo||"",
              }));

              const allItems = [...arcItems, ...TIMELINE_MOCK];
              const filtered = searchQ.trim()===""
                ? allItems
                : allItems.filter(item=>
                    item.spot.includes(searchQ) || item.note.includes(searchQ)
                  );

              // 日付でグループ化
              const groups = [];
              const seen = {};
              filtered.forEach(item=>{
                if(!seen[item.dateKey]){
                  seen[item.dateKey] = true;
                  groups.push({ dateKey: item.dateKey, dateLabel: item.dateLabel, items: [] });
                }
                groups.find(g=>g.dateKey===item.dateKey).items.push(item);
              });

              if(filtered.length===0) return (
                <div style={{padding:"48px 24px",textAlign:"center",color:"var(--text3)",fontSize:14}}>
                  {t('noCheckinRecords')}
                </div>
              );

              return (
                <div style={{padding:"8px 0 100px"}}>
                  {groups.map((group, gi)=>(
                    <div key={group.dateKey}>
                      {/* 日付ヘッダー */}
                      <div style={{padding:"16px 16px 8px",fontSize:14,fontWeight:700,color:"rgba(28,27,31,1)"}}>
                        {group.dateLabel}
                      </div>

                      {/* 投稿リスト */}
                      {group.items.map((item, ii)=>{
                        const matchSpot = MAP_SPOTS.find(s=>s.name===item.spot);
                        return (
                          <div key={item.id}
                            style={{display:"flex",gap:12,padding:"0 16px",cursor:"pointer",alignItems:"stretch"}}
                            onClick={()=>{
                              if(matchSpot){ setSelSpot(matchSpot); setOverlay("detail"); }
                            }}>
                            {/* ドット＋縦線 */}
                            <div style={{display:"flex",flexDirection:"column",alignItems:"center",flexShrink:0,width:12,paddingTop:3}}>
                              <div style={{width:2,background:"transparent",height:8,flexShrink:0}}/>
                              <div style={{width:9,height:9,borderRadius:"50%",background:"#E8452A",flexShrink:0}}/>
                              {ii < group.items.length-1
                                ? <div style={{width:2,flex:1,background:"#EDEDEC",minHeight:16,marginTop:8}}/>
                                : <div style={{height:8,flexShrink:0}}/>
                              }
                            </div>
                            {/* 内容 */}
                            <div style={{flex:1,minWidth:0,paddingTop:6,paddingBottom:16}}>
                              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:2}}>
                                <div style={{fontWeight:700,fontSize:14,color:item.spot?"rgba(28,27,31,1)":"#9B9B97",display:"flex",alignItems:"center"}}>{item.spot||t('placeUnset')}{!item.spot && item.id && !String(item.id).startsWith("mock") && <button onClick={(e)=>{ e.stopPropagation(); openPlacePicker({later:item.id}); }} style={{marginLeft:8,padding:"3px 10px",borderRadius:999,border:"1px solid #D8D8D5",background:"#fff",color:"#616168",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{t('placeSet')}</button>}</div>
                                {item.id && !String(item.id).startsWith("mock") && (
                                  <div style={{position:"relative",flexShrink:0}} onClick={e=>e.stopPropagation()}>
                                    <button onClick={()=>setTimelineMenu(m=>m===item.id?null:item.id)}
                                      style={{background:"none",border:"none",cursor:"pointer",color:"var(--text3)",padding:"0 4px",fontSize:18,lineHeight:1,marginTop:3}}>
                                      •••
                                    </button>
                                    {timelineMenu===item.id && (
                                      <BottomSheet onClose={()=>setTimelineMenu(null)} cancel={t('cancel')}>
                                        <button onClick={()=>{
                                          setEditingCheckin({id:item.id,spot_id:item.spot_id||selSpot?.id,note:item.note,photos:item.photos||[],dtEdit:true}); setEditDt(_dtv(item.date));
                                          setEditNote(item.note||"");
                                          setEditPhotos(item.photos||[]);
                                          setEditLimited(item.limited||false);
                                          setEditEventName(item.eventName||"");
                                          setEditDateFrom(item.dateFrom||"");
                                          setEditDateTo(item.dateTo||"");
                                          setTimelineMenu(null);
                                          if(item.spot_id){
                                            supabase.from("spots").select("hours,location").eq("id",item.spot_id).maybeSingle()
                                              .then(({data})=>{ setEditHours(data?.hours||""); setEditLocation(data?.location||""); });
                                          }
                                        }} style={{display:"block",width:"100%",padding:"16px",background:"none",border:"none",textAlign:"center",fontSize:15,cursor:"pointer",fontFamily:"inherit"}}>編集</button>
                                        <button onClick={async()=>{
                                          if(!confirm(t('confirmDeleteCheckin'))) return;
                                          const {supabase} = await import("../../lib/supabase");
                                          await delCheckinAndSpot(item.id);
                                          setArchives(a=>a.filter(x=>x.id!==item.id));
                                          setTimelineMenu(null);
                                        }} style={{display:"block",width:"100%",padding:"16px",background:"none",border:"none",textAlign:"center",fontSize:15,color:"var(--red)",cursor:"pointer",fontFamily:"inherit"}}>削除</button>
                                      </BottomSheet>
                                    )}
                                  </div>
                                )}
                              </div>
                              <div style={{fontSize:12,color:"var(--text3)",marginBottom:8,display:"flex",gap:8}}>
                                {item.category?.trim() && <span>{catLabel(item.category)}</span>}
                                {item.area?.trim() && <span>{item.area}</span>}
                                <span>{item.date?.slice(-5)}</span>
                              </div>
                              {item.note && (
                                <div style={{fontSize:14,color:"rgba(28,27,31,1)",lineHeight:1.6,marginBottom:8}}>
                                  {item.note}
                                </div>
                              )}
                              {item.hasImg && (
                                <div style={{display:"flex",gap:6,marginTop:4,overflowX:"auto"}}>
                                  {(item.photos&&item.photos.length>0) ? item.photos.map((url,i)=>(
                                    <img key={i} src={thumb(url)} onError={thumbErr(url)} loading="lazy" style={{width:120,height:120 /* FEEDPHOTO_V1 */,borderRadius:8,objectFit:"cover",flexShrink:0,display:"block",cursor:"pointer"}}
                                      onClick={e=>{e.stopPropagation();setPhotoViewer({posts:[item],postIdx:0,imgIdx:i});}}/>
                                  )) : (
                                    <div style={{width:"100%",height:180,borderRadius:8,background:item.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:48}}>
                                      {item.emoji}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* セパレーター */}
                      {gi < groups.length-1 && (
                        <div style={{height:1,background:"var(--gray-100)",margin:"8px 0"}}/>
                      )}
                    </div>
                  ))}
                </div>
              );
            })()}
            </div>
            </div>
            </div>
          </div>
        )}
        {/* ════ LIST ════ */}
        {tab==="list" && (()=>{
          const LIST_TAGS = [
            {id:"All", label:t('tagAll'), filter:()=>true, sort:(a,b)=>a.dist!=null&&b.dist!=null?a.dist-b.dist:a.dist!=null?-1:1},
            {id:"New", label:t('tagNew'), filter:()=>true, sort:(a,b)=>new Date(b.spot_created_at||0)-new Date(a.spot_created_at||0)},
            {id:"Limited", label:t('tagLimited'), filter:s=>activeEventTags.some(ev=>ev.spotIds.has(String(s.id))), sort:(a,b)=>a.dist!=null&&b.dist!=null?a.dist-b.dist:a.dist!=null?-1:1},
            {id:"Station", label:t('tagStation'), filter:s=>["train_station","transit_station","subway_station"].includes(s.category), sort:(a,b)=>0},
            {id:"Castle", label:t('tagCastle'), filter:s=>s.category==="castle", sort:(a,b)=>0},
            {id:"Museum", label:t('tagMuseum'), filter:s=>["museum","history_museum","art_museum"].includes(s.category), sort:(a,b)=>0},
            {id:"Park", label:t('tagPark'), filter:s=>["park","garden"].includes(s.category), sort:(a,b)=>0},
            {id:"Chiyoda", label:t('tagChiyoda'), filter:s=>s.area==="千代田区"||s.area==="Chiyoda City", sort:(a,b)=>0},
            {id:"Hakodate", label:t('tagHakodate'), filter:s=>s.area==="函館市", sort:(a,b)=>0},
            {id:"Shibuya", label:t('tagShibuya'), filter:s=>s.area==="渋谷区", sort:(a,b)=>0},
            {id:"Taito", label:t('tagTaito'), filter:s=>s.area==="台東区", sort:(a,b)=>0},
            {id:"Kanazawa", label:t('tagKanazawa'), filter:s=>s.area==="金沢市", sort:(a,b)=>0},
            ...activeEventTags.map(ev=>({id:"Event:"+ev.name, label:ev.name, filter:s=>ev.spotIds.has(String(s.id)), sort:(a,b)=>0})),
          ];
          const [listArea, setListArea] = [catSel, setCatSel];
          const activeTag = LIST_TAGS.find(t=>t.id===listArea) || LIST_TAGS[0];
          const getFiltered = (tag) => dbSpots
            .filter(tag.filter)
            .map(s=>{
              const dist = userLocation ? calcDist(userLocation.lat, userLocation.lng, s.lat, s.lng) : null;
              return {...s, dist};
            })
            .sort(tag.sort);
          const tagIdx = LIST_TAGS.findIndex(x=>x.id===activeTag.id);
          const prevTag = LIST_TAGS[tagIdx-1];
          const nextTag = LIST_TAGS[tagIdx+1];
          const onListTS = (e)=>{
            if(listBusy.current) return;
            listTouch.current = {x:e.touches[0].clientX, y:e.touches[0].clientY, lock:null};
          };
          const onListTM = (e)=>{
            const st = listTouch.current;
            if(!st || listBusy.current) return;
            const dx = e.touches[0].clientX - st.x;
            const dy = e.touches[0].clientY - st.y;
            if(st.lock===null){
              if(Math.abs(dx)<8 && Math.abs(dy)<8) return;
              st.lock = Math.abs(dx)>Math.abs(dy) ? "x" : "y";
              if(st.lock==="x") setListDragging(true);
            }
            if(st.lock!=="x") return;
            let d = dx;
            if((dx>0&&!prevTag)||(dx<0&&!nextTag)) d = dx/3;
            const el = listTrack.current;
            if(el){ el.style.transition="none"; el.style.transform=`translateX(${d}px)`; }
          };
          const onListTE = (e)=>{
            const st = listTouch.current;
            listTouch.current = null;
            if(!st || st.lock!=="x") return;
            const el = listTrack.current;
            const w = e.currentTarget.offsetWidth;
            const dx = e.changedTouches[0].clientX - st.x;
            const go = (dx>w*0.25&&prevTag) ? -1 : (dx<-w*0.25&&nextTag) ? 1 : 0;
            listBusy.current = true;
            if(el){ el.style.transition="transform .26s cubic-bezier(.4,0,.2,1)"; el.style.transform=`translateX(${-go*w}px)`; }
            setTimeout(()=>{
              if(go!==0) setListArea(LIST_TAGS[tagIdx+go].id);
              if(el){ el.style.transition="none"; el.style.transform="translateX(0px)"; }
              setListDragging(false);
              listBusy.current = false;
            }, 270);
          };
          const renderPanel = (tag) => { /* LISTSPLIT_V1 */
            const list = getFiltered(tag);
            return (
              <div key={tag.id}>
                <div style={{fontSize:13,fontWeight:700,color:"var(--text)",marginTop:12,marginBottom:8}}>{list.length.toLocaleString()} Stamps.</div>
                {list.length===0 && <div style={{color:"var(--text3)",textAlign:"center",marginTop:40}}>{t('noSpots')}</div>}
                {list.map(s=>{
                  const latestPhoto = archives.find(a=>a.spot===s.name&&a.photos?.length>0)?.photos?.[0] || window.__publicPhotos?.[s.name];
                  return (
                    <div key={s.id} onClick={()=>{setSelSpot(s); setOverlay("detail");}}
                      style={{display:"flex",alignItems:"flex-start",gap:12,padding:"12px 0",borderBottom:"1px solid var(--gray-50)",cursor:"pointer"}}>
                      <div style={{width:64,height:64,borderRadius:8,background:"var(--gray-100)",flexShrink:0,overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center"}}>
                        {latestPhoto
                          ? <img src={thumb(latestPhoto)} onError={thumbErr(latestPhoto)} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                          : <span style={{fontSize:28}}></span>}
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontWeight:600,fontSize:14,color:"var(--text)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{s.name}</div>
                        {s.location&&<div style={{fontSize:12,color:"var(--text3)",marginTop:2}}>{s.location}</div>}
                        {s.hours&&<div style={{fontSize:12,color:"var(--text3)",marginTop:1}}>{s.hours}</div>}
                      </div>
                      <div style={{fontSize:12,color:"var(--text2)",flexShrink:0}}>
                        {s.dist!=null ? fmtDist(s.dist) : ""}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          };
          return (
            <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>
              <div className="list-panel" style={{flex:1,minHeight:0,overflowY:"auto",padding:`${isNative?96:68}px 16px 120px`,boxSizing:"border-box"}}>
                {rallyCards.length>0 && (
                  <div style={{margin:"4px -16px 22px"}}>
                    <div style={{padding:"0 16px",fontSize:17,fontWeight:700,color:"#1A1A18"}}>Stamp Rally</div>
                    <div style={{height:16}}/>
                    <div className="bsheet-strip" onTouchStart={e=>e.stopPropagation()} onTouchMove={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()}
                      style={{display:"flex",gap:10,overflowX:"auto",scrollSnapType:"x mandatory",padding:"0 16px",scrollPaddingLeft:16,scrollbarWidth:"none"}}>
                      {rallyCards.map((r,i)=>{
                        const cols=["#E4DDD2","#D5DCE9","#E6D8D6"]; /* RALLYLIST_V3 RALLYLIST_V4 */ const tx="#1A1A18", tx2="#444";
                        return (
                          <div key={r.name} onClick={()=>{ setRallyOpen(r.name); setRallyPosts(null);
                              supabase.from("checkins").select("id,user_id,spot_id,spot_name,photo_urls,created_at").eq("event_name",r.name).order("created_at",{ascending:false}).limit(300)
                                .then(({data})=>setRallyPosts((data||[]).filter(x=>!blockedIds.includes(x.user_id)))); }}
                            style={{flex:"0 0 150px",width:150,minWidth:0,overflow:"hidden",scrollSnapAlign:"start",background:cols[i%cols.length],borderRadius:14,padding:12,boxSizing:"border-box",cursor:"pointer"}}>
                            <div style={{position:"relative",height:76,background:"rgba(255,255,255,0.45)",borderRadius:10,overflow:"hidden",marginBottom:10}}>
                              {r.cover ? <img src={thumb(r.cover)} onError={thumbErr(r.cover)} loading="lazy" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}}/> : <span style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,color:tx2}}>Stamps.</span>}
                            </div>
                            <div style={{fontSize:14,fontWeight:700,color:tx,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{r.name}</div>
                            <div style={{fontSize:12,color:tx2,marginTop:2}}>{r.ended?"終了":"開催中"}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {rallyCards.length>0 && <div style={{height:20}}/>}
                <div style={{fontSize:17,fontWeight:700,color:"#1A1A18",marginBottom:16}}>Spots</div> {/* LISTORDER_V1 */}
                <div onTouchStart={e=>e.stopPropagation()} onTouchMove={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()}
                  style={{overflowX:"auto",whiteSpace:"nowrap",margin:"0 -16px",padding:"0 16px 8px",display:"flex",gap:8,scrollbarWidth:"none"}}>
                {LIST_TAGS.map(tag=>(
                  <button key={tag.id} data-listtag={tag.id} onClick={()=>setListArea(tag.id)}
                    style={{display:"inline-block",padding:"6px 14px",borderRadius:20,border:`1px solid ${listArea===tag.id?"#616168":"var(--gray-200)"}`,boxShadow:"none",background:listArea===tag.id?"#616168":"var(--white)" /* CHIPBLACK_V1 CHIPGRAY_V1 */,color:listArea===tag.id?"#fff":"var(--text2)",fontSize:12,fontWeight:500,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap",flexShrink:0}}>
                    {tag.label}
                  </button>
                ))}
                </div>
                <div style={{touchAction:"pan-y",overflow:"hidden"}}
                  onTouchStart={onListTS} onTouchMove={onListTM} onTouchEnd={onListTE} onTouchCancel={onListTE}>
                  <div ref={listTrack}>{renderPanel(activeTag)}</div>
                </div>
              </div>
            </div>
          );
        })()}
        {/* ════ MAP ════ */}
        {tab==="map" && (
          <div className="map-screen">
            <div className="map-canvas">
  <MapView userLocation={userLocation} spots={dbSpots} onZoomLevel={(z)=>{ const lv=z<12?0:z<14?1:2; setPinLv(p=>p===lv?p:lv); }} route={routeInfo && routeInfo.coords ? routeInfo.coords : null} onMapClick={(e)=>{ const tg=e&&e.originalEvent&&e.originalEvent.target; if(tg&&tg.isConnected===false) return; /* PINTAP_V1 */ if(tg&&tg.closest&&tg.closest(".mapboxgl-marker")) return; if(mapSearchOpen){ closeMapSearch(); return; } if(selSpot) closeSheet(); }}>
    {[...MAP_SPOTS, ...dbSpots.filter(s=>s.lat&&s.lng&&!MAP_SPOTS.find(m=>m.name===s.name)), ...archives
        .filter(a => a.lat && a.lng && !MAP_SPOTS.find(s=>s.name===a.spot) && !dbSpots.find(s=>s.lat&&s.lng&&s.name===a.spot))
        .map(a=>({id:"arc-"+a.id, name:a.spot, lat:a.lat, lng:a.lng, category:a.category||"", area:"", checkins:0, hours:"", location:"", reviews:[], comment:a.note||"", stampUpdatedAt:null, stampUpdatedBy:null}))
      ]
      .filter(s=>{
        if(mapFilter==="saved") return isSaved(s);
        if(mapFilter==="checkedin") return isCheckedIn(s);
        if(mapFilter==="updated") return isStampUpdated(s);
        return true;
      })
      .map(s=>{
        const expired = isExpired(s);
        const saved = isSaved(s);
        const checked = isCheckedIn(s);
        const pinColor = expired ? "#F8C2B5" : saved ? "#185FA5" : checked ? "#A5EB24" : (spotCount(s.id,s.name)===0 ? "#B5B5B2" : "#E8452A"); /* PINGRAY_V1 */
        return (
          <MapMarker key={s.id} longitude={s.lng} latitude={s.lat} anchor={(pinLv===2||selSpot?.id===s.id)?"bottom":"center"}
            onClick={()=>{/* PINSWITCH_V1 */if(selSpot)setSheetSwitch(true);setSheetList(nearSpots(s));setSelSpot(s);setShowSaved(false);}}>
            <div style={{position:"relative",cursor:"pointer"}}>
              {(pinLv<2 && selSpot?.id!==s.id)
                ? <div style={{padding:pinLv===0?7:5}}><div style={{width:pinLv===0?9:16,height:pinLv===0?9:16,borderRadius:"50%",background:checked?"#A5EB24":pinColor,border:"1px solid #fff" /* PINTHIN_V1 */,boxSizing:"border-box",boxShadow:"0 0 2px rgba(0,0,0,0.25)"}}/></div>
                : (checked ? <CheckedPinSVG width={selSpot?.id===s.id?36:27} height={selSpot?.id===s.id?43:32}/> : <PinSVG color={pinColor} width={selSpot?.id===s.id?36:24} height={selSpot?.id===s.id?43:29}/>)}
            </div>
          </MapMarker>
        );
      })
    }
  </MapView>
</div>

            {/* search */} {/* SEARCHREG_V1 SEARCHREG_V2 */}
            <div style={{position:"absolute",top:isNative?72:32,left:16,right:16,height:44,zIndex:mapSearchMounted?40:20}}>
              <div style={{position:"absolute",left:0,top:0,height:44,width:mapSearchOpen?"calc(100% - 116px)":44,borderRadius:22,background:"var(--white)",boxShadow:"var(--sh-md)",display:"flex",alignItems:"center",overflow:"hidden",transition:"width .32s cubic-bezier(.4,0,.2,1)"}}>
                <button aria-label="検索" onClick={()=>{ if(!mapSearchOpen) openMapSearch(); }} style={{width:44,height:44,flexShrink:0,border:"none",background:"none",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"var(--text)",padding:0}}><Ic.Search/></button>
                <input ref={searchInputRef} tabIndex={mapSearchOpen?0:-1} placeholder="スタンプを検索" value={mapSearchQ} onChange={e=>setMapSearchQ(e.target.value)}
                  style={{flex:1,minWidth:0,border:"none",background:"none",outline:"none",fontSize:16,fontFamily:"inherit",color:"var(--text)",opacity:mapSearchOpen?1:0,pointerEvents:mapSearchOpen?"auto":"none",transition:"opacity .2s .1s"}}/>
                <button aria-label="閉じる" onClick={closeMapSearch} style={{width:36,height:44,flexShrink:0,border:"none",background:"none",cursor:"pointer",color:"var(--text3)",fontSize:20,padding:0,opacity:mapSearchOpen?1:0,pointerEvents:mapSearchOpen?"auto":"none",transition:"opacity .2s .1s"}}>×</button>
              </div>
              <div style={{position:"absolute",right:0,top:0,width:108,opacity:mapSearchOpen?1:0,transform:mapSearchOpen?"translateX(0)":"translateX(-14px)",pointerEvents:mapSearchOpen?"auto":"none",transition:"opacity .25s .08s, transform .32s cubic-bezier(.4,0,.2,1)"}}>
                <button onClick={()=>setSortMenu(v=>!v)} style={{width:"100%",height:44,borderRadius:22,border:"none",background:"var(--white)",boxShadow:"var(--sh-md)",display:"flex",alignItems:"center",justifyContent:"center",gap:5,padding:"0 10px",fontSize:12,color:"var(--text2)",cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/></svg>
                  {SORT_SHORT[spotSort]}
                </button>
                {sortMenu && <div style={{position:"absolute",top:50,right:0,minWidth:170,background:"#fff",borderRadius:12,boxShadow:"var(--sh-md)",padding:6}}>
                  {Object.entries(SORT_LABELS).map(([k,v])=>(
                    <button key={k} onClick={()=>{ setSpotSort(k); setSortMenu(false); }} style={{display:"block",width:"100%",textAlign:"left",padding:"10px 12px",border:"none",background:spotSort===k?"var(--gray-50)":"none",borderRadius:8,fontSize:14,color:"var(--text)",fontWeight:400,cursor:"pointer",fontFamily:"inherit"}}>{v}</button>
                  ))}
                </div>}
              </div>
            </div>
            {mapSearchMounted && (()=>{
              const q = mapSearchQ.trim().toLowerCase();
              let list = dbSpots.filter(x=>x.lat&&x.lng);
              if(q) list = list.filter(x=>(x.name||"").toLowerCase().includes(q)||(x.area||"").toLowerCase().includes(q)||catLabel(x.category).toLowerCase().includes(q));
              list = sortSpots(list).slice(0,20);
              return (
                <div style={{position:"absolute",top:(isNative?72:32)+52,left:16,right:16,zIndex:21,background:"var(--white)",borderRadius:12,boxShadow:"var(--sh-md)",maxHeight:"46vh",overflowY:"auto",WebkitOverflowScrolling:"touch",animation:"msIn .26s cubic-bezier(.4,0,.2,1)",opacity:mapSearchOpen?1:0,transform:mapSearchOpen?"none":"translateY(-6px)",pointerEvents:mapSearchOpen?"auto":"none",transition:"opacity .22s, transform .22s"}}>
                  {list.length===0 ? <div style={{padding:16,fontSize:13,color:"var(--text3)"}}>見つかりません</div> : list.map(x=>(
                    <div key={x.id} onClick={()=>pickSearchSpot(x)} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 14px",borderBottom:"0.5px solid var(--border)",cursor:"pointer"}}>
                      <div style={{width:40,height:40,borderRadius:8,background:"#ECECEA",flexShrink:0,overflow:"hidden"}}>{window.__publicPhotos?.[x.name] ? <img src={thumb(window.__publicPhotos[x.name])} onError={thumbErr(window.__publicPhotos[x.name])} style={{width:"100%",height:"100%",objectFit:"cover"}}/> : null}</div>
                      <div style={{minWidth:0,flex:1}}>
                        <div style={{fontSize:14,color:"var(--text)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{x.name}</div>
                        <div style={{fontSize:12,color:"var(--text2)",marginTop:1}}>{[catLabel(x.category),x.area].filter(Boolean).join("　")}</div>
                      </div>
                      {userLocation && <div style={{fontSize:12,color:"var(--text3)",flexShrink:0}}>{fmtDist(calcDist(userLocation.lat,userLocation.lng,x.lat,x.lng))}</div>}
                    </div>
                  ))}
                </div>
              );
            })()}

            

            {/* Filter bar */}
            <div className="map-filter-bar" style={{top:isNative?72:32,height:44,alignItems:"center",paddingLeft:68,opacity:mapSearchOpen?0:1,visibility:mapSearchOpen?"hidden":"visible",transform:mapSearchOpen?"translateX(14px)":"none",transition:mapSearchOpen?"opacity .2s, transform .28s, visibility 0s linear .28s":"opacity .22s .1s, transform .28s .1s, visibility 0s"}}>
              <button className={`map-filter-btn ${mapFilter==="all"?"on":""}`}
                onClick={()=>{setMapFilter("all");setShowSaved(false);}}>
                {t('filterAll')}
              </button>
              <button className={`map-filter-btn ${mapFilter==="saved"?"on":""}`}
                onClick={()=>{/* SAVEDCARD_V1 SAVEDCARD_V2 */ if(selSpot){ closeSheet(); setMapFilter("saved"); setTimeout(()=>setShowSaved(true),260); return; } setMapFilter("saved");setShowSaved(true);}}>
                <BookmarkSVG active={mapFilter==="saved"} size={14}/> {t('filterSaved')}
              </button>
              <button className={`map-filter-btn ${mapFilter==="checkedin"?"on":""}`}
                onClick={()=>{setMapFilter("checkedin");setShowSaved(false);}}>
                <CheckCircleSVG active={mapFilter==="checkedin"}/>
                {t('filterCheckedIn')}
              </button>
              </div>
            <button onClick={()=>{
                if(!navigator.geolocation) return;
                navigator.geolocation.getCurrentPosition(pos=>{
                  if(window.__mapboxFlyTo) window.__mapboxFlyTo(pos.coords.longitude, pos.coords.latitude);
                });
              }}
              style={{
                position:"fixed",
                bottom:isDesktop?"88px":"calc(80px + env(safe-area-inset-bottom))", /* LOCBTN_V1 */
                right:isDesktop?"24px":"calc(50% - min(358px, 100% - 32px) / 2 - 6px)",
                width:52, height:52,
                background:"none", border:"none", cursor:"pointer",
                padding:0, zIndex:(showSaved&&mapFilter==="saved")?5:50,
                transition:"bottom .3s cubic-bezier(.4,0,.2,1)",
              }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="52" height="52" viewBox="0 0 52 52" fill="none">
                <g filter="url(#filter0_d_190_2664)">
                  <rect x="6" y="4" width="40" height="40" rx="20" fill="white"/>
                  <mask id="mask0_190_2664" style={{maskType:"alpha"}} maskUnits="userSpaceOnUse" x="14" y="12" width="25" height="25">
                    <rect x="14" y="12" width="24.5" height="24.5" fill="#D9D9D9"/>
                  </mask>
                  <g mask="url(#mask0_190_2664)">
                    <path d="M25.1667 32.625V30.9583C23.4306 30.7639 21.941 30.0451 20.6979 28.8021C19.4549 27.559 18.7361 26.0694 18.5417 24.3333H16.875V22.6667H18.5417C18.7361 20.9306 19.4549 19.441 20.6979 18.1979C21.941 16.9549 23.4306 16.2361 25.1667 16.0417V14.375H26.8333V16.0417C28.5694 16.2361 30.059 16.9549 31.3021 18.1979C32.5451 19.441 33.2639 20.9306 33.4583 22.6667H35.125V24.3333H33.4583C33.2639 26.0694 32.5451 27.559 31.3021 28.8021C30.059 30.0451 28.5694 30.7639 26.8333 30.9583V32.625H25.1667ZM30.125 27.625C31.2639 26.4861 31.8333 25.1111 31.8333 23.5C31.8333 21.8889 31.2639 20.5139 30.125 19.375C28.9861 18.2361 27.6111 17.6667 26 17.6667C24.3889 17.6667 23.0139 18.2361 21.875 19.375C20.7361 20.5139 20.1667 21.8889 20.1667 23.5C20.1667 25.1111 20.7361 26.4861 21.875 27.625C23.0139 28.7639 24.3889 29.3333 26 29.3333C27.6111 29.3333 28.9861 28.7639 30.125 27.625ZM23.6458 25.8542C22.9931 25.2014 22.6667 24.4167 22.6667 23.5C22.6667 22.5833 22.9931 21.7986 23.6458 21.1458C24.2986 20.4931 25.0833 20.1667 26 20.1667C26.9167 20.1667 27.7014 20.4931 28.3542 21.1458C29.0069 21.7986 29.3333 22.5833 29.3333 23.5C29.3333 24.4167 29.0069 25.2014 28.3542 25.8542C27.7014 26.5069 26.9167 26.8333 26 26.8333C25.0833 26.8333 24.2986 26.5069 23.6458 25.8542Z" fill="#616168"/>
                  </g>
                </g>
                <defs>
                  <filter id="filter0_d_190_2664" x="0" y="0" width="52" height="52" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feFlood floodOpacity="0" result="BackgroundImageFix"/>
                    <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
                    <feOffset dy="2"/>
                    <feGaussianBlur stdDeviation="3"/>
                    <feComposite in2="hardAlpha" operator="out"/>
                    <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.03 0"/>
                    <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_190_2664"/>
                    <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_190_2664" result="shape"/>
                  </filter>
                </defs>
              </svg>
            </button>


            {/* bottom sheet */}
            <div className={`bsheet ${selSpot?"":"hidden"} ${sheetSwitch?"switching":""}`}>
              {selSpot && (()=>{
                const list = sheetList.find(x=>x.id===selSpot.id) ? sheetList : [selSpot];
                return (
                  <div key={list[0].id} className="bsheet-strip"
                    onScroll={e=>{ const el=e.currentTarget; const cw=(el.children[0]?.offsetWidth||1)+10; const i=Math.max(0,Math.min(list.length-1,Math.round(el.scrollLeft/cw))); const nx=list[i]; if(nx && nx.id!==selSpot.id){ setSelSpot(nx); if(window.__mapboxFlyTo && nx.lng && nx.lat) window.__mapboxFlyTo(nx.lng,nx.lat); } }}
                    style={{display:"flex",alignItems:"flex-end" /* MAPCARDS_V2 */,gap:10,overflowX:"auto",scrollSnapType:"x mandatory",width:"calc(100% + 32px)",margin:"0 -16px",padding:"0 16px",scrollPaddingLeft:16,scrollbarWidth:"none",WebkitOverflowScrolling:"touch"}}>
                    {list.map(sp=>{
                      const spotPosts = sp.id===selSpot.id ? spotCheckins.filter(a=>a.hasImg && String(a.spot_id)===String(sp.id)) : []; /* STALEPOSTS_V1 */
                      return (
<div key={sp.id} className="bsheet-card" style={{position:"relative",flex:"0 0 calc(100% - 48px)",width:"auto",scrollSnapAlign:"start"}}
  onTouchStart={e=>{e.currentTarget._startY=e.touches[0].clientY;}}
  onTouchEnd={e=>{
    const diff = e.changedTouches[0].clientY - e.currentTarget._startY;
    if(diff > 60) closeSheet();
  }}>
                   
                  {/* 保存ボタン（×と同じ高さ） */}
                  <button onClick={()=>toggleSave(sp)} title={isSaved(sp)?t('filterSaved'):t('saveAction')}
                    style={{position:"absolute",top:12,right:12,width:24,height:24,padding:0,background:"none",border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <svg className={bmPop===String(sp.id)?"bm-pop":""} width="20" height="20" viewBox="0 0 24 24" fill={isSaved(sp)?"#616168":"none"} stroke={isSaved(sp)?"#616168":"var(--text3)"} strokeWidth="2">
                      <path d="M5 3h14a1 1 0 011 1v17l-7-3-7 3V4a1 1 0 011-1z"/>
                    </svg>
                  </button>

                    {/* サムネイル＋情報 */}
                    <div className="bsheet-top">
                      <div className="bsheet-thumb">
                        {(spotPosts.length>0 && spotPosts[0].photos?.length>0) || window.__publicPhotos?.[sp.name]
                          ? <img key={String(sp.id)+"|"+String((spotPosts.length>0 && spotPosts[0].photos?.[0]) || window.__publicPhotos?.[sp.name])} /* THUMBKEY_V1 */ src={thumb((spotPosts.length>0 && spotPosts[0].photos?.[0]) || window.__publicPhotos?.[sp.name])} onError={thumbErr((spotPosts.length>0 && spotPosts[0].photos?.[0]) || window.__publicPhotos?.[sp.name])} decoding="async" style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:8,background:"#ECECEA"}}/>
                          : <div style={{width:"100%",height:"100%",background:"#ECECEA",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center"}}> {/* NOPHOTO_V2 */}<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#B0B0AD" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8h2l1.5-2h7L17 8h2a1 1 0 011 1v9a1 1 0 01-1 1H5a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.2"/></svg></div>
                        }
                      </div>
                      <div className="bsheet-info">
                        <h3 style={{paddingRight:36,lineHeight:1.4,wordBreak:"break-all"}}>{sp.name}</h3>
                        <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",columnGap:8,rowGap:0,marginTop:2}}>
  <span style={{fontSize:12,color:"var(--text2)",whiteSpace:"nowrap"}}>{catLabel(sp.category)}</span>
  <span style={{fontSize:12,color:"var(--text2)",whiteSpace:"nowrap"}}>{sp.area}</span>
</div>
                        <div className="checkin-count" style={{display:"flex",alignItems:"center",gap:4}}>
                          <Ic.Pin/> {userLocation && sp.lat && sp.lng ? fmtDist(calcDist(userLocation.lat,userLocation.lng,sp.lat,sp.lng)) : "—"}
                        </div>
                        {sp.limited && (
                          <div style={{marginTop:4,display:"flex",alignItems:"center",gap:4}}>
                            {isEnded(sp.dateTo) ? <span className="limited-badge" style={{background:"#9B9B97",color:"#fff"}}>終了</span> : <span className="limited-badge">LIMITED</span>}
                            {sp.dateFrom && <span style={{fontSize:11,color:"var(--text3)"}}>{sp.dateFrom} → {sp.dateTo||"?"}</span>}
                          </div>
                        )}
                        <p className="sheet-comment">{sp.comment}</p>
                        
                      </div>
                    </div>
                    <div style={{display:"flex",gap:8}}>
                      <button onClick={()=>openForm(sp)} style={{flex:"1.6 1 0",minWidth:0,whiteSpace:"nowrap",padding:"9px 0",background:"var(--red)",color:"#fff",border:"none",borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}> {/* UI5_V1 */}{t('checkinBtn')}</button>
                      <button onClick={()=>openDetail(sp)} style={{flex:"1 1 0",minWidth:0,whiteSpace:"nowrap",padding:"7.5px 0",background:"none",color:"#616168",border:"1.5px solid #9B9B97",borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{t('detailBtn')}</button>
                      <button onClick={()=>startRoute(sp)} style={{flex:"1 1 0",minWidth:0,whiteSpace:"nowrap",padding:"7.5px 0",background:"none",color:"#616168",border:"1.5px solid #9B9B97",borderRadius:10,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{t('routeBtn')}</button>
                    </div>
                  </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
{/* ルートカード */}
            {routeInfo && tab==="map" && (
              <div className="bsheet">
                <div className="bsheet-card" style={{position:"relative"}}>
                  <button onClick={()=>setRouteInfo(null)} style={{position:"absolute",top:12,right:12,background:"none",border:"none",cursor:"pointer",color:"var(--text3)",fontSize:18,lineHeight:1,width:24,height:24,display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
                  <div style={{paddingRight:32}}>
                    <div style={{fontSize:15,fontWeight:700,color:"var(--text)"}}>{routeInfo.spot.name}</div>
                    {routeInfo.dur!=null && (
                      <div style={{fontSize:20,fontWeight:700,marginTop:4,color:"var(--text)"}}>{t('routeWalk')} {Math.max(1,Math.round(routeInfo.dur/60))}{t('routeMin')}
                        <span style={{fontSize:13,fontWeight:500,color:"var(--text2)",marginLeft:8}}>{fmtDist(routeInfo.dist/1000)}</span>
                      </div>
                    )}
                    {routeInfo.far && <div style={{fontSize:13,color:"var(--text2)",marginTop:4}}>{t('routeFar')}（{fmtDist(routeInfo.km)}）</div>}
                  </div>
                  <button onClick={()=>setMapsChooser(true)} style={{width:"100%",padding:"12px 0",background:"#616168",color:"#fff",border:"none",borderRadius:14,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{t('routeOpenMaps')}</button>
                </div>
              </div>
            )}
                  {mapsChooser && routeInfo && (
        <BottomSheet onClose={()=>setMapsChooser(false)} cancel={t('routeCancel')}>
          <div style={{fontSize:12,color:"#9B9B97",textAlign:"center",padding:"8px 12px 12px",borderBottom:"1px solid #EBEBEB"}}>{t('routeChoose')}</div>
          <button onClick={()=>openMapsApp(routeInfo.spot,"apple")} style={{display:"block",width:"100%",padding:16,background:"none",border:"none",borderBottom:"1px solid #EBEBEB",fontSize:16,color:"#1A1A18",cursor:"pointer",fontFamily:"inherit"}}>{t('routeApple')}</button>
          <button onClick={()=>openMapsApp(routeInfo.spot,"google")} style={{display:"block",width:"100%",padding:16,background:"none",border:"none",fontSize:16,color:"#1A1A18",cursor:"pointer",fontFamily:"inherit"}}>{t('routeGoogle')}</button>
        </BottomSheet>
      )}
      {/* Saved spots panel */}
            <div className={`saved-panel ${showSaved&&mapFilter==="saved"?"":"hidden"}`}>
              <div className="saved-panel-hd" onTouchStart={e=>{ e.currentTarget.dataset.y=String(e.touches[0].clientY); }} onTouchEnd={e=>{ const y0=Number(e.currentTarget.dataset.y||0); if(e.changedTouches[0].clientY-y0>50){ setShowSaved(false); setMapFilter("all"); } }}>
                <div className="saved-grab" onClick={()=>{setShowSaved(false);setMapFilter("all");}}/>
                <h3>{t('savedSpotsHeader')} ({savedSpots.length})</h3>
              </div>
              {savedSpots.length===0
                ? <div className="saved-empty">{t('savedEmptyLine1')}<br/><span style={{fontSize:11,marginTop:4,display:"block"}}>{t('savedEmptyLine2')}</span></div>
                : sortSpots(savedSpots).map(s=>(
                  <div key={s.id} className="saved-item" onClick={()=>{/* PINSWITCH_V1 */if(selSpot)setSheetSwitch(true);setSheetList(nearSpots(s));setSelSpot(s);setShowSaved(false);}}>
                    <div className="saved-item-icon">{window.__publicPhotos?.[s.name] ? <img src={thumb(window.__publicPhotos[s.name])} onError={thumbErr(window.__publicPhotos[s.name])} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:8}}/> : null}</div>
                    <div className="saved-item-info">
                      <h4>{s.name}</h4>
                      <p>{catLabel(s.category)}　{s.area}</p>
                    </div>
                    <button className="bookmark-btn" onClick={e=>{e.stopPropagation();toggleSave(s);}}>
                      <BookmarkSVG active={true} size={18}/>
                    </button>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* ════ MYPAGE ════ */}
        {tab==="mypage" && (
          <div className="mypage-screen" onTouchStart={mpTs} onTouchEnd={mpTe}>
            <AppDownloadPopup />
            <button onClick={()=>setMenuOpen(true)} style={{position:"absolute",top:isNative?56:16,right:16,zIndex:30,background:"none",border:"none",padding:0,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#616168" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            {user && (
              <button onClick={openQr} aria-label={t('shareProfile')} style={{position:"absolute",top:isNative?56:16,right:56,zIndex:30,background:"none",border:"none",padding:0,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#616168" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
              </button>
            )}
            {!user ? (
              <>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"70vh",gap:16,padding:"0 32px",textAlign:"center"}}>
                <img src="/stamp_logo.png" alt="Stamps." style={{height:80}}/>
                <div style={{fontSize:14,color:"var(--text3)",lineHeight:1.6}}>{t('loginDescription')}</div>
                <button onClick={()=>doSocialLogin('google')} style={socialBtnStyle}>
                  {googleIcon}
                  {t('loginWithGoogle')}
                </button>
                <button onClick={()=>doSocialLogin('apple')} style={socialBtnStyle}>
                  {appleIcon}
                  {t('loginWithApple')}
                </button>
                <div style={{width:"100%",display:"flex",alignItems:"center",gap:8}}><div style={{flex:1,height:1,background:"var(--gray-200)"}}/><span style={{fontSize:12,color:"var(--text3)"}}>or</span><div style={{flex:1,height:1,background:"var(--gray-200)"}}/></div>
                <input id="magic-email" type="email" placeholder={t('emailPlaceholder')} style={{width:"100%",padding:"12px 16px",borderRadius:12,border:"1.5px solid var(--gray-200)",fontSize:16,fontFamily:"inherit",boxSizing:"border-box"}}/>
                <button onClick={async()=>{const email=document.getElementById('magic-email').value;if(!email)return;const{error}=await supabase.auth.signInWithOtp({email,options:{shouldCreateUser:true}});if(error)showToast(error.message);else{showToast(t('emailSent'));setOtpEmail(email);setOtpOpen(true);}}}
                  style={{width:"100%",padding:"14px 24px",background:"var(--gray-100)",color:"var(--text)",border:"none",borderRadius:14,fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
                  {t('loginWithEmail')}
                </button>
              </div>
              </>
            ) : (
              <>
              <div className="profile-hd" style={{marginTop:isNative?44:20}}>
              <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",gap:15}}>
                <div style={{flex:1,minWidth:0,paddingBottom:4}}>
                  <div className="prof-name">{profile.name}</div>
                  {profile.handle && <div style={{fontSize:13,color:"var(--text3)",marginTop:2}}>@{profile.handle}</div>}
                  <div className="prof-bio" style={{marginTop:12}}>{profile.bio}</div>
                  <div style={{fontSize:11,color:"var(--text3)",marginTop:14}}>Post: {archives.filter(a=>a.photos?.length>0).length}　Checkin: {archives.length}</div>
                  <button onClick={()=>{setEditDraft({name:profile.name,location:profile.location,bio:profile.bio,avatar_url:profile.avatar_url||"",handle:profile.handle||""});setProfileEditOpen(true);}}
                    style={{marginTop:12,padding:"6px 12px",borderRadius:8,border:"none",background:"#F4F4F2",color:"#616168",fontSize:11,fontWeight:500,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap" /* PROFBTN_V2 */}}>{t('profEditBtn')}</button> {/* PROFBTN_V1 */}
                </div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,alignSelf:"flex-start",marginTop:4}}>
                  <div className="avatar" style={{width:62,height:62}}>
                    {profile.avatar_url
                      ? <img src={profile.avatar_url} style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/>
                      : <Ic.User s={36}/>}
                  </div>
                </div>
              </div>
            </div>
            {(!profile.avatar_url || !profile.bio) && !profHintOff && (
              <div style={{display:"flex",alignItems:"center",gap:10,margin:"14px 16px 0",padding:"10px 12px",border:"1px solid #D8D8D5",borderRadius:12,background:"#fff"}}>
                <div style={{flex:1,minWidth:0,fontSize:14,fontWeight:700,color:"var(--text)"}}>{t('profHint')}</div>
                <button onClick={()=>{setEditDraft({name:profile.name,location:profile.location,bio:profile.bio,avatar_url:profile.avatar_url||"",handle:profile.handle||""});setProfileEditOpen(true);}}
                  style={{flexShrink:0,padding:"6px 12px",borderRadius:999,border:"1px solid #D8D8D5",background:"#fff",color:"#616168",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{t('profHintBtn')}</button>
                <button aria-label="close" onClick={()=>{ setProfHintOff(true); try{ localStorage.setItem("stamps_prof_hint_off","1"); }catch(e){} }}
                  style={{flexShrink:0,background:"none",border:"none",color:"var(--text3)",fontSize:18,lineHeight:1,cursor:"pointer",padding:"0 2px"}}>×</button>
              </div>
            )}

            {/* BOOK_V1 タブ */}
            <div style={{display:"flex",gap:6,padding:"16px 16px 0"}}>
              {[["all",t('mpAll')],["folders",t('mpFolders')]].map(([k,l])=>(
                <button key={k} onClick={()=>setMpTab(k)} style={{padding:"8px 16px",borderRadius:999,border:"none",background:mpTab===k?"#616168":"#EBEBEB",color:mpTab===k?"#fff":"#1A1A18",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{l}</button>
              ))}
            </div>
            {mpTab==="all" && archivesReady && archives.length===0 && ( /* EMPTYMP_V1 */
              <div style={{margin:"22px 16px 120px",border:"1px dashed #B8B8B4",borderRadius:16,padding:"28px 16px",textAlign:"center"}}>
                <div style={{width:52,height:52,borderRadius:"50%",border:"1.5px dashed #888780",margin:"0 auto 10px",display:"flex",alignItems:"center",justifyContent:"center",color:"#888780"}}>
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 21h14M6 17h12l-1-5a3 3 0 0 0-3-3h-4a3 3 0 0 0-3 3z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>
                </div>
                <div style={{fontSize:15,fontWeight:700,color:"var(--text)"}}>{t('emptyMpTitle')}</div>
                <div style={{fontSize:12,color:"var(--text3)",margin:"4px 0 14px"}}>{t('emptyMpSub')}</div>
                <button onClick={()=>openQuick()} style={{background:"#E8452A",color:"#fff",border:"none",borderRadius:999,padding:"10px 26px",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{t('emptyMpBtn')}</button>
              </div>
            )}
            {mpTab==="all" && (
              <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:2,padding:"20px 16px 120px"}}> {/* MARGIN_V1 */}
                {archives.filter(e=>e.photos&&e.photos.length>0).map(e=>(
                  <div key={e.id} style={{cursor:"pointer",minWidth:0}} onClick={()=>{setSelArc(e);setSelArcFolderName("All");}}>
                    <div style={{width:"100%",aspectRatio:"1 / 1",overflow:"hidden",background:"#fff"}}>
                      <img src={thumb(e.photos[0])} onError={thumbErr(e.photos[0])} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {mpTab==="book" && <BookView archives={archives} thumb={thumb} thumbErr={thumbErr} t={t} onOpen={(e)=>{setSelArc(e);setSelArcFolderName("All");}}/>}

            {/* フォルダ一覧 */}
            {mpTab==="folders" && (()=>{
              const allFolders = [
                  ...folders.map(f=>({
                  id: f.id,
                  title: f.title,
                  cover_url: f.cover_url,
                  items: archives.filter(e=>f.ids.includes(e.id))
                }))
              ];
              return (
                <div style={{padding:"20px 16px 100px"}}>
                  <div style={{display:"grid",gridTemplateColumns:isDesktop?"repeat(5,1fr)":"1fr 1fr 1fr",gap:isDesktop?12:8}}>
                    {allFolders.map(f=>{
                      const coverUrl = f.cover_url || f.items.find(e=>e.photos&&e.photos.length>0)?.photos[0];
                      return (
                        <div key={f.id} onClick={()=>setSelGroup({id:f.id,title:f.title,items:f.items})}
                          style={{borderRadius:8,overflow:"hidden",cursor:"pointer",position:"relative",aspectRatio:"2/3",background:"#fff",border:"1px solid #EBEBEB",boxSizing:"border-box"}}>
                          {coverUrl ? (
                            <img src={coverUrl}
                              style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
                          ) : (
                            <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28}}></div>
                          )}
                          {f.id!=="all" && (
                            <div style={{position:"absolute",top:6,right:6}} onClick={e=>e.stopPropagation()}>
                              <button onClick={()=>setFolderMenuOpen(m=>m===f.id?null:f.id)}
                                style={{background:"rgba(0,0,0,.4)",border:"none",borderRadius:"50%",width:24,height:24,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#fff",padding:0}}>
                                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></svg>
                              </button>
                              {folderMenuOpen===f.id && (
                                <div style={{position:"absolute",top:28,right:0,background:"#fff",borderRadius:8,boxShadow:"0 2px 8px rgba(0,0,0,.2)",overflow:"hidden",zIndex:5}}>
                                  <button onClick={async()=>{
                                    if(!confirm(t('confirmDeleteFolder'))) return;
                                    await supabase.from("folders").delete().eq("id", f.id);
                                    setFolders(fs=>fs.filter(fo=>fo.id!==f.id));
                                    setFolderMenuOpen(null);
                                    showToast(t('folderDeleted'));
                                  }} style={{background:"none",border:"none",padding:"10px 16px",color:"var(--red)",fontSize:13,cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit"}}>{t('delete')}</button>
                                </div>
                              )}
                            </div>
                          )}
                          <div style={{position:"absolute",bottom:0,left:0,right:0,
                            padding:"20px 8px 8px",
                            background:"linear-gradient(to top,rgba(0,0,0,.5),transparent)"}}>
                            <div style={{color:"#fff",fontWeight:700,fontSize:13}}>{f.title}</div>
                            <div style={{color:"rgba(255,255,255,.7)",fontSize:11}}>{f.items.filter(e=>e.photos&&e.photos.length>0).length} stamps</div>
                          </div>
                        </div>
                      );
                    })}
                    <button onClick={()=>setShowFolderModal(true)}
                      style={{display:"flex",alignItems:"center",justifyContent:"center",
                        aspectRatio:"2/3",background:"none",border:"1.5px dashed var(--border)",borderRadius:8,
                        cursor:"pointer",color:"var(--text2)",fontSize:24,fontFamily:"inherit"}}>
                      ＋
                    </button>
                  </div>
                </div>
              );
            })()}
            </>
            )}
          </div>
        )}

        {/* ════ BOTTOM NAV ════ */}


        {/* ════ CHECKIN FORM OVERLAY ════ */}
        <div className={`overlay ${overlay==="form"?"open":""}`} style={{overflowY:"auto"}}>
          {selSpot && overlay==="form" && <>
            <div style={{display:"flex",alignItems:"center",padding:`${isNative?64:14}px 16px 12px`,position:"sticky",top:0,background:"var(--white)",zIndex:10}}>
              <button className="ov-back" style={{position:"static",background:"none",border:"none",cursor:"pointer",color:"var(--text2)",display:"flex",padding:0}} onClick={closeOv}>
                <Ic.Back/>
              </button>
            </div>
            <div className="ov-maparea">
              <Map
                mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
                initialViewState={{
                  longitude: selSpot.lng || 139.7016,
                  latitude: selSpot.lat || 35.6580,
                  zoom: 15,
                }}
                style={{ width: '100%', height: '100%' }}
                mapStyle="mapbox://styles/kthhtm/cmptvkv4f006501su5hqm3cp2"
                interactive={false}
              >
                <div style={{position:"absolute",left:"50%",top:"50%",transform:"translate(-50%,-100%)"}}>
                  <PinSVG color="var(--red)"/>
                </div>
              </Map>
            </div>
            <div className="ov-body">
              <div className="ov-name">{selSpot.name}</div>
              <div className="ov-sub">{catLabel(selSpot.category)}　{selSpot.area}</div>
              {!(showSpotEdit && isCheckedIn(selSpot)) && (
              <div className="input-card">
                <textarea placeholder={t('latestInfoPlaceholder')} value={ciText} onChange={e=>setCiText(e.target.value)}/>
                {ciPhotos.length > 0 && (
                  <div className="prev-wrap" style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                    {ciPhotos.map((p,i)=>(
                      <div key={i} style={{position:"relative"}}>
                        <img src={p.url} style={{width:90,height:70,borderRadius:8,objectFit:"cover",display:"block"}}/>
                        <button className="prev-rm" onClick={()=>setCiPhotos(ps=>ps.filter((_,pi)=>pi!==i))}>×</button>
                        <button aria-label="切り取り" onClick={()=>setCropIdx(i)} style={{position:"absolute",right:4,bottom:4,width:24,height:24,borderRadius:"50%",border:"none",background:"rgba(0,0,0,0.55)",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",padding:0,cursor:"pointer"}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2v14a2 2 0 002 2h14M2 6h14a2 2 0 012 2v14"/></svg></button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="media-row">
                  <label className="mbtn" style={{cursor:"pointer"}}>
                    <Ic.Photo/>
                    <input type="file" accept="image/*" multiple style={{display:"none"}}
                      onChange={async e=>{
                        const files = Array.from(e.target.files);
                        e.target.value="";
                        for(const f of files){
                          const resized = await resizeImage(f);
                          setCiPhotos(ps=>[...ps,resized]);
                        }
                      }}/>
                  </label>
                  <label className="mbtn" style={{cursor:"pointer"}}>
                    <Ic.Camera/>
                    <input type="file" accept="image/*" capture="environment" style={{display:"none"}}
                      onChange={async e=>{
                        const f=e.target.files[0]; if(!f) return;
                        e.target.value="";
                        const resized = await resizeImage(f);
                        setCiPhotos(ps=>[...ps,resized]);
                      }}/>
                  </label>
                  <label className="mbtn" aria-label={t('scanBtn')} title={t('scanBtn')} style={{cursor:"pointer"}}> {/* SCANICON_V1 */}
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><circle cx="12" cy="12" r="3.5"/></svg>
                    <input ref={scanInputRef} type="file" accept="image/*" style={{display:"none"}}
                      onChange={e=>{ const f=e.target.files[0]; e.target.value=""; if(f) setScanSrc(URL.createObjectURL(f)); }}/>
                  </label>
                  {scanSrc && createPortal(
                    <ScanModal src={scanSrc}
                      L={{title:t('scanTitle'),hint:t('scanHint'),next:t('scanNext'),result:t('scanResult'),note:t('scanNote'),use:t('scanUse'),retake:t('scanRetake'),cancel:t('scanCancel'),bgT:t('scanBgT'),bgW:t('scanBgW'),bgC:t('scanBgC'),bgG:t('scanBgG'),bgB:t('scanBgB'),bgX:t('scanBgX'),tAngle:t('scanTabAngle'),tPersp:t('scanTabPersp'),tErase:t('scanTabErase'),tBg:t('scanTabBg'),vert:t('scanVert'),horz:t('scanHorz'),toolErase:t('scanToolErase'),toolRestore:t('scanToolRestore'),undo:t('scanUndo'),reset:t('scanReset'),brush:t('scanBrush'),hintGeo:t('scanHintGeo'),tShadow:t('scanTabShadow'),hintShadow:t('scanHintShadow'),hintAuto:t('scanHintAuto')}}
                      onCancel={()=>{ URL.revokeObjectURL(scanSrc); setScanSrc(null); }}
                      onRetake={()=>{ URL.revokeObjectURL(scanSrc); setScanSrc(null); scanInputRef.current?.click(); }}
                      onDone={(p)=>{ setCiPhotos(ps=>[...ps,p]); URL.revokeObjectURL(scanSrc); setScanSrc(null); }}/>,
                    document.body)}
                </div>
              </div>)}
              {/* スタンプ情報カード STAMPCARD_V1 */}
              {(() => {
                const _sc = (typeof window!=="undefined" && window.__spotsCache?.[selSpot.name]) || {};
                const hoursV = selSpot.hours || _sc.hours || "";
                const _locRaw = selSpot.location || _sc.location || ""; const locV = (_locRaw && _locRaw!==selSpot.address && _locRaw!==selSpot.formatted_address) ? _locRaw : "";
                const registered = !!(hoursV || locV);
                const showSpotRows = (showSpotEdit && isCheckedIn(selSpot)) || (showSpotEdit && !registered) || infoEdit;
                const showRally = !(showSpotEdit && isCheckedIn(selSpot));
                const hoursOpts = ["終日","9:00-17:00","10:00-18:00"];
                const locOpts = ["改札内","改札外","施設内","入り口横","駅員に依頼"];
                const chip = (active) => ({flexShrink:0,display:"inline-flex",alignItems:"center",padding:"6px 14px",borderRadius:20,border:`1px solid ${active?"#616168":"var(--gray-200)"}`,background:active?"#616168":"var(--white)",color:active?"#fff":"var(--text2)",fontSize:12,fontWeight:500,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"});
                const addChip = {flexShrink:0,display:"inline-flex",alignItems:"center",padding:"6px 14px",borderRadius:20,border:"1px dashed var(--gray-200)",background:"transparent",color:"var(--text3)",fontSize:12,fontWeight:500,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"};
                const rowStyle = {display:"flex",gap:8,overflowX:"auto",padding:"0 14px",scrollbarWidth:"none",WebkitOverflowScrolling:"touch"};
                const labStyle = {padding:"0 14px",fontSize:12,fontWeight:500,color:"var(--text3)",marginBottom:8};
                const inpStyle = {margin:"10px 14px 0",width:"calc(100% - 28px)",background:"#fff",boxSizing:"border-box"};
                const hoursVis = hoursInput || (!!ciHours && !hoursOpts.includes(ciHours));
                const locVis = locInput || (!!ciLocation && !locOpts.includes(ciLocation));
                const rallyVis = rallyInput || (!!ciEventName && !eventSuggestions.some(e=>e.event_name===ciEventName));
                const periodVis = rallyVis || !!ciEventName || !!ciDateFrom || !!ciDateTo;
                return (
                  <div style={{width:"100%",boxSizing:"border-box",background:"var(--gray-50)",borderRadius:12,padding:"14px 0 4px",marginTop:8,marginBottom:12}}>
                    <div style={{padding:"0 14px 10px",fontSize:13,fontWeight:700,color:"var(--text)"}}>スタンプの情報</div>
                    {!showSpotRows && (
                      <div style={{padding:"0 14px 14px",fontSize:13,color:"var(--text)"}}>
                        {registered ? (
                          <>
                            {locV && <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:6}}><span style={{display:"inline-flex",width:16,flexShrink:0,marginTop:2,justifyContent:"center",color:"var(--text3)"}}><Ic.Pin/></span><span>{locV}</span></div>} {/* INFOROWS_V1 */}
                            {hoursV && <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:6}}><span style={{display:"inline-flex",width:16,flexShrink:0,marginTop:2,justifyContent:"center",color:"var(--text3)"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h14v12l-5 5H5z"/><path d="M14 21v-5h5"/><path d="M8 9h8M8 13h4"/></svg></span><span>{hoursV}</span></div>}
                          </>
                        ) : (
                          <div style={{color:"var(--text3)"}}>備考・スタンプの場所は未登録です</div>
                        )}
                        <button onClick={()=>{setInfoEdit(true);setCiHours(hoursV);setCiLocation(locV);}} style={{marginTop:4,padding:0,background:"none",border:"none",color:"var(--text3)",fontSize:12,textDecoration:"underline",cursor:"pointer",fontFamily:"inherit"}}>{registered?"情報を修正する":"情報を追加する"}</button>
                      </div>
                    )}
                    {showSpotRows && (
                      <>
                        <div style={{padding:"4px 0 14px"}}>
                          <div style={labStyle}>{t('hoursLabel')}</div>
                          <input className="modal-input" placeholder={t('hoursPlaceholder')}
                            value={ciHours} onChange={e=>setCiHours(e.target.value)} style={{...inpStyle,margin:"0 14px"}}/>
                        </div>
                        <div style={{padding:"4px 0 14px"}}>
                          <div style={labStyle}>スタンプの場所</div>
                          <div style={rowStyle}>
                            {locOpts.map(o=>(
                              <button key={o} onClick={()=>setCiLocation(ciLocation===o?"":o)} style={chip(ciLocation===o)}>{o}</button>
                            ))}
                            {!locVis && <button onClick={()=>setLocInput(true)} style={addChip}>＋ 入力</button>}
                          </div>
                          {locVis && (
                            <input className="modal-input" placeholder={t('stampLocationPlaceholder')} autoFocus={locInput}
                              value={ciLocation} onChange={e=>setCiLocation(e.target.value)} style={inpStyle}/>
                          )}
                        </div>
                      </>
                    )}
                    {showRally && (
                      <div style={{padding:"4px 0 14px"}}>
                        <div style={labStyle}>スタンプラリー</div>
                        <div style={rowStyle}>
                          {eventSuggestions.map((ev,i)=>{
                            const ended = isEnded(ev.date_to);
                            const active = ciEventName===ev.event_name;
                            return (
                              <button key={i} onClick={()=>{ if(active){setCiEventName("");setCiDateFrom("");setCiDateTo("");} else {setCiEventName(ev.event_name);setCiDateFrom(ev.date_from||"");setCiDateTo(ev.date_to||"");} }}
                                style={{...chip(active),color:active?"#fff":(ended?"var(--text3)":"var(--text2)")}}>
                                {ev.event_name}
                                {ended && <span style={{fontSize:10,fontWeight:700,background:active?"rgba(255,255,255,.3)":"#9B9B97",color:"#fff",borderRadius:100,padding:"1px 6px",marginLeft:6}}>終了</span>}
                              </button>
                            );
                          })}
                          {!rallyVis && <button onClick={()=>setRallyInput(true)} style={addChip}>＋ 新規</button>}
                        </div>
                        {rallyVis && (
                          <input className="modal-input" placeholder="例：JR東日本 夏の駅スタンプラリー" autoFocus={rallyInput}
                            value={ciEventName} onChange={e=>setCiEventName(e.target.value)} style={inpStyle}/>
                        )}
                        {periodVis && (
                          <>
                            <div onClick={()=>setCiPeriodOpen(v=>!v)} style={{display:"flex",justifyContent:"space-between",alignItems:"center",margin:"12px 14px 0",fontSize:13,color:"var(--text2)",cursor:"pointer"}}>
                              <span>期間を設定する（任意）</span>
                              <span style={{color:"var(--text3)",fontSize:18,lineHeight:1}}>{(ciPeriodOpen||ciDateFrom||ciDateTo)?"−":"＋"}</span>
                            </div>
                            {(ciPeriodOpen||ciDateFrom||ciDateTo) && (
                              <div className="limited-dates" style={{margin:"8px 14px 0",width:"auto",background:"transparent"}}> {/* DATESFIX_V1 */}
                                <div className="limited-date-field">
                                  <span className="limited-date-label">START</span>
                                  <input type="date" className="limited-date-input" value={ciDateFrom} onChange={e=>setCiDateFrom(e.target.value)} style={{appearance:"none",WebkitAppearance:"none"}}/>
                                </div>
                                <span className="limited-sep" style={{paddingBottom:10,flexShrink:0}}>→</span>
                                <div className="limited-date-field">
                                  <span className="limited-date-label">END</span>
                                  <input type="date" className="limited-date-input" value={ciDateTo} onChange={e=>setCiDateTo(e.target.value)} style={{appearance:"none",WebkitAppearance:"none"}}/>
                                </div>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}
              </div>
              {!(showSpotEdit && isCheckedIn(selSpot)) && <div className="vis-row" style={{paddingLeft:16,paddingRight:16,width:"100%",boxSizing:"border-box",marginTop:"-4px"}}>
                <label>{t('visibilityLabel')}</label>
                <div className="vis-tog">
                  <button className={`vtbtn ${ciVis==="public"?"on":""}`} onClick={()=>setCiVis("public")}>{t('makePublic')}</button>
                  <button className={`vtbtn ${ciVis==="private"?"on":""}`} onClick={()=>setCiVis("private")}>{t('onlyMe')}</button>
                </div>
              </div>}
              {showSpotEdit && isCheckedIn(selSpot) ? (
                <button className="submit-btn" onClick={async()=>{
                  if(ciHours||ciLocation){
                    await supabase.from("spots").upsert({
                      id:String(selSpot.id||selSpot.name),
                      name:selSpot.name,
                      hours:ciHours||"",
                      location:ciLocation||"",
                      creator_name:profile.name||user?.email||"",
                      created_by:user?.id||"",
                      updated_at:new Date().toISOString(),
                    },{onConflict:"id"});
                    setSelSpot(s=>s?{...s,hours:ciHours||s.hours,location:ciLocation||s.location,creator_name:profile.name||user?.email||"",created_by:user?.id||"",spot_updated_at:new Date().toISOString()}:s);
                  }
                  setOverlay("detail");
                  showToast(t('spotInfoUpdated'),"ok");
                }} style={{marginTop:40,marginBottom:120,marginLeft:16,marginRight:16,width:"calc(100% - 32px)"}}>
                  {t('saveAction')}
                </button>
              ) : (
                <button className="submit-btn" onClick={submit} disabled={submitting} style={{marginTop:40,marginBottom:120,marginLeft:16,marginRight:16,width:"calc(100% - 32px)",opacity:submitting?0.5:1}}>{submitting?t('submitting'):t('checkinBtn')}</button>
              )}
          </>}
        </div>


        {/* ════ DETAIL OVERLAY ════ */}
        {/* ════ USER PROFILE ════ */}
        <div className={`overlay ${overlay==="user"?"open":""}`} style={{overflowY:"auto"}}>
          {viewUser && overlay==="user" && (
            <>
              <div style={{display:"flex",alignItems:"center",padding:`${isNative?64:14}px 16px 12px`,position:"sticky",top:0,background:"var(--white)",zIndex:10}}>
                <button className="ov-back" style={{position:"static",background:"none",border:"none",cursor:"pointer",color:"var(--text2)",display:(shareLanding&&!isNative)?"none":"flex",padding:0}} onClick={()=>setOverlay(selSpot?"detail":null)}>
                  <Ic.Back/>
                </button>
                {shareLanding && !isNative && (<>
                  <a href="https://apps.apple.com/jp/app/id6811545575" onClick={()=>trackEv("share_download_click")} style={{flex:1,minWidth:0,display:"block",textAlign:"center",padding:"8px 10px",borderRadius:12,background:"#EBEBEB",color:"#1A1A18",fontSize:"clamp(10px,2.8vw,12px)",fontWeight:700,lineHeight:1.3,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"clip",textDecoration:"none"}}>{t('shareBtnFull')}</a> {/* SHARELANDING_V5 */}
                </>)}
              </div>
              {viewUser.id && userFrameOk!==viewUser.id && (
                <div style={{position:"absolute",left:0,right:0,bottom:0,top:isNative?100:(shareLanding?66:52),background:"#fff",padding:"8px 16px",overflow:"hidden"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:15}}>
                    <div style={{minWidth:0}}>
                      <div style={{fontSize:16,fontWeight:700,color:"var(--text)",minHeight:20}}>{viewUser.name||""}</div>
                      {viewUser.handle && <div style={{fontSize:13,color:"var(--text3)",marginTop:2}}>@{viewUser.handle}</div>}
                      <div style={{height:12,width:140,background:"#F2F2F0",borderRadius:6,marginTop:14}}/>
                    </div>
                    <div style={{width:62,height:62,borderRadius:"50%",background:"#EBEBEB",overflow:"hidden",flexShrink:0}}>{viewUser.avatar_url && <img src={viewUser.avatar_url} style={{width:"100%",height:"100%",objectFit:"cover"}}/>}</div>
                  </div>
                  <div style={{display:"flex",gap:6,marginTop:20}}>{["All","Folders","Atlas"].map((l,i)=>(<span key={l} style={{padding:"8px 16px",borderRadius:999,background:i===0?"#616168":"#EBEBEB",color:i===0?"#fff":"#1A1A18",fontSize:13,fontWeight:700}}>{l}</span>))}</div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:2,marginTop:12}}>{Array.from({length:25}).map((_,i)=>(<div key={i} style={{aspectRatio:"1",background:"#F4F4F2"}}/>))}</div>
                </div>
              )}
              {viewUser.id && <iframe key={viewUser.id} src={`/u/${viewUser.id}?embed=1`} title="user" onLoad={()=>setUserFrameOk(viewUser.id)} style={{position:"absolute",left:0,right:0,bottom:0,top:isNative?100:(shareLanding?66:52),width:"100%",height:`calc(100% - ${isNative?100:52}px)`,border:"none",background:"#fff",opacity:userFrameOk===viewUser.id?1:0}}/>} {/* USERPAGE_V1 */}
              <div className="ov-body" style={{paddingTop:8,display:"none"}}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8,marginBottom:20}}>
                  <div style={{width:80,height:80,borderRadius:"50%",background:"var(--gray-100)",overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    {viewUser.avatar_url ? <img src={viewUser.avatar_url} style={{width:"100%",height:"100%",objectFit:"cover"}}/> : <Ic.User s={32}/>}
                  </div>
                  <div style={{fontSize:18,fontWeight:700,color:"var(--text)"}}>{viewUser.name||t('guestUser')}</div>
                  {viewUser.handle && <div style={{fontSize:13,color:"var(--text3)",marginTop:-4}}>@{viewUser.handle}</div>}
                  {viewUser.location && <div style={{fontSize:12,color:"var(--text2)"}}>{viewUser.location}</div>}
                  {viewUser.bio && <div style={{fontSize:13,color:"var(--text)",textAlign:"center",whiteSpace:"pre-wrap"}}>{viewUser.bio}</div>}
                </div>
                <div style={{fontSize:13,fontWeight:700,color:"var(--text)",marginBottom:8}}>{t('postsLabel')} ({viewUserPosts.length})</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:4}}>
                  {viewUserPosts.map(c=>{
                    const url = (c.photo_urls||[])[0];
                    return (
                      <div key={c.id} style={{aspectRatio:"1",borderRadius:8,overflow:"hidden",background:c.color||"var(--red-bg)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                        {url ? <img src={thumb(url)} onError={thumbErr(url)} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/> : <span style={{fontSize:28}}>{c.emoji}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
        {overlay==="detail" && <div className="sheet-bd" onClick={closeDetail} style={{position:"absolute",inset:0,zIndex:199,background:"rgba(0,0,0,.35)"}}/>}
        <div className={`overlay ${overlay==="detail"?"open sd-sheet":""}`} style={{overflowY:"auto"}}>
          {selSpot && overlay==="detail" && (()=>{
            // このスポットへのチェックイン一覧
            const spotPosts = spotCheckins.filter(p=>String(p.spot_id)===String(selSpot.id));
            // モックレビューも投稿カード形式に変換
            const mockPosts = (selSpot.reviews||[]).filter(r=>r.text).map((r,i)=>({
              id:`mock-${i}`, spot:selSpot.name, note:r.text,
              date:"2025/11/01 10:00", hasImg:false, emoji:"",
              color:"var(--red-bg)", user:r.user||"Anonymous"
            }));
            const allPosts = [...spotPosts, ...mockPosts];
            return <>
              {/* ── ヘッダー: 戻るボタン左上 ── */}
              <div onClick={closeDetail} onTouchStart={e=>{ e.currentTarget.dataset.y=String(e.touches[0].clientY); }} onTouchEnd={e=>{ const y0=Number(e.currentTarget.dataset.y||0); if(e.changedTouches[0].clientY-y0>50) closeDetail(); }} style={{display:"flex",justifyContent:"center",padding:"10px 16px 14px",position:"sticky",top:0,background:"var(--white)",zIndex:10,cursor:"pointer",borderRadius:"20px 20px 0 0"}}> {/* DETAILSHEET_V2 */}
                <div style={{width:34,height:4,borderRadius:2,background:"#D8D8D5"}}/>
              </div>
              <div className="ov-body" style={{paddingTop:16}}>
                {/* 投稿済み写真（メイン1枚＋ドット） */}
                {(()=>{
                  const photoEntries = spotPosts.flatMap(a=>(a.photos||[]).filter(Boolean).map(url=>({url, limited:a.limited, eventName:a.eventName||"", dateFrom:a.dateFrom, dateTo:a.dateTo, note:a.note, user:a.user})));
                  if(photoEntries.length===0) return (
                      <div style={{width:"100%",height:96,marginBottom:16,borderRadius:12,background:"#ECECEA",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:4,color:"#B0B0AD"}}> {/* EMPTYCLEAN_V1 */}
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8h2l1.5-2h7L17 8h2a1 1 0 011 1v9a1 1 0 01-1 1H5a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.2"/></svg>
                        <span style={{fontSize:11}}>写真はまだありません</span>
                      </div>
                    );
                  const photos = photoEntries.map(e=>e.url);
                  return (
                    <div style={{width:"100%",marginBottom:16}}>
                      <style>{".sd-strip::-webkit-scrollbar{display:none}"}</style> {/* SDSTRIP_V1 */}
                      <div key={photos[0]} className="sd-strip" ref={el=>{ if(el && !el.dataset.init){ el.dataset.init="1"; setDetailPhotoIdx(0); } }}
                        onScroll={e=>{ const el=e.currentTarget; const w=(el.children[0]?.offsetWidth||1)+8; const i=Math.max(0,Math.min(photos.length-1,Math.round(el.scrollLeft/w))); if(i!==(detailPhotoIdx||0)) setDetailPhotoIdx(i); }}
                        style={{display:"flex",gap:8,justifyContent:photos.length===1?"center":"flex-start" /* SDCENTER_V1 */,overflowX:"auto",scrollSnapType:"x mandatory",scrollPaddingLeft:16,margin:"0 -16px",padding:"0 16px",scrollbarWidth:"none",WebkitOverflowScrolling:"touch"}}>
                        {photoEntries.map((en,i)=>(
                          <div key={i} style={{position:"relative",flex:"0 0 62%",aspectRatio:"1 / 1",scrollSnapAlign:"start",borderRadius:8,overflow:"hidden",background:"var(--gray-100)"}}>
                            <img src={en.url} style={{width:"100%",height:"100%",objectFit:"cover",display:"block",cursor:"pointer"}}
                              onClick={()=>setPhotoViewer({posts:photoEntries.map((e,j)=>({id:`detail-${j}`,hasImg:true,photos:[e.url],color:"#000",note:e.note,user:e.user})),postIdx:i,imgIdx:0})}/>
                            {en.limited && (
                              <>
                                <div style={{position:"absolute",bottom:0,left:0,right:0,height:80,background:"linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 100%)",pointerEvents:"none"}}/>
                                <div style={{position:"absolute",left:12,bottom:12,display:"flex",flexDirection:"column",alignItems:"flex-start",gap:4,pointerEvents:"none"}}>
                                  {isEnded(en.dateTo) ? <span className="limited-badge" style={{background:"#9B9B97",color:"#fff"}}>終了</span> : <span className="limited-badge">LIMITED</span>}
                                  {en.eventName && <span style={{fontSize:12,color:"#fff",fontWeight:600}}>{en.eventName}</span>}
                                  {en.dateFrom && <span style={{fontSize:12,color:"#fff"}}>{en.dateFrom} → {en.dateTo||t('tbd')}</span>}
                                </div>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                      {photos.length>1 && (
                        <div style={{display:"flex",justifyContent:"center",gap:6,marginTop:8}}>
                          {photos.map((_,i)=>(
                            <button key={i} onClick={e=>{ setDetailPhotoIdx(i); const el=e.currentTarget.parentElement.parentElement.querySelector(".sd-strip"); if(el&&el.children[0]) el.scrollTo({left:i*(el.children[0].offsetWidth+8),behavior:"smooth"}); }}
                              style={{width:6,height:6,borderRadius:"50%",border:"none",cursor:"pointer",
                                background:(detailPhotoIdx||0)===i?"var(--red)":"var(--border)",padding:0}}/>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
                {/* タイトル＋ブックマーク */}
<div style={{display:"flex",alignItems:"center",width:"100%"}}>
  <div className="ov-name" style={{flex:1,margin:0,textAlign:"center"}}>{selSpot.name}</div>
</div>
<div className="ov-sub" style={{display:"flex",gap:8,marginTop:-4,justifyContent:"flex-start"}}>
  <span>{catLabel(selSpot.category)}</span>
  <span>{selSpot.area}</span>
</div>
                {(selSpot.location||selSpot.hours) && <div style={{display:"flex",padding:"12px",flexDirection:"column",alignItems:"flex-start",gap:8,alignSelf:"stretch",borderRadius:4,background:"#F6F6F6",marginTop:20}}>
                  {selSpot.location && <div className="mrow"><span style={{display:"inline-flex",width:16,flexShrink:0,marginTop:2,justifyContent:"center",color:"var(--text3)"}}><Ic.Pin/></span><span>{selSpot.location}</span></div>}
                  {selSpot.hours && <div className="mrow"><span style={{display:"inline-flex",width:16,flexShrink:0,marginTop:2,justifyContent:"center",color:"var(--text3)"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h14v12l-5 5H5z"/><path d="M14 21v-5h5"/><path d="M8 9h8M8 13h4"/></svg></span><span>{selSpot.hours}</span></div>}
                </div>}
                {/* 投稿一覧 */}
                <div className="spot-posts" style={{display:"flex",flexDirection:"column",alignItems:"stretch",gap:12,alignSelf:"stretch"}}>
                  <div style={{fontSize:13,fontWeight:700,color:"var(--text)",marginBottom:4,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <span>{t('commentsLabel')} ({allPosts.length})</span>
                  </div>
                  {allPosts.length===0
                    ? <div className="spot-empty">コメントはまだありません</div>
                    : <>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"4px 12px",width:"100%"}}>
                      {(showAllPosts ? allPosts : allPosts.slice(0,2)).map((post,pi)=>(
                        <div key={post.id} className="spot-post-card" style={{display:"flex",flexDirection:"column",alignItems:"flex-start",gap:8,background:"#F7F7F7",borderRadius:8,padding:12,boxShadow:"none"}}>
                          <div onClick={()=>openUserProfile(post.user_id)} style={{display:"flex",alignItems:"center",gap:8,width:"100%",cursor:post.user_id?"pointer":"default"}}>
                            <div className="spot-post-avatar">
                              {post.avatar_url ? <img src={post.avatar_url} style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/> : <Ic.User s={14}/>}
                            </div>
                            <div className="spot-post-meta">
                              <h4>{post.user||"You"}</h4>
                              <p>{post.date}</p>
                            </div>
                          </div>
                          {post.note && <>
                            <p className={`spot-post-text${(expandedPosts||[]).includes(post.id)?" expanded":""}`}>{post.note}</p>
                            {post.note.length>60 && !(expandedPosts||[]).includes(post.id) && (
                              <button onClick={e=>{e.stopPropagation();setExpandedPosts(p=>[...(p||[]),post.id]);}}
                                style={{background:"none",border:"none",color:"var(--text3)",fontSize:11,cursor:"pointer",padding:0,fontFamily:"inherit",marginBottom:6}}>続きを見る</button>
                            )}
                          </>}
                          {post.hasImg && (
                            <div className="spot-post-imgs">
                              {(post.photos&&post.photos.length>0 ? post.photos : [null]).map((url,ii)=>(
                                <div key={ii} className="spot-post-img"
                                  style={{background:post.color||"var(--red-bg)"}}
                                  onClick={()=>setPhotoViewer({posts:allPosts,postIdx:pi,imgIdx:ii})}>
                                  {url
                                    ? <img src={thumb(url)} onError={thumbErr(url)} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                                    : <span style={{fontSize:36}}>{post.emoji}</span>
                                  }
                                </div>
                              ))}
                            </div>
                          )}
                          {user && (
                            <div style={{position:"relative"}} onClick={e=>e.stopPropagation()}>
                              <button onClick={()=>setTimelineMenu(m=>m==="sd:"+post.id?null:"sd:"+post.id)}
                                style={{background:"none",border:"none",cursor:"pointer",color:"var(--text3)",fontSize:16,padding:"0 4px"}}>•••</button>
                              {timelineMenu==="sd:"+post.id && ( /* SHEETDUP_V1 */
                                <BottomSheet onClose={()=>setTimelineMenu(null)} cancel={t('cancel')}>
                                  {archives.some(a=>a.id===post.id) ? (
                                    <button onClick={()=>{
                                      setEditingCheckin({id:post.id,spot_id:selSpot?.id,note:post.note,photos:post.photos||[],dtEdit:true}); setEditDt(_dtv(post.date));
                                      setEditNote(post.note||"");
                                      setEditPhotos(post.photos||[]);
                                      setEditLimited(post.limited||false);
                                      setEditEventName(post.eventName||"");
                                      setEditDateFrom(post.dateFrom||"");
                                      setEditDateTo(post.dateTo||"");
                                      setEditHours(selSpot?.hours||"");
                                      setEditLocation(selSpot?.location||"");
                                      setTimelineMenu(null);
                                    }} style={{display:"block",width:"100%",padding:"16px",background:"none",border:"none",textAlign:"center",fontSize:15,cursor:"pointer",fontFamily:"inherit"}}>編集</button>
                                  ) : (
                                    <>
                                      <button onClick={async()=>{
                                        const {supabase} = await import("../../lib/supabase");
                                        await supabase.from("reports").insert({reporter_id:user.id,target_type:"checkin",target_id:String(post.id),reason:"user_report"});
                                        setTimelineMenu(null);
                                        showToast(t('reportSent'));
                                      }} style={{display:"block",width:"100%",padding:"16px",background:"none",border:"none",textAlign:"center",fontSize:15,cursor:"pointer",fontFamily:"inherit"}}>{t('reportPost')}</button>
                                      <button onClick={async()=>{
                                        if(!post.user_id) return;
                                        if(!confirm(t('confirmBlockUser'))) return;
                                        const {supabase} = await import("../../lib/supabase");
                                        await supabase.from("blocked_users").insert({blocker_id:user.id,blocked_id:post.user_id});
                                        setTimelineMenu(null);
                                        showToast(t('userBlocked'));
                                      }} style={{display:"block",width:"100%",padding:"16px",background:"none",border:"none",textAlign:"center",fontSize:15,color:"var(--red)",cursor:"pointer",fontFamily:"inherit"}}>{t('blockUser')}</button>
                                    </>
                                  )}
                                </BottomSheet>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                      </div>
                      {allPosts.length>2 && (
                        <button onClick={()=>setShowAllPosts(v=>!v)}
                          style={{background:"none",border:"none",color:"var(--text3)",fontSize:13,
                            cursor:"pointer",fontFamily:"inherit",textDecoration:"underline",padding:"4px 0 0"}}>
                          {showAllPosts ? t('close') : t('viewMore',{count:allPosts.length-2})}
                        </button>
                      )}
                    </>
                  }
                </div>

                {(selSpot.creator_name||selSpot.spot_created_at) && (
                  <div style={{display:"flex",alignItems:"center",gap:10,padding:"12px 0",borderTop:"1px solid var(--gray-50)",marginTop:40,width:"100%"}}>
                    <div style={{width:32,height:32,borderRadius:"50%",background:"var(--gray-100)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,overflow:"hidden"}}>
                      {creatorAvatar ? <img src={creatorAvatar} style={{width:"100%",height:"100%",objectFit:"cover"}}/> : <Ic.User s={16}/>}
                    </div>
                    <div style={{fontSize:13,color:"var(--text2)"}}>
                      <span style={{fontWeight:600,color:"var(--text)"}}>{selSpot.creator_name}</span>
                      {selSpot.spot_created_at && <span style={{color:"var(--text3)",marginLeft:6}}>{(selSpot.spot_updated_at||selSpot.spot_created_at).slice(0,10).replace(/-/g,"/")+"に更新"}</span>}
                    </div>
                  </div>
                )}
                <div style={{display:"flex",gap:8,alignItems:"center",marginTop:8,width:"100%"}}>
                  <button className="submit-btn" style={{flex:1,margin:0}} onClick={()=>setOverlay("form")}>{t('checkinHere')}</button>
                  <button className="bookmark-btn" onClick={()=>toggleSave(selSpot)}
                    style={{flexShrink:0,width:44,height:44,borderRadius:12,border:"1px solid var(--border)",background:"#fff",display:"flex",alignItems:"center",justifyContent:"center"}}>
                    <span className={bmPop===String(selSpot.id)?"bm-pop":""} style={{display:"flex"}}><BookmarkSVG active={isSaved(selSpot)} size={20}/></span>
                  </button>
                </div>
                <button onClick={()=>{setShowSpotEdit(true);setCiHours(selSpot.hours||"");setCiLocation(selSpot.location||"");setOverlay("form");}}
                  style={{background:"none",border:"none",color:"var(--text3)",fontSize:13,cursor:"pointer",fontFamily:"inherit",display:"block",margin:"8px auto 0",textDecoration:"underline"}}>
                  {t('editSpotInfo')}
                </button>

                {/* ── マップ（写真一覧の下） ── */}
                <div style={{marginTop:24,borderRadius:8,overflow:"hidden",height:180,position:"relative"}}>
                  <MapBg h={180}/>
                  <div className="map-pin" style={{position:"absolute",left:"50%",top:"40%",transform:"translate(-50%,-100%)"}}>
<PinSVG color={isCheckedIn(selSpot)?"#2E7D32":isSaved(selSpot)?"#185FA5":(spotCount(selSpot.id,selSpot.name)===0?"#B5B5B2":"var(--red)")}/>
                  </div>
                  <div style={{position:"absolute",bottom:8,right:8,background:"var(--white)",borderRadius:6,padding:"4px 8px",fontSize:11,color:"var(--text2)",boxShadow:"var(--sh-sm)"}}>
                    {selSpot.area}
                  </div>
                </div>
              </div>
          </>
          })()}
        </div>

        {/* ════ ARCHIVE DETAIL ════ */}
        <div className={`arc-overlay ${selArc?"open":""}`} onTouchStart={arcTs} onTouchEnd={arcTe} onClick={e=>{ /* ARCCLOSE_V1 */ if(!selArc) return; if(e.target===e.currentTarget || (e.target.closest && e.target.closest(".arc-hd") && !e.target.closest("button"))){ arcDir.current="n"; setSelArc(null); setArcOther(null); } }}>
          {selArc && <>
            <div className={`arc-hd ${isNative?"native":""}`}>
              <button className="arc-back" onClick={()=>{ arcDir.current="n"; setSelArc(null); setArcOther(null); }}><Ic.Back/></button>
              <h2>{arcOther ? (viewUser?.name||"") : (selArcFolderName==="All" ? "" : (selArcFolderName || t('checkinRecordsTitle')))}</h2>
              {(()=>{ const base=arcOther ? arcOther.list : ((selGroup && selGroup.id!=="all" && selGroup.items && selGroup.items.length>0) ? selGroup.items : archives); const seq=base.filter(a=>a.photos&&a.photos.length>0); const i=seq.findIndex(a=>a.id===selArc.id); return i>=0 ? <span style={{fontSize:13,color:"#616168",fontWeight:600}}>{i+1} / {seq.length}</span> : null; })()}
            </div>
            <div key={selArc.id} className={"arc-card arc-in-"+arcDir.current} style={{background:"#fff",borderRadius:20,margin:"auto 12px",padding:"12px 0 4px",overflowX:"hidden",overflowY:"auto" /* ARCHEIGHT_V1 */,maxHeight:`calc(100dvh - ${isNative?120:72}px - 130px)`,position:"relative",flex:"none"}}>
            {selArc.photos && selArc.photos.length > 0 ? (
              <div data-noswipe={selArc.photos.length>1?"1":undefined} style={{marginTop:36,display:"flex",gap:6,overflowX:"auto",padding:"0 16px",justifyContent:selArc.photos.length===1?"center":"flex-start"}}>
                {selArc.photos.map((url,i)=>(
                  <img key={i} src={url} onClick={()=>setPhotoViewer({posts:[selArc],postIdx:0,imgIdx:i})} /* ARCZOOM_V1 */ style={{maxWidth:"calc(85vw - 32px)",flexShrink:0,height:"min(300px,36dvh)",objectFit:"cover",display:"block",borderRadius:12,overflow:"hidden",cursor:"pointer"}}/>
                ))}
              </div>
            ) : (
              <div className="arc-img">{selArc.emoji}</div>
            )}
            <div className="arc-body">
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between"}}>
                <div className="arc-spot" style={{flex:1}}>{selArc.spot||t('placeUnset')}{!selArc.spot && !arcOther && <button onClick={(e)=>{ e.stopPropagation(); openPlacePicker({later:selArc.id}); }} style={{marginLeft:8,padding:"3px 10px",borderRadius:999,border:"1px solid #D8D8D5",background:"#fff",color:"#616168",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",verticalAlign:"middle"}}>{t('placeSet')}</button>}</div>
                <button onClick={()=>setArcMenuOpen(true)} style={{position:"absolute",top:14,right:12,zIndex:2,background:"none",border:"none",cursor:"pointer",color:"var(--text3)",padding:"6px 8px"}}>
                  <svg width="20" height="4" viewBox="0 0 20 4" fill="none"><circle cx="2" cy="2" r="2" fill="currentColor"/><circle cx="10" cy="2" r="2" fill="currentColor"/><circle cx="18" cy="2" r="2" fill="currentColor"/></svg>
                </button>
              </div>
              <div className="arc-sub">{selArc.sub}</div>
              <div className="arc-date">{selArc.date}</div>
              {selArc.limited && (
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-start",gap:4,marginTop:6}}> {/* LIMITEDSTACK_V1 */}
                  {isEnded(selArc.dateTo) ? <span className="limited-badge" style={{background:"#9B9B97",color:"#fff"}}>終了</span> : <span className="limited-badge">LIMITED</span>}
                  {selArc.eventName && <span style={{fontSize:12,color:"var(--text)",fontWeight:600}}>{selArc.eventName}</span>}
                  {selArc.dateFrom && <span style={{fontSize:12,color:"var(--text3)",whiteSpace:"nowrap"}}>{selArc.dateFrom} → {selArc.dateTo||t('tbd')}</span>}
                </div>
              )}
              <p className="arc-note">{selArc.note}</p>
              <div className="tag-row">
                {selArc.tags.map(t=><span key={t} className="tag">#{t}</span>)}
              </div>
            </div>
            </div>
          </>}
        </div>


        {/* ════ NEARBY SEARCH OVERLAY ════ */}
        <div className={`nearby-overlay ${nearbyOpen?"open":""}`} onClick={()=>{setNearbyOpen(false);setNearbySearch("");}}>
          <div className="nearby-sheet" onClick={e=>e.stopPropagation()}>
          <div className="nearby-search-top" style={{paddingTop:10}}>
            <div style={{width:36,height:4,borderRadius:2,background:"var(--gray-200)",margin:"0 auto 10px"}}/>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div className="nearby-search-input" style={{flex:1}}>
              <Ic.Search/>
              <input
                placeholder={t('searchPlaceholderStation')}
                value={nearbySearch}
                onChange={async e=>{
                  const q = e.target.value;
                  setNearbySearch(q);
                  if(q.trim().length < 2){ setNearbyGeoResults([]); return; }
                  setNearbyGeoLoading(true);
                  try {
                    const locParam = userLocation ? "&lat=" + userLocation.lat + "&lng=" + userLocation.lng : "";
                    const res = await fetch("/api/places?q=" + encodeURIComponent(q) + locParam);
                    const data = await res.json();
                    setNearbyGeoResults(data.predictions || []);
                  } catch(e){ setNearbyGeoResults([]); }
                  finally { setNearbyGeoLoading(false); }
                }}
                autoFocus
              />
            </div>
            <button onClick={()=>{setNearbyOpen(false);setNearbySearch("");}} style={{background:"none",border:"none",color:"var(--accent, #2D7FF9)",fontSize:14,cursor:"pointer",fontFamily:"inherit",padding:0,flexShrink:0}}>{t('cancel')}</button>
            </div>
          </div>
          <div className="nearby-list">
            {nearbySearch.trim().length >= 2 ? (
              <>
                {nearbyGeoLoading && <div style={{padding:"24px 16px",textAlign:"center",color:"var(--text3)",fontSize:13}}>{t('searching')}</div>}
                {!nearbyGeoLoading && nearbyGeoResults.map(f=>(
                  <div key={f.place_id} className="nearby-item" onClick={async ()=>{
                    const res = await fetch(`/api/places/details?place_id=${f.place_id}`);
                    const data = await res.json();
                    const result = data.result;
                    if(!result) return;
                    const spot = {
                      id: f.place_id,
                      name: (f.structured_formatting?.main_text || result.name), /* SEARCHNAME_V1 */
                      address: result.formatted_address || "",
                      lat: result.geometry.location.lat,
                      lng: result.geometry.location.lng,
                      category: result.types?.[0] || "place",
                      area: result.address_components?.find(c=>c.types?.includes("locality"))?.long_name || "",
                      checkins: 0, hours: "", location: result.formatted_address || "", reviews: [], comment: "",
                    };
                    const { supabase } = await import("../../lib/supabase");
                    const { data: _ex } = await supabase.from("spots").select("*").eq("id", spot.id).maybeSingle(); /* SPOTINFO_V1 */ if(_ex){ Object.assign(spot, _ex); } else { await supabase.from("spots").upsert(spot, { onConflict: "id" }); }
                    setNearbyOpen(false);
                    setNearbySearch("");
                    setNearbyGeoResults([]);
                    if(window.__mapboxFlyTo) window.__mapboxFlyTo(spot.lng, spot.lat);
                    setSelSpot(spot);
                    setTab("map");
                  }}>
                    <div className="nearby-info">
                      <h4>{f.structured_formatting?.main_text || f.description}</h4>
                      <p style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{f.structured_formatting?.secondary_text || f.description}</p>
                    </div>
                    {spotCount(f.place_id,f.structured_formatting?.main_text)>0 && <div className="nearby-dist" style={{fontSize:12,color:"var(--text2)",whiteSpace:"nowrap"}}>スタンプ {spotCount(f.place_id,f.structured_formatting?.main_text)}</div>}
                  </div>
                ))}
                {!nearbyGeoLoading && nearbyGeoResults.length === 0 && (
                  <div style={{padding:"32px 16px",textAlign:"center",color:"var(--text3)",fontSize:13}}>{t('notFound')}</div>
                )}
              </>
            ) : (
              locLoading ? (
                <div style={{padding:"40px 16px",textAlign:"center",color:"var(--text3)",fontSize:13}}>{t('gettingLocation')}</div>
              ) : nearbyPlaces.length>0 ? (
                <>
                  <div className="nearby-section-label" style={{textTransform:"none",letterSpacing:0}}>近くの場所</div>
                  {nearbyPlaces.map(pl=>{
                    const reg = dbSpots.find(x=>String(x.id)===String(pl.place_id));
                    const cnt = spotCount(pl.place_id, pl.name);
                    const d = userLocation && pl.lat!=null ? calcDist(userLocation.lat,userLocation.lng,pl.lat,pl.lng) : null;
                    return (
                      <div key={pl.place_id} className="nearby-item" onClick={()=>{
                        if(reg){ setNearbyOpen(false); setNearbySearch(""); if(window.__mapboxFlyTo) window.__mapboxFlyTo(reg.lng, reg.lat); setSelSpot(reg); setTab("map"); }
                        else pickNearbyPlace(pl);
                      }}>
                        <div className="nearby-icon" style={{color:"var(--text3)"}}><Ic.Pin/></div>
                        <div className="nearby-info"><h4>{pl.name}</h4><p style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{pl.address}</p></div>
                        <div className="nearby-dist">{d!=null && fmtDist(d)}{cnt>0 && <span>スタンプ {cnt}</span>}</div>
                      </div>
                    );
                  })}
                </>
              ) : (()=>{
                const filtered = dbSpots
                  .map(s=>({...s, dist: userLocation ? calcDist(userLocation.lat,userLocation.lng,s.lat,s.lng) : null}))
                  .sort((a,b)=> a.dist!=null&&b.dist!=null ? a.dist-b.dist : 0);
                const nearby  = filtered.filter(s=>s.dist!=null && s.dist<=1.0);
                const farther = filtered.filter(s=>s.dist==null || s.dist>1.0);
                return <>
                  {nearby.length>0 && <>
                    {nearby.map(s=>(
                      <div key={s.id} className="nearby-item" onClick={()=>{
                        setNearbyOpen(false); setNearbySearch("");
                        if(window.__mapboxFlyTo) window.__mapboxFlyTo(s.lng, s.lat);
                        setSelSpot(s); setTab("map");
                      }}>
                        {(()=>{const ph=archives.find(a=>a.spot===s.name&&a.photos?.length>0)?.photos?.[0]||window.__publicPhotos?.[s.name]||s.cover_url; return <div className="nearby-icon">{ph?<img src={thumb(ph)} onError={thumbErr(ph)} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span style={{fontSize:22}}>🗺️</span>}</div>})()}
                        <div className="nearby-info"><h4>{s.name}</h4><p>{catLabel(s.category)}　{s.area}</p></div>
                        <div className="nearby-dist">{s.dist!=null && fmtDist(s.dist)}</div>
                      </div>
                    ))}
                  </>}
                  {farther.length>0 && <>
                    {farther.map(s=>(
                      <div key={s.id} className="nearby-item" onClick={()=>{
                        setNearbyOpen(false); setNearbySearch("");
                        if(window.__mapboxFlyTo) window.__mapboxFlyTo(s.lng, s.lat);
                        setSelSpot(s); setTab("map");
                      }}>
                        {(()=>{const ph=archives.find(a=>a.spot===s.name&&a.photos?.length>0)?.photos?.[0]||window.__publicPhotos?.[s.name]||s.cover_url; return <div className="nearby-icon">{ph?<img src={thumb(ph)} onError={thumbErr(ph)} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span style={{fontSize:22}}>🗺️</span>}</div>})()}
                        <div className="nearby-info"><h4>{s.name}</h4><p>{catLabel(s.category)}　{s.area}</p></div>
                        <div className="nearby-dist">{s.dist!=null && fmtDist(s.dist)}</div>
                      </div>
                    ))}
                  </>}
                </>;
              })()
            )}
          </div>
          </div>
        </div>


        {/* ════ NEW CHECKIN OVERLAY ════ */}
        {qcOpen && !newCiOpen && (
          <div style={{position:"fixed",inset:0,zIndex:1200}}> {/* QUICK_V1 QUICKFIX_V1 */}
            <div className="qc-back" onClick={closeQuick} style={{position:"absolute",inset:0,background:"rgba(0,0,0,.25)"}}/>
            <div className="qc-sheet" style={{position:"absolute",left:0,right:0,bottom:0,maxHeight:(qcFull||qcSearching)?"92%":"66%",height:qcSearching?"92%":"auto",display:"flex",flexDirection:"column",background:"#fff",borderRadius:"22px 22px 0 0",boxShadow:"0 -6px 24px rgba(0,0,0,.18)",transform:`translateY(${Math.max(0,qcDy)}px)`,transition:qcDragging?"none":"transform .25s ease, max-height .25s ease"}}>
              <div onPointerDown={qcDown} onPointerMove={qcMove} onPointerUp={qcUp} onPointerCancel={qcUp} style={{padding:"10px 0 12px",touchAction:"none",cursor:"grab",flexShrink:0}}>
                <div style={{width:40,height:5,borderRadius:3,background:"#D8D8D5",margin:"0 auto"}}/>
              </div>
              {qcSearching && (
                <div style={{position:"absolute",left:0,right:0,top:27,bottom:0,background:"#fff",zIndex:5,display:"flex",flexDirection:"column"}}>
                  <div style={{padding:"0 16px 8px",flexShrink:0,display:"flex",alignItems:"center",gap:10}}>
                    <div className="nearby-search-input" style={{flex:1}}>
                      <Ic.Search/>
                      <input placeholder={t('searchPlaceholderStation')} value={qcQ} onChange={e=>qcSearchRun(e.target.value)} ref={el=>{ if(el && !el.__qf){ el.__qf=1; setTimeout(()=>{ try{ el.focus({preventScroll:true}); }catch(e){} },420); } }}/>{/* QCSEARCH_V2 */}
                    </div>
                    <button onClick={()=>setQcSearching(false)} style={{background:"none",border:"none",color:"var(--accent, #2D7FF9)",fontSize:14,cursor:"pointer",fontFamily:"inherit",padding:0,flexShrink:0}}>{t('cancel')}</button>
                  </div>
                  <div style={{flex:1,minHeight:0,overflowY:"auto",WebkitOverflowScrolling:"touch",overscrollBehavior:"contain",padding:"0 16px calc(env(safe-area-inset-bottom) + 24px)"}}>
                    {qcQ.trim().length>=2 ? (
                      <>
                        {qcLoad && <div style={{padding:"24px 16px",textAlign:"center",color:"var(--text3)",fontSize:13}}>{t('searching')}</div>}
                        {!qcLoad && qcRes.map(f=>(
                          <div key={f.place_id} className="nearby-item" onClick={()=>qcPickPlace(f)}>
                            <div className="nearby-info">
                              <h4>{f.structured_formatting?.main_text || f.description}</h4>
                              <p style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{f.structured_formatting?.secondary_text || f.description}</p>
                            </div>
                            {spotCount(f.place_id,f.structured_formatting?.main_text)>0 && <div className="nearby-dist" style={{fontSize:12,color:"var(--text2)",whiteSpace:"nowrap"}}>スタンプ {spotCount(f.place_id,f.structured_formatting?.main_text)}</div>}
                          </div>
                        ))}
                        {!qcLoad && qcRes.length===0 && <div style={{padding:"32px 16px",textAlign:"center",color:"var(--text3)",fontSize:13}}>{t('notFound')}</div>}
                      </>
                    ) : (
                      nearbyPlaces.length>0 ? (
                        <>
                          <div className="nearby-section-label" style={{textTransform:"none",letterSpacing:0}}>近くの場所</div>
                          {nearbyPlaces.map(pl=>{
                            const d = userLocation && pl.lat!=null ? calcDist(userLocation.lat,userLocation.lng,pl.lat,pl.lng) : null;
                            const cnt = spotCount(pl.place_id, pl.name);
                            return (
                              <div key={pl.place_id} className="nearby-item" onClick={()=>qcPickPlace(pl)}>
                                <div className="nearby-icon" style={{color:"var(--text3)"}}><Ic.Pin/></div>
                                <div className="nearby-info"><h4>{pl.name}</h4><p style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{pl.address}</p></div>
                                <div className="nearby-dist">{d!=null && fmtDist(d)}{cnt>0 && <span>スタンプ {cnt}</span>}</div>
                              </div>
                            );
                          })}
                        </>
                      ) : (<div style={{padding:"32px 16px",textAlign:"center",color:"var(--text3)",fontSize:13}}>{userLocation ? t('searching') : t('gettingLocation')}</div>)
                    )}
                  </div>
                </div>
              )}
              <div style={{flex:1,minHeight:0,overflowY:"auto",WebkitOverflowScrolling:"touch",overscrollBehavior:"contain",padding:"0 16px calc(env(safe-area-inset-bottom) + 24px)"}}>
                {/* 場所 */}
                {qcSpot ? (
                  <>
                  <div onClick={openQcSearch} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 16px",border:"1px solid #616168",borderRadius:14,cursor:"pointer"}}>
                    <span style={{fontSize:15,fontWeight:700,color:"#1A1A18",minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{qcSpot.name}</span>
                    <span style={{fontSize:13,color:"#616168",flexShrink:0,marginLeft:8}}>{t('qcChange')}</span>
                  </div>
                  {qcAuto && <div style={{fontSize:11,color:"#9B9B97",margin:"6px 4px 0"}}>{t('qcAuto')}</div>}
                  </>
                ) : (
                  <>
                  <div onClick={openQcSearch} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 16px",border:"1px solid #EBEBEB",borderRadius:14,cursor:"pointer"}}>
                    <span style={{fontSize:15,color:"#9B9B97"}}>{t('qcPlacePh')}</span><span style={{color:"#9B9B97"}}>›</span>
                  </div>
                  {(()=>{
                    if(!userLocation) return null;
                    const near=[...dbSpots].filter(x=>x.lat&&x.lng).map(x=>({...x,dist:calcDist(userLocation.lat,userLocation.lng,x.lat,x.lng)})).filter(x=>x.dist<=2).sort((a,b)=>a.dist-b.dist).slice(0,4);
                    if(near.length===0) return null;
                    return (
                      <div style={{display:"flex",gap:8,overflowX:"auto",margin:"10px 0 0",scrollbarWidth:"none"}}>
                        {near.map(x=>(<button key={x.id} onClick={()=>{ setQcSpot(x); setQcAuto(false); }} style={{flexShrink:0,padding:"8px 14px",borderRadius:999,border:"none",background:"#EBEBEB",color:"#1A1A18",fontSize:13,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>{x.name}</button>))}
                      </div>
                    );
                  })()}
                  </>
                )}
                {/* メモ・写真 */}
                <div style={{border:"1px solid #EBEBEB",borderRadius:14,padding:"12px 14px",marginTop:12}}>
                  <textarea placeholder={t('latestInfoPlaceholder')} value={ciText} onChange={e=>setCiText(e.target.value)} style={{width:"100%",minHeight:54,border:"none",outline:"none",resize:"none",fontSize:15,fontFamily:"inherit",boxSizing:"border-box"}}/>
                  {ciPhotos.length>0 && (
                    <div style={{display:"flex",gap:8,flexWrap:"wrap",margin:"6px 0"}}>
                      {ciPhotos.map((p,i)=>(
                        <div key={i} style={{position:"relative"}}>
                          <img src={p.url} style={{width:72,height:72,borderRadius:8,objectFit:"cover",display:"block"}}/>
                          <button className="prev-rm" onClick={()=>setCiPhotos(ps=>ps.filter((_,pi)=>pi!==i))}>×</button>
                        <button aria-label="切り取り" onClick={()=>setCropIdx(i)} style={{position:"absolute",right:4,bottom:4,width:24,height:24,borderRadius:"50%",border:"none",background:"rgba(0,0,0,0.55)",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",padding:0,cursor:"pointer"}}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2v14a2 2 0 002 2h14M2 6h14a2 2 0 012 2v14"/></svg></button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="media-row">
                    <label className="mbtn" style={{cursor:"pointer"}}>
                      <Ic.Photo/>
                      <input type="file" accept="image/*" multiple style={{display:"none"}} onChange={async e=>{ const files=Array.from(e.target.files); e.target.value=""; for(const f of files){ const r=await resizeImage(f); setCiPhotos(ps=>[...ps,r]); } }}/>
                    </label>
                    <label className="mbtn" style={{cursor:"pointer"}}>
                      <Ic.Camera/>
                      <input type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={async e=>{ const f=e.target.files[0]; if(!f) return; e.target.value=""; const r=await resizeImage(f); setCiPhotos(ps=>[...ps,r]); }}/>
                    </label>
                    <label className="mbtn" aria-label={t('scanBtn')} title={t('scanBtn')} style={{cursor:"pointer"}}> {/* SCANICON_V1 */}
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><circle cx="12" cy="12" r="3.5"/></svg>
                      <input ref={scanInputRef2} type="file" accept="image/*" style={{display:"none"}} onChange={e=>{ const f=e.target.files[0]; e.target.value=""; if(f) setScanSrc(URL.createObjectURL(f)); }}/>
                    </label>
                  </div>
                </div>
                {/* 設置場所(場所が決まったら) */}
                <div style={{marginTop:12,background:"#F7F7F5",borderRadius:12,padding:"12px 14px"}}>
                  {qcSpot ? (<>
                    <div style={{fontSize:12,color:"#616168",marginBottom:8}}>{t('qcLoc')}</div>
                    {(()=>{ /* QCINFO_V1 */
                      const _chip=(on)=>({padding:"8px 14px",borderRadius:999,border:"none",background:on?"#616168":"#EBEBEB",color:on?"#fff":"#1A1A18",fontSize:13,fontWeight:on?700:400,cursor:"pointer",fontFamily:"inherit"});
                      const _add={padding:"8px 14px",borderRadius:999,border:"1px dashed #C8C8C4",background:"transparent",color:"#9B9B97",fontSize:13,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"};
                      const _inp={marginTop:10,width:"100%",boxSizing:"border-box",background:"#fff"};
                      const _lo=["改札内","改札外","施設内","入り口横","駅員に依頼"], _ho=["終日","9:00-17:00","10:00-18:00"];
                      const _locVis=locInput||(!!ciLocation&&!_lo.includes(ciLocation));
                      const _hoVis=hoursInput||(!!ciHours&&!_ho.includes(ciHours));
  const _sc2=(typeof window!=="undefined"&&window.__spotsCache?.[qcSpot?.name])||{};
  const _hv=qcSpot?.hours||_sc2.hours||"";
  const _lr=qcSpot?.location||_sc2.location||"";
  const _lv=(_lr&&_lr!==qcSpot?.address&&_lr!==qcSpot?.formatted_address)?_lr:"";
  const _key=String(qcSpot?.id||qcSpot?.name||"");
  if((_hv||_lv)&&qcInfoEditFor!==_key){
    return (<>
      {_lv && <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:6,fontSize:14,color:"#1A1A18"}}><span style={{display:"inline-flex",width:16,flexShrink:0,marginTop:2,justifyContent:"center",color:"#9B9B97"}}><Ic.Pin/></span><span>{_lv}</span></div>}
      {_hv && <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:6,fontSize:14,color:"#1A1A18"}}><span style={{display:"inline-flex",width:16,flexShrink:0,marginTop:2,justifyContent:"center",color:"#9B9B97"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h14v12l-5 5H5z"/><path d="M14 21v-5h5"/><path d="M8 9h8M8 13h4"/></svg></span><span>{_hv}</span></div>}
      <button onClick={()=>{setCiHours(_hv);setCiLocation(_lv);setQcInfoEditFor(_key);}} style={{marginTop:4,padding:0,background:"none",border:"none",color:"#9B9B97",fontSize:12,textDecoration:"underline",cursor:"pointer",fontFamily:"inherit"}}>情報を修正する</button>
    </>);
  }
                      return (<>
                        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                          {_lo.map(o=>(<button key={o} onClick={()=>setCiLocation(ciLocation===o?"":o)} style={_chip(ciLocation===o)}>{o}</button>))}
                          {!_locVis && <button onClick={()=>setLocInput(true)} style={_add}>＋ 入力</button>}
                        </div>
                        {_locVis && <input className="modal-input" placeholder={t('stampLocationPlaceholder')} value={ciLocation} onChange={e=>setCiLocation(e.target.value)} style={_inp}/>}
                        <div style={{fontSize:12,color:"#616168",margin:"16px 0 8px"}}>{t('hoursLabel')}</div>
                        <input className="modal-input" placeholder={t('hoursPlaceholder')} value={ciHours} onChange={e=>setCiHours(e.target.value)} style={_inp}/>
                      </>);
                    })()}
                  </>) : (<div style={{fontSize:12,color:"#9B9B97"}}>場所を選ぶと、設置場所なども登録できます</div>)}
                </div>
                <button className="submit-btn" onClick={submitQuick} disabled={submitting} style={{marginTop:16,width:"100%",opacity:submitting?0.5:1}}>{submitting?t('submitting'):t('checkinBtn')}</button>
              </div>
            </div>
            {scanSrc && createPortal(
              <ScanModal src={scanSrc}
                L={{title:t('scanTitle'),hint:t('scanHint'),next:t('scanNext'),result:t('scanResult'),note:t('scanNote'),use:t('scanUse'),retake:t('scanRetake'),cancel:t('scanCancel'),bgT:t('scanBgT'),bgW:t('scanBgW'),bgC:t('scanBgC'),bgG:t('scanBgG'),bgB:t('scanBgB'),bgX:t('scanBgX'),tAngle:t('scanTabAngle'),tPersp:t('scanTabPersp'),tErase:t('scanTabErase'),tBg:t('scanTabBg'),vert:t('scanVert'),horz:t('scanHorz'),toolErase:t('scanToolErase'),toolRestore:t('scanToolRestore'),undo:t('scanUndo'),reset:t('scanReset'),brush:t('scanBrush'),hintGeo:t('scanHintGeo'),tShadow:t('scanTabShadow'),hintShadow:t('scanHintShadow'),hintAuto:t('scanHintAuto')}}
                onCancel={()=>{ URL.revokeObjectURL(scanSrc); setScanSrc(null); }}
                onRetake={()=>{ URL.revokeObjectURL(scanSrc); setScanSrc(null); scanInputRef2.current?.click(); }}
                onDone={(p)=>{ setCiPhotos(ps=>[...ps,p]); URL.revokeObjectURL(scanSrc); setScanSrc(null); }}/>,
              document.body)}
          </div>
        )}
        {placeConfirm && createPortal(
          <div onClick={()=>setPlaceConfirm(null)} style={{position:"fixed",inset:0,zIndex:10080,background:"rgba(0,0,0,0.45)",display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
            <div onClick={e=>e.stopPropagation()} style={{background:"#FCFCFC",borderRadius:20,width:"100%",maxWidth:320,padding:"22px 20px 18px",fontFamily:"inherit"}}>
              <p style={{margin:"0 0 4px",fontSize:17,fontWeight:700,color:"#1A1A18",textAlign:"center"}}>場所を変更しますか？</p>
              <p style={{margin:"0 0 16px",fontSize:12,color:"#616168",textAlign:"center",lineHeight:1.5}}>この投稿の場所が書き換わります</p>
              <div style={{border:"1px dashed #B8B8BE",borderRadius:8,padding:"12px 14px",marginBottom:18}}>
                <p style={{margin:0,fontSize:11,color:"#616168"}}>いまの場所</p>
                <p style={{margin:"2px 0 10px",fontSize:14,color:"#1A1A18"}}>{placeConfirm.from||"（未設定）"}</p>
                <p style={{margin:0,fontSize:11,color:"#616168"}}>変更後</p>
                <p style={{margin:"2px 0 0",fontSize:14,fontWeight:700,color:"#1A1A18"}}>{placeConfirm.spot.name}</p>
              </div>
              <button onClick={()=>{ const c=placeConfirm; setPlaceConfirm(null); assignPlace(c.id, c.spot); }} style={{width:"100%",height:46,border:"none",borderRadius:8,background:"#E8452A",color:"#fff",fontSize:15,fontWeight:700,marginBottom:8,fontFamily:"inherit"}}>変更する</button>
              <button onClick={()=>setPlaceConfirm(null)} style={{width:"100%",height:46,border:"none",borderRadius:8,background:"#616168",color:"#fff",fontSize:15,fontWeight:700,fontFamily:"inherit"}}>やめる</button>
            </div>
          </div>, document.body)}
        {newCiOpen && pickFor==="spotadd" && <div className="sheet-bd" onClick={()=>closeAnimated(".new-ci-overlay.open",()=>{setNewCiOpen(false);setSpotSearch("");setPickFor(null);})} style={{position:"absolute",inset:0,zIndex:1199,background:"rgba(0,0,0,.35)"}}/>}
        <div className={`new-ci-overlay ${newCiOpen?"open":""} ${pickFor&&pickFor.later?"pick-top":""} ${pickFor==="spotadd"?"pick-sheet":""}`}>
          <div className={`new-ci-hd ${isNative?"native":""}`}>
            <button className="arc-back" onClick={()=>closeAnimated(".new-ci-overlay.open",()=>{setNewCiOpen(false);setSpotSearch("");setPickFor(null);})}><Ic.Back/></button>
            <h2>{t('selectSpotTitle')}</h2>
          </div>
          <div className="spot-search-box">
            <Ic.Search/>
            <input
              placeholder={t('searchPlaceholderTower')}
              value={spotSearch}
              onChange={e=>searchGeo(e.target.value)}
              autoFocus
            />
          </div>
          <div className="spot-list">
            {geoLoading && (
              <div style={{padding:"24px 16px",textAlign:"center",color:"var(--text3)",fontSize:13}}>{t('searching')}</div>
            )}
            {!geoLoading && geoResults.map(f=>(
              <div key={f.place_id} className="spot-list-item" onClick={async ()=>{
                const detailRes = await fetch(`/api/places/details?place_id=${f.place_id}`);
                const detailData = await detailRes.json();
                const result = detailData.result;
                if(!result) return;
                const spot = {
                  id: f.place_id,
                  name: (f.structured_formatting?.main_text || result.name), /* SEARCHNAME_V1 */
                  address: result.formatted_address || "",
                  lat: result.geometry.location.lat,
                  lng: result.geometry.location.lng,
                  category: result.types?.[0] || "place",
                  area: result.address_components?.find(c=>c.types?.includes("locality"))?.long_name || "",
                  creator_name: profile.name || user?.email || "",
                  created_by: user?.id || "",
                };
                spot.checkins = spot.checkins ?? 0;
                spot.hours = spot.hours ?? "";
                spot.location = spot.location ?? spot.address ?? "";
                spot.reviews = spot.reviews ?? [];
                spot.comment = spot.comment ?? "";
                const { supabase } = await import("../../lib/supabase");
                const { data: _ex } = await supabase.from("spots").select("*").eq("id", spot.id).maybeSingle(); /* SPOTINFO_V1 */ if(_ex){ Object.assign(spot, _ex); } else { await supabase.from("spots").upsert(spot, { onConflict: "id" }); }
                setNewCiOpen(false);
                setSpotSearch("");
                setGeoResults([]);
                handlePickSpot(spot);
              }}>
                <div className="spot-list-info">
                  <h4>{f.structured_formatting?.main_text || f.description}</h4>
                  <p style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{f.structured_formatting?.secondary_text || f.description}</p>
                </div>
                {spotCount(f.place_id,f.structured_formatting?.main_text)>0 && <div className="nearby-dist" style={{fontSize:12,color:"var(--text2)",whiteSpace:"nowrap"}}>スタンプ {spotCount(f.place_id,f.structured_formatting?.main_text)}</div>}
              </div>
            ))}
            {!geoLoading && spotSearch.length >= 2 && geoResults.length === 0 && (
              <div style={{padding:"32px 16px",textAlign:"center",color:"var(--text3)",fontSize:13}}>
                {t('notFound')}
              </div>
            )}
            {spotSearch.trim() === "" && (
              userLocation && dbSpots.length > 0 ? (
                <>
                  {[...dbSpots]
                    .map(s=>({...s, dist: calcDist(userLocation.lat,userLocation.lng,s.lat,s.lng)}))
                    .sort((a,b)=>a.dist-b.dist)
                    .slice(0,10)
                    .map(s=>(
                      <div key={s.id} className="spot-list-item" onClick={()=>{
                        setNewCiOpen(false);
                        setSpotSearch("");
                        setGeoResults([]);
                        handlePickSpot(s);
                      }}>
                        <div className="spot-list-info">
                          <h4>{s.name}</h4>
                          <p style={{whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{catLabel(s.category)}　{s.area}</p>
                        </div>
                      </div>
                    ))}
                </>
              ) : (
                <div style={{padding:"32px 16px",textAlign:"center",color:"var(--text3)",fontSize:13}}>
                  {t('searchBySpotOrAddress')}
                </div>
              )
            )}
          </div>
        </div>





        {/* ════ PROFILE EDIT OVERLAY ════ */}
        {profileEditOpen && <div data-sheet-bd="1" onClick={()=>setProfileEditOpen(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.3)",zIndex:10049}}/>}
        <div className={`profile-edit-overlay ${profileEditOpen?"open":""}`}>
          <div className={`pe-hd ${isNative?"native":""}`}>
            <button className="arc-back" onClick={()=>setProfileEditOpen(false)}><Ic.Back/></button>
            <h2>{t('editProfileTitle')}</h2>
            <button className="pe-save" onClick={async()=>{
              const raw = (editDraft.handle||"").trim().toLowerCase();
              const RESERVED = ["admin","api","u","user","users","spots","settings","login","logout","sitemap","robots","stamps","support","help","about","terms","privacy"];
              if(raw && (!/^[a-z0-9_]{3,20}$/.test(raw) || RESERVED.includes(raw))){ showToast(t('handleInvalid')); return; }
              const payload = {id:user.id,...editDraft};
              if(raw) payload.handle = raw; else delete payload.handle;
              const { error } = await supabase.from("profiles").upsert(payload);
              if(error){ showToast(error.code==="23505" ? t('handleTaken') : t('handleInvalid')); return; }
              setProfile({...editDraft, handle: raw});
              if(!raw) loadProfile(user.id);
              setProfileEditOpen(false);
              showToast(t('profileSaved'),"ok");
            }}>{t('saveBtn')}</button>
          </div>
          <div className="pe-body">
            {/* アバター */}
            {cropSrc && <AvatarCropper src={cropSrc}
              labels={{title:t('cropTitle'),apply:t('cropApply'),cancel:t('cropCancel'),hint:t('cropHint')}}
              onCancel={()=>{URL.revokeObjectURL(cropSrc);setCropSrc(null);}}
              onDone={async(blob)=>{
                if(!user){ setCropSrc(null); return; }
                const path = `avatars/${user.id}/${Date.now()}.jpg`;
                const { error } = await supabase.storage.from("photos").upload(path, blob, {contentType:"image/jpeg"});
                if(!error){
                  const { data } = supabase.storage.from("photos").getPublicUrl(path);
                  setEditDraft(d=>({...d, avatar_url: data.publicUrl}));
                }
                URL.revokeObjectURL(cropSrc);
                setCropSrc(null);
              }}/>}
            <div className="pe-avatar-area">
              <label style={{cursor:"pointer"}}>
                <div className="pe-avatar">
                  {editDraft.avatar_url
                    ? <img src={editDraft.avatar_url} style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/>
                    : <Ic.User s={40}/>}
                  <div className="pe-avatar-edit">＋</div>
                </div>
                <input type="file" accept="image/*" style={{display:"none"}} onChange={(e)=>{ const f=e.target.files[0]; if(f) setCropSrc(URL.createObjectURL(f)); e.target.value=""; }}/>
              </label>
              <label style={{cursor:"pointer",fontSize:13,color:"var(--red)"}}>
                {t('changePhoto')}
                <input type="file" accept="image/*" style={{display:"none"}} onChange={(e)=>{ const f=e.target.files[0]; if(f) setCropSrc(URL.createObjectURL(f)); e.target.value=""; }}/>
              </label>
            </div>

            {/* 名前 */}
            <div className="pe-field">
              <label className="pe-label">NAME</label>
              <input className="pe-input" placeholder={t('namePlaceholder')}
                value={editDraft.name}
                onChange={e=>setEditDraft(d=>({...d,name:e.target.value}))}/>
            </div>

            {/* ユーザーID */}
            <div className="pe-field">
              <label className="pe-label">USER ID</label>
              <div style={{display:"flex",alignItems:"center",gap:4}}>
                <span style={{color:"var(--text3)",fontSize:15}}>@</span>
                <input className="pe-input" style={{flex:1}} placeholder="your_id" maxLength={20}
                  autoCapitalize="none" autoCorrect="off" spellCheck={false}
                  value={editDraft.handle||""}
                  onChange={e=>setEditDraft(d=>({...d,handle:e.target.value.toLowerCase().replace(/[^a-z0-9_]/g,"")}))}/>
              </div>
              <div style={{fontSize:11,color:"var(--text3)",marginTop:4}}>{t('handleHint')}</div>
            </div>

            {/* 自己紹介 */}
            <div className="pe-field">
              <label className="pe-label">BIO</label>
              <textarea className="pe-textarea" placeholder={t('bioPlaceholder')}
                value={editDraft.bio}
                onChange={e=>setEditDraft(d=>({...d,bio:e.target.value}))}/>
            </div>
          </div>
        </div>



        {/* ════ GROUP DETAIL OVERLAY ════ */}
        <div className={`group-overlay ${selGroup?"open":""}`}>
          {selGroup && (()=>{
            const items = selGroup.items.length > 0 ? selGroup.items : archives;
            const leftHeights  = [180,150,200,160,190,155];
            const rightHeights = [155,195,160,185,150,200];
            const imgItems = items.filter(e=>e.hasImg||( e.photos&&e.photos.length>0));
            const left  = imgItems.filter((_,i)=>i%2===0);
            const right = imgItems.filter((_,i)=>i%2===1);
            return <>
              <div className="group-hd" style={{paddingTop:isNative?64:16}}>
                <button className="arc-back" onClick={()=>closeAnimated(".group-overlay.open",()=>setSelGroup(null))}><Ic.Back/></button>
                <h2 style={{whiteSpace:"normal",overflow:"visible",textOverflow:"unset"}}>{selGroup.id==="all"?"All":selGroup.title}</h2>
              </div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,padding:"0 16px",margin:"14px 0 4px"}}>
                <span className="group-count">{imgItems.length} stamps</span> {/* PHOTOONLY_V1 */}
                {selGroup.id!=="all" && (
                  <button onClick={()=>{
                    const folder = folders.find(f=>f.id===selGroup.id);
                    if(!folder) return;
                    setFolderName(folder.title);
                    setFolderPhotos(archives.filter(a=>folder.ids.includes(a.id)));
                    setFolderCoverPreview(folder.cover_url||null);
                    setFolderCoverRemoved(false);
                    setEditingFolderId(folder.id);
                    setShowFolderModal(true);
                  }} style={{background:"none",border:"none",color:"var(--text2)",fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{t('edit')}</button>
                )}
              </div>
              <div style={{display:"grid",gridTemplateColumns:isDesktop?"repeat(5,1fr)":"repeat(3,1fr)",gap:isDesktop?12:6,padding:"12px 16px 100px"}}> {/* GRID3_V1 */}
                {imgItems.map(e=>(
                  <div key={e.id} style={{cursor:"pointer",minWidth:0}} onClick={()=>{setSelArc(e);setSelArcFolderName(selGroup.id==="all"?"All":selGroup.title);}}>
                    <div style={{width:"100%",aspectRatio:"1 / 1",borderRadius:8,overflow:"hidden",background:(e.photos&&e.photos.length>0)?"#fff":(e.color||"var(--gray-100)"),border:"none",boxSizing:"border-box",/* NOBORDER_V1 */display:"flex",alignItems:"center",justifyContent:"center"}}>
                      {e.photos&&e.photos.length>0
                        ? <img src={thumb(e.photos[0])} onError={thumbErr(e.photos[0])} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
                        : <span style={{fontSize:32,opacity:0.3}}>{e.emoji}</span>
                      }
                    </div>
                    <div className="group-cell-label">{e.spot}</div>
                  </div>
                ))}
              </div>
            </>;
          })()}
        </div>

        {/* ════ PHOTO VIEWER ════ */}
        {photoViewer && (()=>{
          const post = photoViewer.posts[photoViewer.postIdx];
          const imgIdx = photoViewer.imgIdx||0;
          const photoCount = post.photos?.length||0;
          const tapCheck = (e) => {
            const g=pvG.current, now=Date.now(), t=e.changedTouches[0];
            if(now-g.lastTap<280){
              g.lastTap=0;
              if(pvZoom.s>1) setPvZoom({s:1,x:0,y:0});
              else { const rx=t.clientX-g.cx, ry=t.clientY-g.cy; setPvZoom({s:2.5,x:-1.5*rx,y:-1.5*ry}); }
            } else g.lastTap=now;
          };
          const zoomed = pvZoom.s>1;
          return (
            <div className="photo-viewer" onClick={closePhotoViewer}>
              <button className="photo-viewer-close" onClick={closePhotoViewer}>×</button>
              <div className="photo-viewer-img" onClick={e=>e.stopPropagation()}
                onTouchStart={e=>{
                  const g=pvG.current, el=e.currentTarget, r=el.getBoundingClientRect();
                  g.cw=r.width; g.ch=r.height; g.cx=r.left+r.width/2; g.cy=r.top+r.height/2;
                  if(e.touches.length===2){
                    const a=e.touches[0], b=e.touches[1];
                    g.mode="pinch"; g.d0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1;
                    g.s0=pvZoom.s; g.x0=pvZoom.x; g.y0=pvZoom.y;
                    g.r0x=(a.clientX+b.clientX)/2-g.cx; g.r0y=(a.clientY+b.clientY)/2-g.cy;
                    setPvDragging(true); setPvDrag(0);
                    return;
                  }
                  const t=e.touches[0];
                  g.sx=t.clientX; g.sy=t.clientY; g.moved=false;
                  if(pvZoom.s>1){ g.mode="pan"; g.ox=pvZoom.x; g.oy=pvZoom.y; setPvDragging(true); }
                  else { g.mode="swipe"; el._startX=t.clientX; setPvDragging(true); setPvDrag(0); }
                }}
                onTouchMove={e=>{
                  const g=pvG.current;
                  if(g.mode==="pinch" && e.touches.length>=2){
                    const a=e.touches[0], b=e.touches[1];
                    const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1;
                    const ns=Math.max(1,Math.min(5,g.s0*d/g.d0));
                    const rx=(a.clientX+b.clientX)/2-g.cx, ry=(a.clientY+b.clientY)/2-g.cy;
                    let nx=rx-(g.r0x-g.x0)*(ns/g.s0), ny=ry-(g.r0y-g.y0)*(ns/g.s0);
                    const bx=g.cw*(ns-1)/2, by=g.ch*(ns-1)/2;
                    nx=Math.max(-bx,Math.min(bx,nx)); ny=Math.max(-by,Math.min(by,ny));
                    setPvZoom({s:ns,x:nx,y:ny});
                    return;
                  }
                  const t=e.touches[0];
                  if(Math.abs(t.clientX-g.sx)>6||Math.abs(t.clientY-g.sy)>6) g.moved=true;
                  if(g.mode==="pan"){
                    const bx=g.cw*(pvZoom.s-1)/2, by=g.ch*(pvZoom.s-1)/2;
                    const nx=Math.max(-bx,Math.min(bx,g.ox+t.clientX-g.sx)), ny=Math.max(-by,Math.min(by,g.oy+t.clientY-g.sy));
                    setPvZoom(z=>({...z,x:nx,y:ny}));
                    return;
                  }
                  if(g.mode==="swipe"){
                    let d = t.clientX - e.currentTarget._startX;
                    if((imgIdx===0&&d>0)||(imgIdx===photoCount-1&&d<0)) d = d/3;
                    setPvDrag(d);
                  }
                }}
                onTouchEnd={e=>{
                  const g=pvG.current;
                  if(g.mode==="pinch"){
                    if(e.touches.length<2){
                      setPvZoom(z=>z.s<1.05?{s:1,x:0,y:0}:z);
                      setPvDragging(false); g.mode="";
                    }
                    return;
                  }
                  if(g.mode==="pan"){ g.mode=""; setPvDragging(false); if(!g.moved) tapCheck(e); return; }
                  if(g.mode==="swipe"){
                    const diff = e.changedTouches[0].clientX - e.currentTarget._startX;
                    g.mode=""; setPvDragging(false); setPvDrag(0);
                    if(diff > 50 && imgIdx>0){ setPhotoViewer({...photoViewer,imgIdx:imgIdx-1}); return; }
                    if(diff < -50 && imgIdx<photoCount-1){ setPhotoViewer({...photoViewer,imgIdx:imgIdx+1}); return; }
                    if(!g.moved) tapCheck(e);
                  }
                }}
                style={{background:photoCount>0?"#000":(post.color||"var(--red-bg)"),display:"flex",alignItems:"center",justifyContent:"center",overflow:zoomed?"visible":"hidden",touchAction:"none",position:"relative",zIndex:zoomed?5:"auto"}}>
                {photoCount>0
                  ? <div style={{display:"flex",alignItems:"center",width:"100%",transform:`translateX(calc(${-imgIdx*100}% + ${pvDrag}px))`,transition:pvDragging?"none":"transform .3s cubic-bezier(.4,0,.2,1)"}}>
                      {post.photos.map((src,i)=>(
                        <img key={i} src={src} draggable={false} style={{width:"100%",flexShrink:0,height:"auto",maxHeight:"58vh",objectFit:"contain",visibility:(zoomed&&i!==imgIdx)?"hidden":"visible",transform:i===imgIdx?`translate(${pvZoom.x}px,${pvZoom.y}px) scale(${pvZoom.s})`:"none",transition:pvDragging?"none":"transform .25s ease",userSelect:"none",WebkitUserSelect:"none"}}/>
                      ))}
                    </div>
                  : <span style={{fontSize:80}}>{post.emoji}</span>}
              </div>
              {photoCount>1 && (
                <div className="photo-viewer-nav" onClick={e=>e.stopPropagation()}>
                  <button className="photo-nav-btn" disabled={imgIdx===0}
                    onClick={()=>setPhotoViewer({...photoViewer,imgIdx:imgIdx-1})}>‹</button>
                  <span className="photo-viewer-counter">{imgIdx+1} / {photoCount}</span>
                  <button className="photo-nav-btn" disabled={imgIdx===photoCount-1}
                    onClick={()=>setPhotoViewer({...photoViewer,imgIdx:imgIdx+1})}>›</button>
                </div>
              )}
              {post.note && <p className="photo-viewer-caption">{post.note}</p>}
              <p style={{color:"rgba(255,255,255,.5)",fontSize:11}}>{post.date}</p>
            </div>
          );
        })()}
{/* ════ QR SHEET ════ */}
        {qrOpen && (
          <div style={{position:"fixed",inset:0,zIndex:1300,background:"#F2F2F0",display:"flex",flexDirection:"column",alignItems:"center",padding:`${isNative?60:20}px 20px calc(24px + env(safe-area-inset-bottom))`,animation:"qcUp .32s cubic-bezier(.2,.8,.2,1)"}}> {/* QRCARD_V1 */}
            <div style={{width:"100%",maxWidth:420,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <button onClick={()=>setQrOpen(false)} aria-label="close" style={{width:34,height:34,borderRadius:"50%",border:"none",background:"#E6E6E3",color:"#616168",fontSize:18,cursor:"pointer",lineHeight:1,padding:0}}>×</button>
              <div style={{fontSize:15,fontWeight:700,color:"var(--text)"}}>{t('shareProfile')}</div>
              <div style={{width:34}}/>
            </div>
            <div style={{flex:1,width:"100%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:0}}>
              <div style={{position:"relative",width:270,height:356,borderRadius:28,background:"#F7F7F5",border:"1px solid #E0DFDB",boxSizing:"border-box",boxShadow:"0 12px 26px rgba(0,0,0,.10)",flexShrink:0}}>
                <div style={{position:"absolute",left:20,top:18,fontSize:15,fontWeight:800,color:"#E8452A"}}>Stamps.</div>
                <div style={{position:"absolute",left:"50%",top:58,transform:"translateX(-50%)",background:"#fff",borderRadius:18,padding:12,boxShadow:"0 5px 14px rgba(0,0,0,.08)",width:164,height:164,boxSizing:"border-box"}}>
                  {qrUrl ? <img src={qrUrl} alt="QR" style={{width:140,height:140,display:"block"}}/> : <div style={{width:140,height:140}}/>}
                </div>
                <div style={{position:"absolute",left:20,right:20,bottom:20,display:"flex",alignItems:"center",gap:10}}>
                  <div style={{width:44,height:44,borderRadius:"50%",background:"var(--gray-100)",overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,border:"2px solid #fff"}}>
                    {profile.avatar_url ? <img src={profile.avatar_url} style={{width:"100%",height:"100%",objectFit:"cover"}}/> : <Ic.User s={24}/>}
                  </div>
                  <div style={{minWidth:0}}>
                    <div style={{fontSize:20,fontWeight:800,color:"var(--text)",lineHeight:1.15,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{profile.name}</div>
                    <div style={{fontSize:12,color:"#9B9B97",marginTop:2}}>@{profile.handle}</div>
                  </div>
                </div>
              </div>
              <div style={{fontSize:12,color:"#9B9B97",marginTop:18,textAlign:"center"}}>{t('qrHint')}</div>
            </div>
            <div style={{width:"100%",maxWidth:420}}>
              <button onClick={shareProfile} style={{width:"100%",padding:"14px 24px",background:"#616168",color:"#fff",border:"none",borderRadius:999,fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{t('shareLink')}</button>
              <button onClick={copyProfileLink} style={{width:"100%",marginTop:10,padding:"14px 24px",background:"#E6E6E3",color:"var(--text)",border:"none",borderRadius:999,fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{t('copyLink')}</button>
            </div>
          </div>
        )}
{/* ════ LOGIN SHEET ════ */}
        {loginSheet && (
          <div className="modal-backdrop" style={{zIndex:1200}} onClick={()=>setLoginSheet(null)}>
            <div className="modal-sheet" style={{padding:"14px 20px 30px"}} onClick={e=>e.stopPropagation()}>
              <div style={{width:36,height:4,borderRadius:2,background:"var(--gray-200)",margin:"0 auto 16px"}}/>
              <div style={{fontSize:17,fontWeight:700,textAlign:"center",whiteSpace:"pre-line",color:"var(--text)",lineHeight:1.5}}>{t(loginSheet==="save"?'loginSheetSave':loginSheet==="feed"?'loginSheetFeed':loginSheet==="report"?'loginSheetReport':'loginSheetCheckin')}</div>
              <div style={{fontSize:13,color:"var(--text2)",textAlign:"center",marginTop:6}}>{t('loginSheetSub')}</div>
              <div style={{margin:"16px auto 20px",width:"fit-content",fontSize:13,lineHeight:2,color:"var(--text)"}}>
                {['loginBenefit1','loginBenefit2','loginBenefit3'].map(k=>(
                  <div key={k}><span style={{color:"var(--red)",marginRight:8,fontWeight:700}}>✓</span>{t(k)}</div>
                ))}
              </div>
              <button onClick={()=>{ const r=loginSheet; trackEv("login_prompt_click",{reason:r,provider:"google"}); try{sessionStorage.setItem("loginFromSheet",r);}catch(e){} doSocialLogin('google'); }} style={socialBtnStyle}>{googleIcon}{t('loginWithGoogle')}</button>
              <button onClick={()=>{ const r=loginSheet; trackEv("login_prompt_click",{reason:r,provider:"apple"}); try{sessionStorage.setItem("loginFromSheet",r);}catch(e){} doSocialLogin('apple'); }} style={{...socialBtnStyle,marginTop:10}}>{appleIcon}{t('loginWithApple')}</button>
              <div onClick={()=>setLoginSheet(null)} style={{marginTop:14,textAlign:"center",fontSize:13,color:"var(--text3)",cursor:"pointer"}}>{t('loginLater')}</div>
            </div>
          </div>
        )}
{/* ════ FOLDER PICKER ════ */}
        {showFolderPicker && (
          <div className="modal-backdrop" onClick={()=>setShowFolderPicker(false)}>
            <div className="modal-sheet" onClick={e=>e.stopPropagation()}>
              <div className="modal-sheet-hd">
                <h3>{t('selectFolderTitle')}</h3>
                <button onClick={()=>setShowFolderPicker(false)}>×</button>
              </div>
              <div className="modal-body">
                {folders.length===0 && (
                  <div style={{padding:"24px 0",textAlign:"center",color:"var(--text3)",fontSize:13}}>{t('noFolders')}</div>
                )}
                {folders.map(f=>(
                  <div key={f.id} onClick={()=>{
                    setFolders(fs=>fs.map(folder=>
                      folder.id===f.id
                        ? {...folder, ids:[...new Set([...folder.ids,...selectedIds])]}
                        : folder
                    ));
                    setShowFolderPicker(false);
                    setSelectMode(false);
                    setSelectedIds([]);
                    showToast(t('addedToFolder',{name:f.title}),"ok");
                  }}
                    style={{display:"flex",alignItems:"center",gap:12,padding:"14px 0",
                      borderBottom:"1px solid var(--gray-50)",cursor:"pointer"}}>
                    <div style={{width:40,height:40,borderRadius:8,background:"var(--gray-100)",
                      display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}></div>
                    <div>
                      <div style={{fontSize:14,fontWeight:500,color:"var(--text)"}}>{f.title}</div>
                      <div style={{fontSize:12,color:"var(--text3)",marginTop:2}}>{f.ids.length} stamps</div>
                    </div>
                  </div>
                ))}
                <button onClick={()=>{setShowFolderPicker(false);setShowFolderModal(true);}}
                  style={{marginTop:16,width:"100%",padding:"12px",borderRadius:10,
                    border:"1.5px dashed var(--border)",background:"none",
                    cursor:"pointer",fontSize:13,color:"var(--text2)",fontFamily:"inherit"}}>
                  {t('createNewFolder')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ════ CHECKIN EDIT MODAL ════ */}
        {editingCheckin && (
          <div className="modal-backdrop" onClick={()=>setEditingCheckin(null)}>
            <div className="modal-sheet" onClick={e=>e.stopPropagation()}>
              <div className="modal-sheet-hd">
                <h3>投稿を編集</h3>
                <button onClick={()=>{setEditingCheckin(null);setEditLimited(false);setEditEventName("");setEditDateFrom("");setEditDateTo("");setEditHours("");setEditLocation("");}}>×</button>
              </div>
              <div className="modal-body" style={{paddingBottom:40}}>
                {editingCheckin.dtEdit && (<>
                  <label className="modal-field-label">日時</label>
                  <input type="datetime-local" className="modal-input" value={editDt} onChange={e=>setEditDt(e.target.value)} style={{background:"#fff",fontSize:16,appearance:"none",WebkitAppearance:"none"}}/>
                </>)}
                <label className="modal-field-label">コメント</label>
                <textarea className="modal-input" value={editNote} onChange={e=>setEditNote(e.target.value)}
                  style={{minHeight:80,resize:"none",background:"#fff"}}/>
                <label className="modal-field-label">{t('hoursLabel')}</label>
                <input className="modal-input" placeholder={t('hoursPlaceholder')} value={editHours}
                  onChange={e=>setEditHours(e.target.value)} style={{background:"#fff",fontSize:16}}/>
                <label className="modal-field-label">{t('stampLocationLabel')}</label>
                <input className="modal-input" placeholder={t('stampLocationPlaceholder')} value={editLocation}
                  onChange={e=>setEditLocation(e.target.value)} style={{background:"#fff",fontSize:16}}/>
                <label className="modal-field-label">スタンプラリー名（任意）</label>
                <input className="modal-input" placeholder="例：JR東日本 夏の駅スタンプラリー"
                  value={editEventName} onChange={e=>setEditEventName(e.target.value)}
                  style={{background:"#fff",fontSize:16}}/>
                <div onClick={()=>setEditPeriodOpen(v=>!v)} style={{display:"flex",justifyContent:"space-between",alignItems:"center",width:"100%",marginBottom:8,fontSize:13,color:"var(--text2)",cursor:"pointer"}}>
                  <span>期間を設定する（任意）</span>
                  <span style={{color:"var(--text3)",fontSize:18,lineHeight:1}}>{(editPeriodOpen||editDateFrom||editDateTo)?"−":"＋"}</span>
                </div>
                {(editPeriodOpen||editDateFrom||editDateTo) && (
                  <div className="limited-dates" style={{width:"100%",marginBottom:8}}>
                    <div className="limited-date-field">
                      <span className="limited-date-label">START</span>
                      <input type="date" className="limited-date-input" value={editDateFrom} onChange={e=>setEditDateFrom(e.target.value)} style={{appearance:"none",WebkitAppearance:"none"}}/>
                    </div>
                    <span className="limited-sep" style={{paddingBottom:10,flexShrink:0}}>→</span>
                    <div className="limited-date-field">
                      <span className="limited-date-label">END</span>
                      <input type="date" className="limited-date-input" value={editDateTo} onChange={e=>setEditDateTo(e.target.value)} style={{appearance:"none",WebkitAppearance:"none"}}/>
                    </div>
                  </div>
                )}
                <label className="modal-field-label">画像</label>
                <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:32}}>
                  {editPhotos.map((url,i)=>(
                    <div key={i} style={{position:"relative",width:80,height:80}}>
                      <img src={url} style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:8}}/>
                      {!(editingCheckin?.photos||[]).includes(url) && (
                        <button onClick={()=>setEditPhotos(p=>p.filter((_,j)=>j!==i))}
                          style={{position:"absolute",top:-6,right:-6,width:20,height:20,borderRadius:"50%",background:"#616168",border:"none",color:"#fff",fontSize:12,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
                      )}
                    </div>
                  ))}
                  <label style={{width:80,height:80,border:"1.5px dashed var(--border)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:24,color:"var(--text3)"}}>
                    ＋
                    <input type="file" accept="image/*" multiple style={{display:"none"}} onChange={e=>{
                      const files = Array.from(e.target.files||[]);
                      e.target.value="";
                      if(files.length) setEditCropQ(q=>[...q,...files.map(f=>URL.createObjectURL(f))]);
                    }}/>
                  </label>
                </div>
                <div className="modal-actions" style={{marginBottom:40}}>
                  <button className="modal-cancel" onClick={()=>{setEditingCheckin(null);setEditLimited(false);setEditEventName("");setEditDateFrom("");setEditDateTo("");setEditHours("");setEditLocation("");}}>{t('cancel')}</button>
                  <button className="modal-ok" onClick={async()=>{
                    await supabase.from("checkins").update({
                      note:editNote, photo_urls:editPhotos,
                      limited:!!(editDateFrom||editDateTo), event_name:editEventName||null,
                      date_from:editDateFrom||null, date_to:editDateTo||null,
                      ...((editingCheckin.dtEdit && editDt) ? {created_at:new Date(editDt).toISOString()} : {}),
                    }).eq("id",editingCheckin.id);
                    if(editingCheckin.dtEdit && editDt){
                      const dd=new Date(editDt); const pd=(n)=>String(n).padStart(2,"0");
                      const ds=`${dd.getFullYear()}/${pd(dd.getMonth()+1)}/${pd(dd.getDate())} ${pd(dd.getHours())}:${pd(dd.getMinutes())}`;
                      setArchives(a=>a.map(x=>x.id===editingCheckin.id?{...x,date:ds}:x));
                      setSelArc(a=>a&&a.id===editingCheckin.id?{...a,date:ds}:a);
                      setFeed(f=>f.map(x=>x.id===editingCheckin.id?{...x,date:ds}:x));
                    }
                    if(editingCheckin.spot_id && (editHours||editLocation)){
                      await supabase.from("spots").update({
                        ...(editHours?{hours:editHours}:{}),
                        ...(editLocation?{location:editLocation}:{}),
                      }).eq("id",editingCheckin.spot_id);
                      setSelSpot(s=>s?{...s,hours:editHours||s.hours,location:editLocation||s.location}:s);
                    }
                    setArchives(a=>a.map(x=>x.id===editingCheckin.id?{...x,note:editNote,photos:editPhotos,hasImg:editPhotos.length>0,limited:!!(editDateFrom||editDateTo),eventName:editEventName||"",dateFrom:editDateFrom,dateTo:editDateTo}:x));
                    setSelArc(a=>a&&a.id===editingCheckin.id?{...a,note:editNote,photos:editPhotos,hasImg:editPhotos.length>0,limited:!!(editDateFrom||editDateTo),eventName:editEventName||"",dateFrom:editDateFrom,dateTo:editDateTo}:a);
                    setSpotCheckins(a=>a.map(x=>x.id===editingCheckin.id?{...x,note:editNote,photos:editPhotos,hasImg:editPhotos.length>0,limited:!!(editDateFrom||editDateTo),eventName:editEventName||"",dateFrom:editDateFrom,dateTo:editDateTo}:x));
                    setEditingCheckin(null);
                    showToast(t('profileSaved'),"ok");
                  }}>{t('saveAction')}</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════ FOLDER MODAL ════ */}
        {showFolderModal && (
          <div className="modal-backdrop" onClick={()=>{setShowFolderModal(false);setFolderName("");setFolderPhotos([]);setFolderCoverFile(null);setFolderCoverPreview(null);setEditingFolderId(null);}}>
            <div className="modal-sheet" onClick={e=>e.stopPropagation()}>
              <div className="modal-sheet-hd">
                <h3>{editingFolderId ? t('editFolderTitle') : t('newFolderTitle')}</h3>
                <button onClick={()=>{setShowFolderModal(false);setFolderName("");setFolderPhotos([]);setFolderCoverFile(null);setFolderCoverPreview(null);setEditingFolderId(null);}}>×</button>
              </div>
              <div className="modal-body" style={{paddingBottom:40}}>
                <label className="modal-field-label">FOLDER NAME</label>
                <input className="modal-input" placeholder={t('folderNamePlaceholder')}
                  value={folderName} onChange={e=>setFolderName(e.target.value)}
                  autoFocus/>
                <label className="modal-field-label">COVER IMAGE</label>
                <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
                  {folderCoverPreview && (
                    <img src={folderCoverPreview} style={{width:60,height:90,objectFit:"cover",borderRadius:6,flexShrink:0}}/>
                  )}
                  <label style={{display:"flex",alignItems:"center",gap:6,padding:"8px 14px",border:"1.5px dashed var(--border)",borderRadius:8,cursor:"pointer",fontSize:13,color:"var(--text2)"}}>
                     {folderCoverPreview ? "変更する" : "表紙を選ぶ"}
                    <input type="file" accept="image/*" style={{display:"none"}} onChange={async e=>{
                      const file = e.target.files?.[0];
                      if(!file) return;
                      const previewUrl = URL.createObjectURL(file);
                      setFolderCoverPreview(previewUrl);
                      setFolderCoverFile(file);
                    }}/>
                  </label>
                  {folderCoverPreview && (
                    <button onClick={()=>{setFolderCoverPreview(null);setFolderCoverFile(null);setFolderCoverRemoved(true);}}
                      style={{background:"none",border:"none",color:"var(--text3)",fontSize:12,cursor:"pointer"}}>削除</button>
                  )}
                </div>
                <label className="modal-field-label">{t('selectCheckinsForFolder')}</label>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6,marginBottom:24,maxHeight:200,overflowY:"auto"}}>
                  {archives.filter(e=>e.photos&&e.photos.length>0).map(e=>{
                    const selected = folderPhotos.some(p=>p.id===e.id);
                    return (
                      <div key={e.id} onClick={()=>setFolderPhotos(fp=>
                        selected ? fp.filter(p=>p.id!==e.id) : [...fp,e]
                      )} style={{position:"relative",cursor:"pointer",borderRadius:8,overflow:"hidden",
                        height:76,background:e.color||"var(--gray-100)",
                        outline:selected?"2.5px solid var(--red)":"none"}}>
                        {e.photos&&e.photos.length>0
                          ? <img src={thumb(e.photos[0])} onError={thumbErr(e.photos[0])} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                          : <div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>{e.emoji}</div>
                        }
                        {selected && <div style={{position:"absolute",top:4,right:4,width:16,height:16,borderRadius:"50%",background:"var(--red)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                          <span style={{color:"#fff",fontSize:10,fontWeight:700}}>✓</span>
                        </div>}
                      </div>
                    );
                  })}
                </div>
                <div className="modal-actions">
                  <button className="modal-cancel" onClick={()=>{setShowFolderModal(false);setFolderName("");setFolderPhotos([]);setEditingFolderId(null);}}>{t('cancel')}</button>
                  <button className="modal-ok" onClick={async ()=>{
                    if(!folderName.trim()) return;
                    let coverUrl = null;
                    if(folderCoverFile){
                      const ext = folderCoverFile.name.split(".").pop();
                      const path = `folders/${user.id}/${Date.now()}.${ext}`;
                      const { data: upData } = await supabase.storage.from("photos").upload(path, folderCoverFile, {upsert:true});
                      if(upData){
                        const { data: urlData } = supabase.storage.from("photos").getPublicUrl(path);
                        coverUrl = urlData.publicUrl;
                      }
                    }
                    if(editingFolderId){
                      const ids = folderPhotos.map(p=>p.id);
                      const upd = {title:folderName.trim(), checkin_ids:ids};
                      if(coverUrl) upd.cover_url = coverUrl;
                      else if(folderCoverRemoved) upd.cover_url = null;
                      await supabase.from("folders").update(upd).eq("id", editingFolderId);
                      setFolders(f=>f.map(fo=>fo.id===editingFolderId?{...fo,title:folderName.trim(),ids,cover_url:coverUrl||(folderCoverRemoved?null:fo.cover_url)}:fo));
                      setSelGroup(g=>g&&g.id===editingFolderId?{...g,title:folderName.trim(),items:folderPhotos}:g);
                    } else {
                      const ins = {user_id: user.id, title: folderName.trim(), checkin_ids: folderPhotos.map(p=>p.id)};
                      if(coverUrl) ins.cover_url = coverUrl;
                      const { data, error } = await supabase.from("folders").insert(ins).select().single();
                      if(!error && data) setFolders(f=>[...f,{id:data.id,title:data.title,type:"custom",ids:data.checkin_ids||[],cover_url:data.cover_url||null}]);
                    }
                    setFolderName(""); setFolderPhotos([]); setFolderCoverFile(null); setFolderCoverPreview(null); setFolderCoverRemoved(false); setShowFolderModal(false); setEditingFolderId(null);
                  }}>{editingFolderId ? t('saveAction') : t('createAction')}</button>
                </div>
              <div style={{height:40}}/>
              </div>
            </div>
          </div>
        )}

        {/* FAB（全タブ共通） */}
        {!overlay && !photoViewer && !newCiOpen && !qcOpen && !routeInfo && (
          <button className="fab"
            style={{zIndex:(tab==="map"&&showSaved&&mapFilter==="saved")?5:50}}
            onClick={()=>setFabMenu(true)}>+</button>
        )}
        {!overlay && !photoViewer && !newCiOpen && !qcOpen && archivesReady && archives.length===0 && (
          <div className="fab-tip">{t('checkinTip')}</div>
        )}

        {/* SPOTADD_V1: FABメニュー SPOTADD_V2 */}
        {fabMenu && (
          <>
            <div onClick={()=>setFabMenu(false)} style={{position:"fixed",inset:0,zIndex:1200,background:"rgba(0,0,0,.35)"}}/>
            <div className="fab-pop">
              <button onClick={()=>{ setFabMenu(false); openQuick(); }}>{t('fabCheckin')}</button>
              <button onClick={()=>{ setFabMenu(false); if(!requireLogin("checkin")) return; openPlacePicker("spotadd"); }}>{t('fabAddInfo')}</button>
            </div>
          </>
        )}
        {/* SPOTADD_V1: スタンプ情報を追加シート */}
        {siSpot && (()=>{
          const _l0 = siSpot.location||"";
          const _locV0 = (_l0 && _l0!==siSpot.address && _l0!==siSpot.formatted_address) ? _l0 : "";
          const reg = !!(siSpot.hours || _locV0);
          const editing = siEdit || !reg;
          const hoursOpts = ["終日","9:00-17:00","10:00-18:00"];
          const locOpts = ["改札内","改札外","施設内","入り口横","駅員に依頼"];
          const chip = (active) => ({flexShrink:0,display:"inline-flex",alignItems:"center",padding:"6px 14px",borderRadius:20,border:`1px solid ${active?"#616168":"var(--gray-200)"}`,background:active?"#616168":"var(--white)",color:active?"#fff":"var(--text2)",fontSize:12,fontWeight:500,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"});
          const rowSt = {display:"flex",gap:8,overflowX:"auto",scrollbarWidth:"none",WebkitOverflowScrolling:"touch"};
          const labSt = {fontSize:12,fontWeight:500,color:"var(--text3)",margin:"14px 0 8px"};
          const btnGrey = {flex:1,padding:"12px 0",borderRadius:999,border:"0.5px solid #C8C8C5",background:"#fff",color:"#616168",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"};
          const btnRed = {flex:1.2,padding:"12px 0",borderRadius:999,border:"none",background:"#E8452A",color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"};
          const doSave = async () => {
            if(siSaving) return;
            if(!siLoc && !siHours){ showToast("スタンプの場所か備考を入れてください"); return; }
            setSiSaving(true);
            try{
              const nowIso = new Date().toISOString();
              const row = { id:String(siSpot.id||siSpot.name), name:siSpot.name, category:siSpot.category||"", area:siSpot.area||"", lat:siSpot.lat||null, lng:siSpot.lng||null, hours:siHours||"", location:siLoc||"", creator_name:profile.name||user?.email||"", created_by:user?.id||"", updated_at:nowIso };
              const { error } = await supabase.from("spots").upsert(row, { onConflict:"id" });
              if(error){ showToast(t('saveFailed')); setSiSaving(false); return; }
              await loadSpots();
              const sp = { ...siSpot, hours:siHours||"", location:siLoc||"", creator_name:row.creator_name, spot_updated_at:nowIso };
              setSiSpot(null);
              if(window.__mapboxFlyTo && sp.lng) window.__mapboxFlyTo(sp.lng, sp.lat);
              setSelSpot(sp); setTab("map");
              showToast(t('spotInfoUpdated'),"ok");
            }catch(e){ showToast(t('saveFailed')); }
            setSiSaving(false);
          };
          return (
            <>
              <div className="sheet-bd" onClick={()=>setSiSpot(null)} style={{position:"fixed",inset:0,zIndex:1200,background:"rgba(0,0,0,.35)"}}/>
              <div className="si-sheet" style={{position:"fixed",left:0,right:0,bottom:0,zIndex:1201,margin:"0 auto",maxWidth:480,maxHeight:"88vh",overflowY:"auto",background:"#fff",borderRadius:"20px 20px 0 0",padding:"10px 18px calc(18px + env(safe-area-inset-bottom))",boxShadow:"0 -2px 12px rgba(0,0,0,.15)"}}>
                <div style={{width:34,height:4,borderRadius:2,background:"#D8D8D5",margin:"0 auto 12px"}}/>
                <div style={{fontSize:18,fontWeight:700,color:"#1A1A18",lineHeight:1.3}}>{siSpot.name}</div>
                <div style={{fontSize:12,color:"var(--text3)",marginTop:4}}>{catLabel(siSpot.category)}{siSpot.area?`　${siSpot.area}`:""}</div>
                {!editing ? (
                  <>
                    <div style={{marginTop:12,fontSize:12,color:"#616168"}}>すでに登録されています</div>
                    <div style={{background:"var(--gray-50)",borderRadius:12,padding:"12px 14px",marginTop:8,fontSize:13,color:"var(--text)"}}>
                      {_locV0 && <div style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:siSpot.hours?6:0}}><span style={{display:"inline-flex",width:16,flexShrink:0,marginTop:2,justifyContent:"center",color:"var(--text3)"}}><Ic.Pin/></span><span>{_locV0}</span></div>}
                      {siSpot.hours && <div style={{display:"flex",alignItems:"flex-start",gap:10}}><span style={{display:"inline-flex",width:16,flexShrink:0,marginTop:2,justifyContent:"center",color:"var(--text3)"}}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h14v12l-5 5H5z"/><path d="M14 21v-5h5"/><path d="M8 9h8M8 13h4"/></svg></span><span>{siSpot.hours}</span></div>}
                      <button onClick={()=>setSiEdit(true)} style={{marginTop:8,padding:0,background:"none",border:"none",color:"var(--text3)",fontSize:12,textDecoration:"underline",cursor:"pointer",fontFamily:"inherit"}}>情報を修正する</button>
                    </div>
                    <div style={{display:"flex",gap:8,marginTop:18}}>
                      <button onClick={()=>setSiSpot(null)} style={btnGrey}>閉じる</button>
                      <button onClick={()=>{ const sp=siSpot; setSiSpot(null); openQuick(); setQcSpot(sp); setQcAuto(false); setQcFull(true); }} style={btnRed}>{t('fabCheckin')}</button>
                    </div>
                  </>
                ) : (
                  <>
                    <div style={labSt}>スタンプの場所</div>
                    <div style={rowSt}>{locOpts.map(o=>(<button key={o} onClick={()=>setSiLoc(siLoc===o?"":o)} style={chip(siLoc===o)}>{o}</button>))}</div>
                    <input className="modal-input" placeholder={t('stampLocationPlaceholder')} value={siLoc} onChange={e=>setSiLoc(e.target.value)} style={{marginTop:10,width:"100%",background:"#fff",boxSizing:"border-box"}}/>
                    <div style={labSt}>{t('hoursLabel')}</div>
                    <input className="modal-input" placeholder={t('hoursPlaceholder')} value={siHours} onChange={e=>setSiHours(e.target.value)} style={{width:"100%",background:"#fff",boxSizing:"border-box"}}/>
                    <div style={{display:"flex",gap:8,marginTop:20}}>
                      <button onClick={()=>{ if(reg){ setSiEdit(false); setSiHours(siSpot.hours||""); setSiLoc(_locV0); } else setSiSpot(null); }} style={btnGrey}>{reg?"キャンセル":"閉じる"}</button>
                      <button onClick={doSave} disabled={siSaving} style={{...btnRed,opacity:siSaving?.6:1}}>保存</button>
                    </div>
                  </>
                )}
              </div>
            </>
          );
        })()}

        <nav className={"bnav"+((overlay||photoViewer||newCiOpen||qcOpen||routeInfo)?" nav-full":"")+((overlay||photoViewer||newCiOpen||qcOpen||routeInfo||siSpot||(tab==="map"&&showSaved&&mapFilter==="saved"))?" nav-away":"")} style={{touchAction:"none"}} /* NAVSLIDE_V1 */ onTouchStart={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()} onTouchMove={e=>{ e.stopPropagation(); const tc=e.touches[0]; if(!tc) return; const el=document.elementFromPoint(tc.clientX,tc.clientY); const b=el&&el.closest?el.closest("[data-navtab]"):null; const k=b&&b.getAttribute("data-navtab"); if(k&&k!==tab) switchTab(k); }}>
          {isDesktop && <img src="/stamp_logo.png" style={{width:36,height:36,borderRadius:9,flexShrink:0,display:"block",margin:"0 auto 12px"}}/>}
          {isDesktop && <div style={{flex:1}}/>}
          <button className={`nbtn ${tab==="home"?"active":""}`} aria-label="Timeline" data-navtab="home" onClick={()=>navTap("home")}>
            <Ic.NavTimeline a={tab==="home"}/>
          </button>
          <button className={`nbtn ${tab==="list"?"active":""}`} aria-label="List" data-navtab="list" onClick={()=>navTap("list")}>
            <Ic.NavList a={tab==="list"}/>
          </button>
          <button className={`nbtn ${tab==="map"?"active":""}`} aria-label="Map" data-navtab="map" onClick={()=>navTap("map")}>
            <Ic.NavMap a={tab==="map"}/>
          </button>
          <button className={`nbtn ${tab==="mypage"?"active":""}`} aria-label="My Page" data-navtab="mypage" onClick={()=>navTap("mypage")}>
            <Ic.NavUser a={tab==="mypage"}/>
          </button>
          {isDesktop && <button className="nbtn" onClick={()=>setMenuOpen(true)} style={{marginTop:"auto"}}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>}
        </nav>

        {/* ════ TOAST ════ */}
        {arcMenuOpen && selArc && arcOther && (
          <BottomSheet onClose={()=>setArcMenuOpen(false)}>
              <button onClick={async()=>{
                  if(!user){ setArcMenuOpen(false); requireLogin("report"); return; }
                  await supabase.from("reports").insert({reporter_id:user.id,target_type:"checkin",target_id:String(selArc.id),reason:"user_report"});
                  setArcMenuOpen(false); showToast(t('reportSent'));
                }} style={{display:"block",width:"100%",textAlign:"center",padding:"16px",fontSize:15,color:"var(--text)",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit"}}>{t('reportPost')}</button>
              <button onClick={async()=>{
                  if(!user){ setArcMenuOpen(false); requireLogin("report"); return; }
                  if(!confirm(t('confirmBlockUser'))) return;
                  await supabase.from("blocked_users").insert({blocker_id:user.id,blocked_id:arcOther.uid});
                  setBlockedIds(b=>[...b,arcOther.uid]);
                  setArcMenuOpen(false); setSelArc(null); setArcOther(null); showToast(t('userBlocked'));
                }} style={{display:"block",width:"100%",textAlign:"center",padding:"16px",fontSize:15,color:"var(--red)",background:"none",border:"none",borderTop:"1px solid var(--gray-300)",cursor:"pointer",fontFamily:"inherit"}}>{t('blockUser')}</button>
              <button onClick={()=>setArcMenuOpen(false)} style={{display:"block",width:"100%",textAlign:"center",padding:"16px",fontSize:15,color:"var(--text)",background:"none",border:"none",borderTop:"1px solid var(--gray-300)",cursor:"pointer",fontFamily:"inherit"}}>{t('cancel')}</button>
          </BottomSheet>
        )}
        {arcMenuOpen && selArc && !arcOther && (
          <BottomSheet onClose={()=>setArcMenuOpen(false)}>
              <button onClick={()=>{
                  const m=String(selArc.date||"").match(/(\d{4})\/(\d{1,2})\/(\d{1,2})\D+(\d{1,2}):(\d{2})/); const pd=(n)=>String(n).padStart(2,"0");
                  setEditDt(m?`${m[1]}-${pd(m[2])}-${pd(m[3])}T${pd(m[4]%24)}:${m[5]}`:"");
                  setEditingCheckin({id:selArc.id,spot_id:selArc.spot_id,note:selArc.note,photos:selArc.photos||[],dtEdit:true});
                  setEditNote(selArc.note||""); setEditPhotos(selArc.photos||[]); setEditLimited(selArc.limited||false);
                  setEditEventName(selArc.eventName||""); setEditDateFrom(selArc.dateFrom||""); setEditDateTo(selArc.dateTo||"");
                  setEditHours(""); setEditLocation(""); setArcMenuOpen(false);
                }} style={{display:"block",width:"100%",textAlign:"center",padding:"16px",fontSize:15,color:"var(--text)",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit"}}>投稿を編集</button>
              <button onClick={()=>{ setArcMenuOpen(false); openPlacePicker({later:selArc.id}); }} style={{display:"block",width:"100%",textAlign:"center",padding:"16px",fontSize:15,color:"var(--text)",background:"none",border:"none",borderTop:"1px solid var(--gray-300)",cursor:"pointer",fontFamily:"inherit"}}>場所を変更</button>
              <button onClick={async()=>{
                  if(!confirm(t('confirmDeleteCheckinRecord'))) return;
                  const {supabase} = await import("../../lib/supabase");
                  await delCheckinAndSpot(selArc.id);
                  setArchives(a=>a.filter(e=>e.id!==selArc.id));
                  setArcMenuOpen(false);
                  setSelArc(null);
                  showToast(t('deletedToast'));
                }} style={{display:"block",width:"100%",textAlign:"center",padding:"16px",fontSize:15,color:"var(--red)",background:"none",border:"none",borderTop:"1px solid var(--gray-300)",cursor:"pointer",fontFamily:"inherit"}}>{t('delete')}</button>
              <button onClick={()=>setArcMenuOpen(false)} style={{display:"block",width:"100%",textAlign:"center",padding:"16px",fontSize:15,color:"var(--text)",background:"none",border:"none",borderTop:"1px solid var(--gray-300)",cursor:"pointer",fontFamily:"inherit"}}>{t('cancel')}</button>
          </BottomSheet>
        )}
        {menuOpen && (
          <BottomSheet onClose={()=>setMenuOpen(false)}>
            <div style={{height:"calc(85dvh - 16px)",overflowY:"auto",overscrollBehavior:"contain"}}>
            <div style={{display:"flex",flexDirection:"column",gap:40,padding:"8px 16px 40px"}}>
              <div>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8}}><span style={{width:6,height:6,borderRadius:"50%",background:"var(--red)"}}/><span style={{fontSize:14,fontWeight:700}}>{t('menuAccount')}</span></div>
                <div style={{border:"1px solid var(--gray-200)",borderRadius:12,overflow:"hidden"}}>
                  <button onClick={()=>{setEditDraft({name:profile.name,location:profile.location,bio:profile.bio,avatar_url:profile.avatar_url||"",handle:profile.handle||""});setMenuOpen(false);setProfileEditOpen(true);}} style={{display:"block",width:"100%",textAlign:"left",padding:"14px 16px",fontSize:14,color:"var(--text)",background:"none",border:"none",borderBottom:"1px solid var(--gray-100)",cursor:"pointer",fontFamily:"inherit"}}>{t('menuProfile')}</button>
                  <button onClick={openBlocked} style={{display:"flex",justifyContent:"space-between",alignItems:"center",width:"100%",textAlign:"left",padding:"14px 16px",fontSize:14,color:"var(--text)",background:"none",border:"none",borderBottom:"1px solid var(--gray-100)",cursor:"pointer",fontFamily:"inherit"}}>{t('menuBlocked')}<span style={{color:"var(--text3)"}}>›</span></button>
                  <button onClick={()=>{supabase.auth.signOut();setMenuOpen(false);}} style={{display:"block",width:"100%",textAlign:"left",padding:"14px 16px",fontSize:14,color:"var(--text)",background:"none",border:"none",borderBottom:"1px solid var(--gray-100)",cursor:"pointer",fontFamily:"inherit"}}>{t('menuLogout')}</button>
                  <button onClick={async()=>{
                    if(!confirm("アカウントを削除しますか？この操作は取り消せません。"))return;
                    const {data:{user:u}} = await supabase.auth.getUser();
                    if(!u) return;
                    const res = await fetch("/api/delete-account",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({userId:u.id})});
                    if((await res.json()).ok){await supabase.auth.signOut();setMenuOpen(false);}
                    else showToast("削除に失敗しました");
                  }} style={{display:"block",width:"100%",textAlign:"left",padding:"14px 16px",fontSize:14,color:"var(--red)",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit"}}>{t('menuDeleteAccount')}</button>
                </div>
              </div>
              <div>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8}}><span style={{width:6,height:6,borderRadius:"50%",background:"var(--red)"}}/><span style={{fontSize:14,fontWeight:700}}>{t('menuSupport')}</span></div>
                <div style={{border:"1px solid var(--gray-200)",borderRadius:12,overflow:"hidden"}}>
                  <button onClick={()=>{ setMenuOpen(false); setFbOpen(true); }} style={{display:"block",width:"100%",textAlign:"left",padding:"14px 16px",fontSize:14,color:"var(--text)",background:"none",border:"none",borderBottom:"1px solid var(--gray-100)",cursor:"pointer",fontFamily:"inherit"}}>{t('menuFeedback')}</button>
                  <button onClick={()=>setPageSheet("/contact")} style={{width:"100%",textAlign:"left",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit",display:"block",padding:"14px 16px",fontSize:14,color:"var(--text)",textDecoration:"none",borderBottom:"1px solid var(--gray-100)"}}>{t('menuContactUs')}</button>
                  <button onClick={()=>setPageSheet("/contact?purpose=bug")} style={{width:"100%",textAlign:"left",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit",display:"block",padding:"14px 16px",fontSize:14,color:"var(--text)",textDecoration:"none",borderBottom:"1px solid var(--gray-100)"}}>{t('menuReportBug')}</button>
                  <a href="https://apps.apple.com/jp/app/id6811545575?action=write-review" style={{display:"block",padding:"14px 16px",fontSize:14,color:"var(--text)",textDecoration:"none"}}>{t('menuReview')}</a>
                </div>
              </div>
              <div>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:8}}><span style={{width:6,height:6,borderRadius:"50%",background:"var(--red)"}}/><span style={{fontSize:14,fontWeight:700}}>{t('menuAboutSection')}</span></div>
                <div style={{border:"1px solid var(--gray-200)",borderRadius:12,overflow:"hidden"}}>
                  <button onClick={()=>setPageSheet("/about")} style={{width:"100%",textAlign:"left",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit",display:"block",padding:"14px 16px",fontSize:14,color:"var(--text)",textDecoration:"none",borderBottom:"1px solid var(--gray-100)"}}>{t('menuAbout')}</button>
                  <button onClick={()=>setPageSheet("/terms")} style={{width:"100%",textAlign:"left",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit",display:"block",padding:"14px 16px",fontSize:14,color:"var(--text)",textDecoration:"none",borderBottom:"1px solid var(--gray-100)"}}>{t('menuTerms')}</button>
                  <button onClick={()=>setPageSheet("/privacy")} style={{width:"100%",textAlign:"left",background:"none",border:"none",cursor:"pointer",fontFamily:"inherit",display:"block",padding:"14px 16px",fontSize:14,color:"var(--text)",textDecoration:"none",borderBottom:"1px solid var(--gray-100)"}}>{t('menuPrivacy')}</button>
                  <div style={{padding:"14px 16px",fontSize:14,color:"var(--text3)"}}>{t('menuVersion')} 1.0.0</div>
                </div>
              </div>
            </div>
          </div></BottomSheet>
        )}
        {blockedOpen && (
          <BottomSheet onClose={()=>setBlockedOpen(false)}>
            <div style={{height:"calc(85dvh - 16px)",overflowY:"auto",overscrollBehavior:"contain"}}>
            <div style={{padding:"8px 16px 40px"}}>
              <div style={{fontSize:18,fontWeight:700,color:"var(--text)"}}>{t('menuBlocked')}</div>
              <div style={{fontSize:12,color:"var(--text3)",margin:"6px 0 8px"}}>{t('blockedHint')}</div>
              {!blockedLoading && blockedList.length===0 && (
                <div style={{padding:"48px 0",textAlign:"center",color:"var(--text3)",fontSize:14}}>{t('blockedEmpty')}</div>
              )}
              {blockedList.map(u=>(
                <div key={u.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 4px",borderBottom:"1px solid var(--gray-100)"}}>
                  <div style={{width:40,height:40,borderRadius:"50%",background:"var(--gray-100)",overflow:"hidden",flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
                    {u.avatar_url ? <img src={u.avatar_url} style={{width:"100%",height:"100%",objectFit:"cover"}}/> : <Ic.User s={20}/>}
                  </div>
                  <div style={{flex:1,minWidth:0,display:"flex",flexDirection:"column"}}>
                    <span style={{fontSize:14,fontWeight:700,color:"var(--text)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.name||t('guestUser')}</span>
                    {u.handle && <span style={{fontSize:12,color:"var(--text3)"}}>@{u.handle}</span>}
                  </div>
                  <button onClick={()=>unblockUser(u.id)} style={{background:"none",border:"1px solid var(--gray-200)",borderRadius:999,padding:"6px 16px",fontSize:13,fontWeight:600,color:"var(--text)",cursor:"pointer",fontFamily:"inherit"}}>{t('unblockBtn')}</button>
                </div>
              ))}
            </div>
          </div></BottomSheet>
        )}
        {mounted && otpOpen && (
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 24px"}}>
            <div style={{background:"#fff",borderRadius:16,padding:24,width:"100%",maxWidth:360,display:"flex",flexDirection:"column",gap:12}}>
              <div style={{fontSize:16,fontWeight:700}}>{t('emailSent')}</div>
              <div style={{fontSize:13,color:"var(--text3)"}}>{otpEmail}</div>
              <input value={otpCode} onChange={e=>setOtpCode(e.target.value.replace(/\D/g,"").slice(0,10))} type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={10} placeholder={t('otpPlaceholder')} style={{padding:"12px 16px",borderRadius:12,border:"1.5px solid var(--gray-200)",fontSize:otpCode?24:15,fontFamily:"inherit",textAlign:"center",letterSpacing:otpCode?8:0,width:"100%",boxSizing:"border-box"}}/>{/* OTPFIX_V1 OTPFIX_V2 */}
              <button onClick={async()=>{if(!otpCode)return;const{error}=await supabase.auth.verifyOtp({email:otpEmail,token:otpCode,type:'email'});if(error)showToast(t('otpError'));else{setOtpOpen(false);setOtpCode("");}}}
                style={{padding:"14px",background:"var(--red)",color:"#fff",border:"none",borderRadius:12,fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
                {t('otpVerify')}
              </button>
              <button onClick={()=>{setOtpOpen(false);setOtpCode("");}} style={{padding:"10px",background:"none",border:"none",color:"var(--text3)",fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>{t('cancel')}</button>
            </div>
          </div>
        )}
        {pageSheet && (
          <BottomSheet onClose={()=>setPageSheet(null)}>
            <div style={{height:"calc(85dvh - 16px)",overflow:"hidden"}}>
              <iframe key={pageSheet} src={pageSheet} title="page" onLoad={e=>{try{const d=e.target.contentDocument;const h=d.querySelector('div[style*="sticky"]');if(h)h.style.display="none";const st=d.createElement("style");st.textContent="*{animation:none!important}";d.head.appendChild(st);}catch(_){}}} style={{width:"100%",height:"100%",border:"none",display:"block"}}/>
            </div>
          </BottomSheet>
        )}
        {fbOpen && (
          <BottomSheet onClose={()=>setFbOpen(false)}>
            <div style={{padding:"8px 16px 22px"}}>
              <div style={{fontSize:17,fontWeight:700,color:"var(--text)"}}>{t('fbTitle')}</div>
              <div style={{fontSize:13,color:"var(--text2)",marginTop:4,lineHeight:1.6}}>{t('fbLead')}</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:16}}>
                {["fbCat1","fbCat2","fbCat3","fbCat4"].map((k,i)=>(
                  <button key={k} onClick={()=>setFbCat(i)} style={{padding:"8px 14px",borderRadius:999,fontSize:13,fontFamily:"inherit",cursor:"pointer",background:"#fff",color:"var(--text)",border:i===fbCat?"1.5px solid var(--text)":"1px solid #D8D8D5",fontWeight:i===fbCat?700:400}}>{t(k)}</button>
                ))}
              </div>
              <textarea value={fbText} onChange={e=>setFbText(e.target.value)} placeholder={t('fbPlaceholder')} style={{width:"100%",height:120,marginTop:14,padding:"12px 14px",borderRadius:10,border:"1px solid #D8D8D5",fontSize:16,fontFamily:"inherit",boxSizing:"border-box",resize:"none",outline:"none",background:"#fff",color:"var(--text)"}}/>
              <div style={{fontSize:12,color:"var(--text3)",marginTop:10,lineHeight:1.6}}>{t('fbNote')}</div>
              <button onClick={sendFeedback} style={{display:"block",width:"100%",marginTop:16,padding:14,borderRadius:12,border:"none",background:"#E8452A",color:"#fff",fontSize:15,fontWeight:700,fontFamily:"inherit",cursor:"pointer",opacity:fbSending?0.6:1}}>{t('fbSend')}</button>
            </div>
          </BottomSheet>
        )}
        {editCropQ.length>0 && <PhotoCropper key={editCropQ[0]} src={editCropQ[0]} isNative={isNative}
          onCancel={()=>{ URL.revokeObjectURL(editCropQ[0]); setEditCropQ(q=>q.slice(1)); }}
          onDone={async(r)=>{
            URL.revokeObjectURL(editCropQ[0]); setEditCropQ(q=>q.slice(1));
            try{
              const path=`photos/${user.id}/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`;
              const {data}=await supabase.storage.from("photos").upload(path,r.file,{upsert:true,cacheControl:"31536000"});
              if(data){ await uploadThumb(path, r.file); const {data:u}=supabase.storage.from("photos").getPublicUrl(path); setEditPhotos(p=>[...p,u.publicUrl]); }
            }catch(e){}
          }}/>}
        {cropIdx!==null && ciPhotos[cropIdx] && <PhotoCropper src={ciPhotos[cropIdx].url} isNative={isNative} onCancel={()=>setCropIdx(null)} onDone={r=>{ setCiPhotos(ps=>ps.map((x,j)=>j===cropIdx?r:x)); setCropIdx(null); }}/>}
        {rallyOpen && createPortal(
          <div style={{position:"fixed",inset:0,zIndex:1001,background:"#fff",display:"flex",flexDirection:"column"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,padding:"calc(env(safe-area-inset-top) + 12px) 12px 10px"}}>
              <button onClick={()=>setRallyOpen(null)} style={{border:"none",background:"transparent",fontSize:26,lineHeight:1,padding:"4px 10px",color:"#1A1A18"}}>‹</button>
              <div style={{minWidth:0}}>
                <div style={{fontSize:17,fontWeight:700,color:"#1A1A18",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{rallyOpen}</div>
                
              </div>
            </div>
            <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch",padding:"4px 12px calc(env(safe-area-inset-bottom) + 24px)"}}>
              {rallyPosts===null && <div style={{textAlign:"center",color:"#616168",marginTop:40,fontSize:13}}>読み込み中…</div>}
              {rallyPosts && rallyPosts.length===0 && <div style={{textAlign:"center",color:"#616168",marginTop:40,fontSize:13}}>まだスタンプがありません</div>}
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:6}}>
                {(rallyPosts||[]).map(x=>{
                  const ph = x.photo_urls && x.photo_urls[0];
                  const sp = x.spot_id ? dbSpots.find(d=>String(d.id)===String(x.spot_id)) : null;
                  return (
                    <div key={x.id} onClick={()=>{ if(sp){ setRallyOpen(null); setSelSpot(sp); setOverlay("detail"); } }}
                      style={{position:"relative",aspectRatio:"1/1",borderRadius:8,overflow:"hidden",background:"#EFEFEF",cursor:sp?"pointer":"default"}}>
                      {ph && <img src={thumb(ph)} onError={thumbErr(ph)} loading="lazy" style={{width:"100%",height:"100%",objectFit:"cover"}}/>}
                      <div style={{position:"absolute",left:0,right:0,bottom:0,padding:"14px 6px 5px",background:ph?"linear-gradient(transparent,rgba(0,0,0,0.55))":"transparent",color:ph?"#fff":"#1A1A18",fontSize:10,fontWeight:700,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{x.spot_name||""}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>, document.body)}
        {celebrate && <CheckinCelebrate data={celebrate} onClose={()=>setCelebrate(null)}/>}
        <div className={`toast ${toastOn?"show":""} ${toast.type} ${(tab==="map"&&selSpot)?"toast-top":""}`}>{toast.msg}</div>
      </div>
      </>
  );
}
