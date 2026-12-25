'use client'
import Map, { useMap, Marker, Source, Layer } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useEffect, useState } from 'react'

function FlyToRegistrar() {
  const { current: map } = useMap();
  useEffect(() => {
    if (!map) return;
    window.__mapboxFlyTo = (lng, lat) => {
      map.flyTo({ center: [lng, lat], zoom: 15 });
    };
  }, [map]);
  return null;
}

// MAPSTART_V1: 最初の表示を、現在地の近くにピンが無いときは引いた表示にする
const km = (a, b) => {
  const R = 6371, rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
const fit = (map, pts, maxZoom) => {
  if (!pts.length) return;
  const lngs = pts.map((p) => p.lng), lats = pts.map((p) => p.lat);
  map.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
    { padding: { top: 90, bottom: 170, left: 50, right: 50 }, maxZoom, duration: 1200 });
};

function FlyToUserLocation({ userLocation, spots }) {
  const { current: map } = useMap();
  const [done, setDone] = useState(false);
  const [waited, setWaited] = useState(false);
  useEffect(() => { const t = setTimeout(() => setWaited(true), 3000); return () => clearTimeout(t); }, []);
  useEffect(() => {
    if (!map || done) return;
    const list = (spots || []).filter((s) => s.lat && s.lng);
    if (userLocation) {
      if (!list.length) return; // ピンの読み込みを待つ
      const near = list
        .map((s) => ({ s, k: km(userLocation, s) }))
        .sort((a, b) => a.k - b.k);
      if (near[0].k <= 3) {
        map.flyTo({ center: [userLocation.lng, userLocation.lat], zoom: 14 });
      } else {
        fit(map, [userLocation, ...near.slice(0, 5).map((x) => x.s)], 14);
      }
      setDone(true);
    } else if (waited && list.length) {
      fit(map, list, 10); // 位置情報が使えない場合は、ピン全体が入る表示
      setDone(true);
    }
  }, [map, userLocation, spots, waited, done]);
  return null;
}

// ROUTE_V1: 現在地からスポットまでのルート線
function RouteLine({ route }) {
  const { current: map } = useMap();
  useEffect(() => {
    if (!map || !route || route.length < 2) return;
    const lngs = route.map((c) => c[0]), lats = route.map((c) => c[1]);
    map.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
      { padding: { top: 90, bottom: 260, left: 50, right: 50 }, maxZoom: 17, duration: 900 });
  }, [map, route]);
  if (!route || route.length < 2) return null;
  const data = { type: "Feature", geometry: { type: "LineString", coordinates: route } };
  return (
    <Source id="route" type="geojson" data={data}>
      <Layer id="route-casing" type="line" layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": "#ffffff", "line-width": 9 }} />
      <Layer id="route-line" type="line" layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": "#E8452A", "line-width": 5 }} />
    </Source>
  );
}

export default function MapView({ children, userLocation, spots, route, onMapClick, onZoomLevel }) { /* MAPCARDS_V1 PINZOOM_V1 */
  /* MAPSTART_V2: 前回の現在地で開く。無ければ日本全体 */
  const [initView] = useState(() => {
    let last = null;
    try { if (typeof window !== "undefined") last = JSON.parse(window.localStorage.getItem("stamps_last_loc") || "null"); } catch (e) {}
    const q = userLocation || last;
    return (q && q.lat && q.lng) ? { longitude: q.lng, latitude: q.lat, zoom: 12 } : { longitude: 137.5, latitude: 37.5, zoom: 4.2 };
  });
  useEffect(() => {
    if (userLocation && userLocation.lat && userLocation.lng) {
      try { window.localStorage.setItem("stamps_last_loc", JSON.stringify({ lat: userLocation.lat, lng: userLocation.lng })); } catch (e) {}
    }
  }, [userLocation]);
  return (
    <Map
      mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
      initialViewState={initView}
      style={{ width: '100%', height: '100%' }}
      onClick={onMapClick}
      onZoom={onZoomLevel ? (e) => onZoomLevel(e.viewState.zoom) : undefined}
      mapStyle="mapbox://styles/kthhtm/cmptvkv4f006501su5hqm3cp2"
    >
      <FlyToRegistrar />
      <FlyToUserLocation userLocation={userLocation} spots={spots} />
      <RouteLine route={route} />
      {userLocation && (
        <Marker longitude={userLocation.lng} latitude={userLocation.lat} anchor="center">
          <div style={{position:'relative',width:20,height:20}}>
            <div style={{position:'absolute',inset:0,borderRadius:'50%',background:'#4285F4',opacity:0.25,animation:'pulse 2s infinite'}}/>
            <div style={{position:'absolute',top:4,left:4,width:12,height:12,borderRadius:'50%',background:'#4285F4',border:'2px solid #fff',boxShadow:'0 0 4px rgba(0,0,0,0.3)'}}/>
          </div>
        </Marker>
      )}
      {children}
    </Map>
  )
}