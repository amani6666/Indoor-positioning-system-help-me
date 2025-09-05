import React, { useEffect, useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'

const defaultIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})
L.Marker.prototype.options.icon = defaultIcon

export default function MapView({ home, directions }) {
  const center = [home.lat, home.lon]

  // Extract possible coordinates from directions payloads to draw a path
  const path = []
  if (Array.isArray(directions)) {
    directions.forEach(d => {
      if (d && typeof d === 'object') {
        if (Array.isArray(d.coords)) {
          d.coords.forEach(c => {
            if (Array.isArray(c) && c.length >= 2) path.push([c[0], c[1]])
          })
        } else if (typeof d.lat === 'number' && typeof d.lon === 'number') {
          path.push([d.lat, d.lon])
        } else if (d.latitude && d.longitude) {
          path.push([Number(d.latitude), Number(d.longitude)])
        }
      }
    })
  }

  return (
    <MapContainer
      center={center}
      zoom={16}
      style={{ height: "100%", width: "100%" }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={center}>
        <Popup>
          <b>Domicile</b><br/>
          {home.name}<br/>
          ({home.lat.toFixed(6)}, {home.lon.toFixed(6)})
        </Popup>
      </Marker>
      {path.length >= 2 && (
        <Polyline positions={path} />
      )}
    </MapContainer>
  )
}
