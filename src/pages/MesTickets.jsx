import { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function MesTickets() {
  const [tickets, setTickets] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    let actif = true

    async function chargerTickets() {
      try {
        const resultat = await api('/api/tickets/moi')

        if (actif) setTickets(resultat)
      } catch (err) {
        if (actif) setErreur(err.message)
      } finally {
        if (actif) setChargement(false)
      }
    }

    chargerTickets()

    return () => {
      actif = false
    }
  }, [])

  function formaterDate(date) {
    if (!date) return 'Non renseignée'
    return new Date(date).toLocaleString('fr-FR')
  }

  function classeStatut(statut) {
    return statut.toLowerCase().replaceAll('_', '-')
  }

  return (
    <section className="mes-tickets">
      <div className="entete-tickets">
        <h1>Mes tickets</h1>
        <p>Retrouvez vos réservations et vos tickets de retrait.</p>
      </div>

      {chargement && <p>Chargement de vos tickets...</p>}

      {erreur && (
        <p className="etat-erreur" role="alert">{erreur}</p>
      )}

      {!chargement && !erreur && (
        <>
          <p className="nombre-tickets">
            {tickets.length} ticket(s)
          </p>

          {tickets.length === 0 ? (
            <p>Vous n'avez pas encore de réservation.</p>
          ) : (
            <div className="grille-tickets">
              {tickets.map((ticket) => (
                <article className="carte-ticket" key={ticket.code}>
                  <div className="ticket-entete">
                    <div>
                      <h2>{ticket.livre.titre}</h2>
                      <p>Auteur : {ticket.livre.auteur}</p>
                    </div>

                    <span className={`badge-statut ${classeStatut(ticket.statut)}`}>
                      {ticket.statut}
                    </span>
                  </div>

                  <div className="ticket-code">
                    <span>CODE DU TICKET</span>
                    <strong>{ticket.code}</strong>
                  </div>

                  <p>
                    <strong>Code inventaire :</strong>{' '}
                    {ticket.code_inventaire}
                  </p>

                  <div className="ticket-dates">
                    <p>
                      <strong>Réservation</strong>
                      <span>{formaterDate(ticket.date_reservation)}</span>
                    </p>

                    <p>
                      <strong>Expiration</strong>
                      <span>{formaterDate(ticket.date_expiration)}</span>
                    </p>

                    <p>
                      <strong>Date de retrait</strong>
                      <span>{formaterDate(ticket.date_retrait)}</span>
                    </p>

                    <p>
                      <strong>Retour prévu</strong>
                      <span>{formaterDate(ticket.date_retour_prevue)}</span>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}