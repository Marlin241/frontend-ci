import { useEffect, useState } from 'react'
import { api } from '../api.js'
import RetraitParCode from '../composants/RetraitParCode.jsx'

const libellesStatut = {
  EN_ATTENTE: 'En attente',
  RETIRE: 'Retiré',
  RENDU: 'Rendu',
  ANNULE: 'Annulé',
  EXPIRE: 'Expiré',
}

function dateUtc(valeur) {
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(valeur))
}

export default function Guichet() {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [tickets, setTickets] = useState([])
  const [chargement, setChargement] = useState(true)
  const [actionEnCours, setActionEnCours] = useState(null)
  const [erreur, setErreur] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [ticketModifie, setTicketModifie] = useState(null)

  function remplacerDansTableau(resultat) {
    setTickets((precedents) =>
      precedents.map((element) => (element.code === resultat.code ? resultat : element)),
    )
  }

  useEffect(() => {
    let actif = true
    setTickets([])
    setErreur('')
    setConfirmation('')

    if (!date) {
      setChargement(false)
      return () => {
        actif = false
      }
    }

    setChargement(true)
    api(`/api/tickets?date=${encodeURIComponent(date)}`)
      .then((resultat) => {
        if (actif) setTickets(resultat)
      })
      .catch((err) => {
        if (actif) setErreur(err.message)
      })
      .finally(() => {
        if (actif) setChargement(false)
      })

    return () => {
      actif = false
    }
  }, [date])

  async function effectuerAction(ticket) {
    const action = ticket.statut === 'EN_ATTENTE' ? 'valider' : 'retour'
    setActionEnCours(ticket.code)
    setErreur('')
    setConfirmation('')
    try {
      const resultat = await api(`/api/tickets/${encodeURIComponent(ticket.code)}/${action}`, {
        method: 'PATCH',
      })
      remplacerDansTableau(resultat)
      setTicketModifie(resultat)
      setConfirmation(
        action === 'valider'
          ? `Le retrait du ticket ${ticket.code} a été validé.`
          : `Le retour du ticket ${ticket.code} a été enregistré.`,
      )
    } catch (err) {
      setErreur(err.message)
    } finally {
      setActionEnCours(null)
    }
  }

  return (
    <section className="guichet">
      <div className="guichet-entete">
        <div>
          <h1>Guichet</h1>
          <p className="discret">Consultez les réservations et gérez les retraits et retours.</p>
        </div>
        <label className="guichet-date">
          Date des réservations
          <input
            type="date"
            aria-label="Date des réservations"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
      </div>

      <RetraitParCode ticketModifie={ticketModifie} onModification={remplacerDansTableau} />

      {chargement && <p role="status">Chargement des tickets…</p>}
      {erreur && <p className="etat-erreur" role="alert">{erreur}</p>}
      {confirmation && <p className="etat" role="status">{confirmation}</p>}
      {!chargement && !erreur && !tickets.length && (
        <p role="status">Aucun ticket pour cette date.</p>
      )}

      {!chargement && tickets.length > 0 && (
        <div className="guichet-tableau-defilement">
          <table className="guichet-tableau">
            <thead>
              <tr>
                <th scope="col">Ticket</th>
                <th scope="col">Étudiant</th>
                <th scope="col">Livre</th>
                <th scope="col">Exemplaire</th>
                <th scope="col">Réservation (UTC)</th>
                <th scope="col">Statut</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.code}>
                  <td>{ticket.code}</td>
                  <td>
                    {ticket.etudiant.prenom} {ticket.etudiant.nom}
                    <span className="guichet-sous-texte">{ticket.etudiant.numero_carte}</span>
                  </td>
                  <td>
                    {ticket.livre.titre}
                    <span className="guichet-sous-texte">{ticket.livre.auteur}</span>
                  </td>
                  <td>{ticket.code_inventaire}</td>
                  <td>{dateUtc(ticket.date_reservation)}</td>
                  <td>{libellesStatut[ticket.statut] ?? ticket.statut}</td>
                  <td>
                    {ticket.statut === 'EN_ATTENTE' || ticket.statut === 'RETIRE' ? (
                      <button
                        type="button"
                        disabled={actionEnCours !== null}
                        onClick={() => effectuerAction(ticket)}
                      >
                        {actionEnCours === ticket.code
                          ? 'En cours…'
                          : ticket.statut === 'EN_ATTENTE'
                            ? 'Valider le retrait'
                            : 'Enregistrer le retour'}
                      </button>
                    ) : (
                      <span className="discret">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
