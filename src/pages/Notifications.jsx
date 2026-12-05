// Notifications de l'étudiant (US13), créées par la file d'attente quand un ticket lui est attribué.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { EVENEMENT_NOTIFICATIONS } from '../composants/PastilleNotifications.jsx'

function dateUtc(valeur) {
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(valeur))
}

function messageErreur(erreur) {
  if (erreur.statut === 401) return 'Connectez-vous pour voir vos notifications.'
  if (erreur.statut === 403) return 'Les notifications sont réservées aux étudiants.'
  return erreur.message
}

const prevenirLeMenu = () => window.dispatchEvent(new Event(EVENEMENT_NOTIFICATIONS))

export default function Notifications() {
  const [notifications, setNotifications] = useState(null)
  const [erreur, setErreur] = useState('')
  const [enCours, setEnCours] = useState(false)

  useEffect(() => {
    api('/api/notifications')
      .then(setNotifications)
      .catch((e) => setErreur(messageErreur(e)))
  }, [])

  async function marquerLues(aMarquer) {
    setEnCours(true)
    setErreur('')
    try {
      const modifiees = await Promise.all(
        aMarquer.map((n) => api(`/api/notifications/${n.id}/lue`, { method: 'PATCH' })),
      )
      const parId = new Map(modifiees.map((n) => [n.id, n]))
      setNotifications((liste) => liste.map((n) => parId.get(n.id) ?? n))
      prevenirLeMenu()
    } catch (e) {
      setErreur(messageErreur(e))
    } finally {
      setEnCours(false)
    }
  }

  const nonLues = notifications?.filter((n) => !n.lue) ?? []

  return (
    <section className="notifications">
      <div className="notifications-entete">
        <div>
          <h1>Notifications</h1>
          <p className="discret">
            {nonLues.length > 0
              ? `${nonLues.length} message${nonLues.length > 1 ? 's' : ''} non lu${nonLues.length > 1 ? 's' : ''}.`
              : 'Vos messages de la bibliothèque.'}
          </p>
        </div>
        {nonLues.length > 1 && (
          <button type="button" className="secondaire" onClick={() => marquerLues(nonLues)} disabled={enCours}>
            Tout marquer comme lu
          </button>
        )}
      </div>

      {erreur && <p className="etat-erreur" role="alert">{erreur}</p>}
      {notifications === null && !erreur && <p className="discret">Chargement…</p>}
      {notifications?.length === 0 && (
        <p className="discret">
          Aucune notification. Vous serez prévenu ici quand un livre de votre file d'attente vous sera attribué.
        </p>
      )}

      {notifications?.length > 0 && (
        <ul className="notifications-liste">
          {notifications.map((n) => (
            <li key={n.id} className={n.lue ? 'notification' : 'notification non-lue'}>
              <div className="notification-texte">
                {!n.lue && <span className="sr-only">Non lue : </span>}
                <p>{n.message}</p>
                <p className="discret notification-date">
                  {dateUtc(n.date_creation)}
                  {n.ticket_code && (
                    <> · ticket <Link to="/mes-tickets">{n.ticket_code}</Link></>
                  )}
                </p>
              </div>
              {!n.lue && (
                <button type="button" className="secondaire" onClick={() => marquerLues([n])} disabled={enCours}>
                  Marquer comme lue
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
