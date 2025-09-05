// ws.js
import { useEffect, useRef, useState } from 'react'

export function useWS(url) {
  const [status, setStatus] = useState('closed')
  const [lastMessage, setLastMessage] = useState(null)
  const [address, setAddress] = useState('Adresse complète en cours de récupération…')
  const wsRef = useRef(null)

  useEffect(() => {
    if (!url) { 
      setStatus('disabled'); 
      return 
    }
    let ws

    const connect = () => {
      ws = new WebSocket(url)
      wsRef.current = ws
      setStatus('connecting')

      ws.onopen = () => setStatus('open')

      ws.onmessage = async (ev) => {
        setLastMessage(ev)
        try {
          const data = JSON.parse(ev.data)
          if(data.lat && data.lon) {
            // Géocodage inverse via Nominatim
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${data.lat}&lon=${data.lon}`, {
              headers: { 'User-Agent': 'iRescue-Web/1.0' }
            })
            const json = await res.json()
            setAddress(json.display_name || 'Adresse inconnue')
          }
        } catch(e) {
          console.error('Erreur traitement WS ou géocodage:', e)
          setAddress('Adresse inconnue')
        }
      }

      ws.onerror = () => setStatus('error')

      ws.onclose = () => {
        setStatus('closed')
        // reconnect automatique après 2s
        setTimeout(connect, 2000)
      }
    }

    connect()
    return () => { ws && ws.close() }
  }, [url])

  return { status, lastMessage, address, send: (d) => wsRef.current?.send(d) }
}

