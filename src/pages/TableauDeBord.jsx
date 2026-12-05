// Tableau de bord (US12) : indicateurs clés et livres les plus demandés.
// Réservé au rôle ADMIN : le backend répond 401 ou 403 sinon.
import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'

const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })

const INDICATEURS = [
  { cle: 'livres', libelle: 'Livres au catalogue' },
  { cle: 'exemplaires', libelle: 'Exemplaires' },
  { cle: 'exemplaires_disponibles', libelle: 'Exemplaires disponibles' },
  { cle: 'exemplaires_reserves', libelle: 'Exemplaires réservés' },
  { cle: 'exemplaires_empruntes', libelle: 'Exemplaires empruntés' },
  { cle: 'tickets_du_jour', libelle: 'Tickets du jour' },
  { cle: 'tickets_en_attente', libelle: 'Tickets en attente de retrait' },
  { cle: 'reservations', libelle: 'Réservations au total' },
  { cle: 'taux_retrait', libelle: 'Taux de retrait', unite: ' %' },
]

function messageAcces(erreur) {
  if (erreur.statut === 401) return 'Connectez-vous avec un compte administrateur.'
  if (erreur.statut === 403) return 'Cette page est réservée à l’administrateur.'
  return erreur.message
}

export default function TableauDeBord() {
  const [stats, setStats] = useState(null)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(true)

  const charger = useCallback(async () => {
    setChargement(true)
    setErreur('')
    try {
      setStats(await api('/api/stats'))
    } catch (err) {
      setErreur(messageAcces(err))
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    charger()
  }, [charger])

  const demandes = stats?.livres_plus_demandes ?? []
  const maximum = Math.max(1, ...demandes.map((livre) => livre.reservations))

  return (
    <section className="tableau-de-bord">
      <div className="guichet-entete">
        <div>
          <h1>Tableau de bord</h1>
          <p className="discret">Les chiffres clés de la bibliothèque.</p>
        </div>
        <button type="button" disabled={chargement} onClick={charger}>
          {chargement ? 'Chargement…' : 'Actualiser'}
        </button>
      </div>

      {erreur && <p className="etat-erreur" role="alert">{erreur}</p>}
      {chargement && !stats && !erreur && <p className="etat">Chargement des statistiques…</p>}

      {stats && (
        <>
          <dl className="indicateurs">
            {INDICATEURS.map(({ cle, libelle, unite = '' }) => (
              <div key={cle}>
                <dt>{libelle}</dt>
                <dd>{nombre.format(stats[cle])}{unite}</dd>
              </div>
            ))}
          </dl>

          <section className="admin-bloc" aria-labelledby="titre-demandes">
            <h2 id="titre-demandes">Livres les plus demandés</h2>
            {demandes.length === 0 ? (
              <p className="discret">Aucune réservation pour le moment.</p>
            ) : (
              <ol className="classement">
                {demandes.map((livre) => (
                  <li key={livre.livre_id}>
                    <div>
                      {livre.titre}
                      <span className="guichet-sous-texte">{livre.auteur}</span>
                    </div>
                    <div className="classement-barre" aria-hidden="true">
                      <span style={{ width: `${(100 * livre.reservations) / maximum}%` }} />
                    </div>
                    <strong>
                      {livre.reservations} {livre.reservations > 1 ? 'réservations' : 'réservation'}
                    </strong>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </>
      )}
    </section>
  )
}