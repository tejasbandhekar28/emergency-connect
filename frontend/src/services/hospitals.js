import api from './api';
import axios from 'axios';
import { distanceKm } from '../utils/helpers';

/**
 * Fetch nearby hospitals.
 * Primary source: our backend (which proxies/caches Overpass).
 * Fallback: query the public Overpass API (OpenStreetMap) directly.
 */
export async function fetchNearbyHospitals(lat, lng, radiusKm = 5) {
  try {
    const { data } = await api.get('/hospitals/nearby', {
      params: { lat, lng, radius: radiusKm },
    });
    return data.hospitals;
  } catch {
    return fetchFromOverpass(lat, lng, radiusKm);
  }
}

async function fetchFromOverpass(lat, lng, radiusKm) {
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
  const { data } = await axios.post(
    'https://overpass-api.de/api/interpreter',
    query,
    { headers: { 'Content-Type': 'text/plain' }, timeout: 25000 }
  );

  return (data.elements || [])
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
}

/** Build an OpenStreetMap directions URL. */
export const directionsUrl = (fromLat, fromLng, toLat, toLng) =>
  `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${fromLat}%2C${fromLng}%3B${toLat}%2C${toLng}`;

/** Build a simple map link for a point. */
export const mapUrl = (lat, lng) =>
  `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`;
