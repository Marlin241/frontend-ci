import { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function EtatService() {
  const [etat, setEtat] = useState({ texte: 'Vérification du service…' })

  useEffect(() => {
    api('/health')
      .then((r) => setEtat({ ok: true, texte: `Service en ligne · version ${r.version}` }))
      .catch(() => setEtat({ ok: false, texte: 'Service momentanément indisponible' }))
  }, [])

  return (
    <p className={`etat ${etat.ok === false ? 'etat-erreur' : ''}`} role="status">
      {etat.texte}
    </p>
  )
}
