import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Bundle Leaflet marker assets via Vite so maps work without external unpkg CDN dependency
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function DistrictMap({ markers = [], center = [17.4, 82.6], zoom = 7, height = '340px' }) {
  const validMarkers = markers.filter((m) => m.coordinates?.lat && m.coordinates?.lng);
  const mapCenter =
    validMarkers.length > 0
      ? [validMarkers[0].coordinates.lat, validMarkers[0].coordinates.lng]
      : center;

  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm">
      <MapContainer center={mapCenter} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validMarkers.map((m) => (
          <Marker key={m.id || m.name} position={[m.coordinates.lat, m.coordinates.lng]}>
            <Popup>
              <div className="text-xs">
                <div className="font-bold text-adminNavy">{m.name}</div>
                <div className="text-slate-600">
                  {m.mandal ? `${m.mandal} Mandal, ` : ''}
                  {m.district}
                </div>
                {m.primaryCrafts?.length > 0 && (
                  <div className="mt-1 text-emerald-700 font-medium">
                    Crafts: {m.primaryCrafts.join(', ')}
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
