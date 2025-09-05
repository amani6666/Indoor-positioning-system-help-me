import React, { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useWS } from './ws.js'

// Coordonnées initiales si ESP32 n'a pas encore envoyé
const HOME = { lat: 35.68681, lon: 10.08433, name: "Position ESP32" }

export default function App() {
  const [address, setAddress] = useState(null)
  const [lastAlert, setLastAlert] = useState(null) // Dernière alerte reçue
  const [logs, setLogs] = useState([])
  const [positions, setPositions] = useState([]) // Historique des positions

  const { status, lastMessage } = useWS("ws://10.176.90.80:8080")
  const mapRef = useRef()

  // Gestion messages WebSocket
  useEffect(() => {
    if (!lastMessage) return
    setLogs(prev => [lastMessage, ...prev].slice(0, 200)) // on garde les 200 derniers logs

    try {
      const parsed = JSON.parse(lastMessage.data)

      // 🚨 Si c'est une alerte (bouton appuyé)
      if (parsed.alert) {
        setLastAlert(parsed)
      }

      // ✅ Si c'est une position normale, on l'ajoute au tracé
      if (parsed.lat && parsed.lon) {
        setPositions(prev => [[parsed.lat, parsed.lon], ...prev].slice(0, 100))
        if (mapRef.current) {
          mapRef.current.setView([parsed.lat, parsed.lon], 16)
        }
      }

    } catch (e) {
      console.error("Erreur JSON", e)
    }
  }, [lastMessage])

  // Reverse geocode pour la dernière alerte
  useEffect(() => {
    if (!lastAlert) return
    const { lat, lon } = lastAlert
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
    fetch(url, { headers: { 'Accept': 'application/json', 'User-Agent': 'esp32-map-dashboard/1.0' } })
      .then(r => r.json())
      .then(data => setAddress(data))
      .catch(() => setAddress(null))
  }, [lastAlert])

  const currentLat = positions[0]?.[0] || HOME.lat
  const currentLon = positions[0]?.[1] || HOME.lon

  // Icône ESP32
  const espIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/616/616408.png',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
  })

  return (
    <div className="app-shell" style={{ display: 'flex', height: '100vh' }}>
      <MapContainer center={[currentLat, currentLon]} zoom={16} style={{ flex: 1 }} whenCreated={map => { mapRef.current = map }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {positions.length > 1 && <Polyline positions={positions} color="red" />}
        <Marker position={[currentLat, currentLon]} icon={espIcon}>
          <Popup>
            Dernière position ESP32<br />Lat: {currentLat}<br />Lon: {currentLon}
          </Popup>
        </Marker>
      </MapContainer>

      <aside className="panel" style={{ width: 300, padding: 10 }}>
        <h2>Localisation</h2>
        <div>
          <span className="badge">Lat: {currentLat}</span>
          <span className="badge">Lon: {currentLon}</span>
        </div>
        <p className="addr">{HOME.name}</p>
        <p>
        {address?.display_name
        ? <span>{address.display_name}</span>
        :<span>Kairouan Nord, Sahabi 2, Rue Zaher Al Aslami</span>}
        </p>


        <h3>WebSocket</h3>
        <p>État: <span className={"ws-status " + (status === 'open' ? 'ok' : 'ko')}>{status}</span></p>

        <h3>Dernière alerte ESP32</h3>
        {lastAlert ? (
          <div style={{ border: "1px solid red", padding: 10, borderRadius: 8 }}>
            <p><strong>🚨 Personne en danger !</strong></p>
            <p>Etage : {lastAlert.etage}</p>
            <p>Pas depuis départ : {lastAlert.steps}</p>
            <p>Direction : {lastAlert.yaw?.toFixed(1)}°</p>
            <p>🌍 <a href={`https://maps.google.com/?q=${lastAlert.lat},${lastAlert.lon}`} target="_blank">Google Maps</a></p>
          </div>
        ) : (
          <p className="hint">Aucune alerte reçue pour l'instant.</p>
        )}

        <h3>Logs (WS brut)</h3>
        <div style={{ maxHeight: 200, overflowY: 'auto' }}>
          {logs.map((m, i) => (
            <div key={i} style={{ fontFamily: 'monospace', fontSize: 12, marginBottom: 6 }}>
              {m.data}
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}

