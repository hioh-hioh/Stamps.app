export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat"));
  const lng = parseFloat(searchParams.get("lng"));
  const key = process.env.NEXT_PUBLIC_GOOGLE_PLACES_KEY;
  if (isNaN(lat) || isNaN(lng)) return Response.json({ places: [] });

  const base = {
    maxResultCount: 20,
    rankPreference: "DISTANCE",
    languageCode: "ja",
    regionCode: "JP",
    locationRestriction: { circle: { center: { latitude: lat, longitude: lng }, radius: 1500.0 } },
  };
  const types = ["train_station", "subway_station", "tourist_attraction", "museum", "shopping_mall", "park", "department_store", "city_hall", "post_office", "library", "aquarium", "zoo", "amusement_park", "art_gallery"];
  const call = (body) => fetch("https://places.googleapis.com/v1/places:searchNearby", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location",
    },
    body: JSON.stringify(body),
  });
  let res = await call({ ...base, includedTypes: types });
  if (!res.ok) res = await call(base);
  const data = await res.json();
  const places = (data.places || []).map(p => ({
    place_id: p.id,
    name: p.displayName?.text || "",
    address: (p.formattedAddress || "").replace(/^日本、(〒[0-9-]+\s*)?/, ""),
    lat: p.location?.latitude,
    lng: p.location?.longitude,
  })).filter(p => p.place_id && p.name);
  return Response.json({ places });
}
