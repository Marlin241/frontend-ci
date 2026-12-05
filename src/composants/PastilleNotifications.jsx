// Pastille du menu (US13) : nombre de notifications non lues de l'étudiant connecté.
// Se met à jour toutes les minutes et dès que la page Notifications en marque comme lues.
import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'

export const EVENEMENT_NOTIFICATIONS = 'biblioticket:notifications'
const RAFRAICHISSEMENT_MS = 60_000

export default function PastilleNotifications({ utilisateur }) {
  const [nonLues, setNonLues] = useState(0)
  const etudiant = utilisateur?.role?.toUpperCase() === 'ETUDIANT'

  const actualiser = useCallback(async () => {
    try {
      const notifications = await api('/api/notifications')
      setNonLues(notifications.filter((n) => !n.lue).length)
    } catch {
      setNonLues(0) // pastille discrète : en cas d'erreur, on n'affiche rien
    }
  }, [])

  useEffect(() => {
    if (!etudiant) {
      setNonLues(0)
      return undefined
    }
    actualiser()
    const minuteur = setInterval(actualiser, RAFRAICHISSEMENT_MS)
    window.addEventListener(EVENEMENT_NOTIFICATIONS, actualiser)
    return () => {
      clearInterval(minuteur)
      window.removeEventListener(EVENEMENT_NOTIFICATIONS, actualiser)
    }
  }, [etudiant, actualiser])

  if (nonLues === 0) return null

  return (
    <span className="pastille" aria-label={`${nonLues} non lue${nonLues > 1 ? 's' : ''}`}>
      {nonLues > 9 ? '9+' : nonLues}
    </span>
  )
}
