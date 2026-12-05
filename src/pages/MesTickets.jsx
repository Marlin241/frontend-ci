import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../api.js'

const statuts = {
  EN_ATTENTE: 'En attente',
  RETIRE: 'Retiré',
  RENDU: 'Rendu',
  ANNULE: 'Annulé',
  EXPIRE: 'Expiré',
}

export default function MesTickets() {
  const [tickets, setTickets] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [annulation, setAnnulation] = useState('')
  const [erreurAnnulation, setErreurAnnulation] = useState('')
  const [horloge, setHorloge] = useState(Date.now())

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

  useEffect(() => {
    const intervalle = setInterval(() => {
      setHorloge(Date.now())
    }, 60000)

    return () => clearInterval(intervalle)
  }, [])

  function formaterDate(date) {
    if (!date) return 'Non renseignée'
    return new Date(date).toLocaleString('fr-FR')
  }

  function tempsRestant(date) {
    if (!date) return 'Non renseigné'

    const difference = new Date(date).getTime() - horloge

    if (difference <= 0) return 'Expiré'

    const jours = Math.floor(difference / 86400000)
    const heures = Math.floor((difference % 86400000) / 3600000)
    const minutes = Math.floor((difference % 3600000) / 60000)

    if (jours > 0) return `${jours} jour(s) et ${heures} h`
    if (heures > 0) return `${heures} h et ${minutes} min`

    return `${minutes} minute(s)`
  }

  async function annulerTicket(ticket) {
    const confirmation = window.confirm(
      `Voulez-vous vraiment annuler le ticket ${ticket.code} ?`
    )

    if (!confirmation) return

    setAnnulation(ticket.code)
    setErreurAnnulation('')

    try {
      await api(
        `/api/tickets/${encodeURIComponent(ticket.code)}/annuler`,
        { method: 'PATCH' }
      )

      setTickets((anciens) =>
        anciens.map((element) =>
          element.code === ticket.code
            ? { ...element, statut: 'ANNULE' }
            : element
        )
      )
    } catch (err) {
      setErreurAnnulation(err.message)
    } finally {
      setAnnulation('')
    }
  }

  return (
    <section className="mes-tickets">
      <div className="entete-tickets">
        <h1>Mes tickets</h1>
        <p>Retrouvez vos réservations et vos tickets de retrait.</p>
      </div>

      {chargement && <p>Chargement de vos tickets...</p>}

      {erreur && (
        <p className="etat-erreur" role="alert">
          {erreur}
        </p>
      )}

      {erreurAnnulation && (
        <p className="etat-erreur" role="alert">
          {erreurAnnulation}
        </p>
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

                    <span
                      className={`badge-statut ${ticket.statut
                        .toLowerCase()
                        .replaceAll('_', '-')}`}
                    >
                      {statuts[ticket.statut] ?? ticket.statut}
                    </span>
                  </div>

                  <div className="ticket-code">
                    <span>CODE DU TICKET</span>
                    <strong>{ticket.code}</strong>
                  </div>

                  <div className="ticket-qr">
                    <p>QR code du ticket</p>
                    <QRCodeSVG value={ticket.code} size={130} />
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

                    {ticket.statut === 'EN_ATTENTE' && (
                      <p className="temps-restant">
                        <strong>Temps restant</strong>
                        <span>{tempsRestant(ticket.date_expiration)}</span>
                      </p>
                    )}

                    <p>
                      <strong>Date de retrait</strong>
                      <span>{formaterDate(ticket.date_retrait)}</span>
                    </p>

                    <p>
                      <strong>Retour prévu</strong>
                      <span>{formaterDate(ticket.date_retour_prevue)}</span>
                    </p>
                  </div>

                  {ticket.statut === 'EN_ATTENTE' && (
                    <button
                      type="button"
                      className="bouton-annuler"
                      onClick={() => annulerTicket(ticket)}
                      disabled={annulation === ticket.code}
                    >
                      {annulation === ticket.code
                        ? 'Annulation...'
                        : 'Annuler la réservation'}
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}