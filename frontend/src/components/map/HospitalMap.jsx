import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { directionsUrl } from '../../services/hospitals';

// Fix default marker icons under Vite bundling
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const userIcon = L.divIcon({
  className: '',
  html: `<div style="width:18px;height:18px;border-radius:50%;background:#dc2626;border:3px solid white;box-shadow:0 0 0 6px rgba(220,38,38,.25)"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

/**
 * HospitalMap — Leaflet + OpenStreetMap map showing the user position and
 * nearby hospitals with popups + direction links.
 */
export default function HospitalMap({ center, hospitals = [], height = 380 }) {
  if (!center) return null;
  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={13}
      style={{ height, width: '100%' }}
      scrollWheelZoom={false}
      data-lenis-prevent
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[center.lat, center.lng]} icon={userIcon}>
        <Popup>You are here</Popup>
      </Marker>
      <Circle
        center={[center.lat, center.lng]}
        radius={300}
        pathOptions={{ color: '#dc2626', fillColor: '#dc2626', fillOpacity: 0.08, weight: 1 }}
      />
      {hospitals.map((h) => (
        <Marker key={h.id} position={[h.lat, h.lng]}>
          <Popup>
            <strong>{h.name}</strong>
            <br />
            {h.address}
            <br />
            <span style={{ color: '#dc2626', fontWeight: 600 }}>
              {h.distance?.toFixed(1)} km away
            </span>
            <br />
            <a href={directionsUrl(center.lat, center.lng, h.lat, h.lng)} target="_blank" rel="noreferrer">
              Get directions →
            </a>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
