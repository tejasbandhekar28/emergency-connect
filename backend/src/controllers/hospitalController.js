const { asyncHandler } = require('../middleware/error');
const { badRequest } = require('../utils/validators');

// Tiny in-memory cache so repeated dashboard loads don't hammer Overpass
const cache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * GET /api/hospitals/nearby?lat=&lng=&radius=
 * Proxies the free OpenStreetMap Overpass API and returns nearby
 * hospitals/clinics sorted by distance.
 */
exports.nearby = asyncHandler(async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const radiusKm = Math.min(Number(req.query.radius) || 5, 20);

  if (Number.isNaN(lat) || Number.isNaN(lng)) throw badRequest('lat and lng are required');

  const key = `${lat.toFixed(3)},${lng.toFixed(3)},${radiusKm}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.time < CACHE_TTL) {
    return res.json({ success: true, hospitals: cached.data, cached: true });
  }

  const radius = radiusKm * 1000;
  const query = `
    [out:json][timeout:20];
    (
      node["amenity"="hospital"](around:${radius},${lat},${lng});
      way["amenity"="hospital"](around:${radius},${lat},${lng});
      node["amenity"="clinic"](around:${radius},${lat},${lng});
    );
    out center 30;
  `;

  const mirrors = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass.osm.ch/api/interpreter'
  ];

  let data = null;
  let success = false;
  let lastError = null;

  for (const mirror of mirrors) {
    try {
      const url = `${mirror}?data=${encodeURIComponent(query)}`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'EmergencyConnect/1.0 (contact: admin@emergencyconnect.app)'
        },
        signal: AbortSignal.timeout(10000)
      });
      if (response.ok) {
        const json = await response.json();
        if (json?.elements && json.elements.length > 0) {
          data = json;
          success = true;
          break;
        } else {
          data = json;
          success = true;
          lastError = `Mirror ${mirror} returned 0 elements`;
        }
      } else {
        lastError = `Status ${response.status} from ${mirror}`;
      }
    } catch (err) {
      lastError = err.message;
    }
  }

  console.log(`[HOSPITAL] Querying hospitals for lat=${lat}, lng=${lng}, radius=${radiusKm}km`);

  if (!success) {
    console.error('All Overpass API mirrors failed:', lastError);
    throw new Error('Overpass API unavailable');
  }

  console.log(`[HOSPITAL] Success using mirror. Found ${data?.elements?.length || 0} elements.`);

  const toRad = (d) => (d * Math.PI) / 180;
  const distanceKm = (aLat, aLng, bLat, bLng) => {
    const dLat = toRad(bLat - aLat);
    const dLon = toRad(bLng - aLng);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  };

  const hospitals = (data.elements || [])
    .map((el) => {
      const hLat = el.lat ?? el.center?.lat;
      const hLng = el.lon ?? el.center?.lon;
      if (!hLat || !hLng) return null;
      return {
        id: el.id,
        name: el.tags?.name || 'Unnamed medical facility',
        lat: hLat,
        lng: hLng,
        address:
          [el.tags?.['addr:street'], el.tags?.['addr:city']].filter(Boolean).join(', ') ||
          'Address not listed on OpenStreetMap',
        phone: el.tags?.phone || el.tags?.['contact:phone'] || null,
        distance: distanceKm(lat, lng, hLat, hLng),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 15);

  console.log(`[HOSPITAL] Returning ${hospitals.length} filtered hospitals.`);
  cache.set(key, { time: Date.now(), data: hospitals });
  res.json({ success: true, hospitals });
});
