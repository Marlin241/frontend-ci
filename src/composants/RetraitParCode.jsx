import { useEffect, useState } from 'react'
import { api } from '../api.js'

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

// Guichet du bibliothécaire : saisie du code d'un ticket, puis retrait ou retour (US06, US08).
// ticketModifie : ticket changé depuis le tableau du jour ; onModification : prévient ce tableau.
export default function RetraitParCode({ ticketModifie, onModification }) {
  const [saisie, setSaisie] = useState('')
  const [ticket, setTicket] = useState(null)
  const [erreur, setErreur] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [enCours, setEnCours] = useState(false)

  useEffect(() => {
    if (!ticketModifie) return
    setTicket((affiche) => (affiche?.code === ticketModifie.code ? ticketModifie : affiche))
  }, [ticketModifie])

  async function rechercher(e) {
    e.preventDefault()
    setErreur('')
    setConfirmation('')
    setTicket(null)

    const code = saisie.trim().toUpperCase()
    if (!code) {
      setErreur('Saisissez le code du ticket.')
      return
    }

    setEnCours(true)
    try {
      setTicket(await api(`/api/tickets/${encodeURIComponent(code)}`))
    } catch (err) {
      setErreur(err.message)
    } finally {
      setEnCours(false)
    }
  }

  async function agir(action) {
    setErreur('')
    setConfirmation('')
    setEnCours(true)
    try {
      const resultat = await api(`/api/tickets/${encodeURIComponent(ticket.code)}/${action}`, {
        method: 'PATCH',
      })
      setTicket(resultat)
      onModification?.(resultat)
      setConfirmation(
        action === 'valider'
          ? `Le retrait du ticket ${resultat.code} a été validé.`
          : `Le retour du ticket ${resultat.code} a été enregistré.`,
      )
    } catch (err) {
      setErreur(err.message)
    } finally {
      setEnCours(false)
    }
  }

  return (
    <section className="retrait-code" aria-labelledby="titre-retrait">
      <h2 id="titre-retrait">Retrait et retour par code</h2>

      <form className="retrait-formulaire" onSubmit={rechercher} noValidate>
        <label>
          Code du ticket
          <input
            value={saisie}
            onChange={(e) => setSaisie(e.target.value)}
            placeholder="BIB-2026-AB2345"
            autoComplete="off"
          />
        </label>
        <button type="submit" disabled={enCours}>Rechercher</button>
      </form>

      {erreur && <p className="etat-erreur" role="alert">{erreur}</p>}
      {confirmation && <p className="etat" role="status">{confirmation}</p>}

      {ticket && (
        <div className="retrait-ticket">
          <dl>
            <dt>Ticket</dt>
            <dd>{ticket.code}</dd>
            <dt>Étudiant</dt>
            <dd>
              {ticket.etudiant.prenom} {ticket.etudiant.nom}
              <span className="guichet-sous-texte">{ticket.etudiant.numero_carte}</span>
            </dd>
            <dt>Livre</dt>
            <dd>
              {ticket.livre.titre}
              <span className="guichet-sous-texte">{ticket.livre.auteur}</span>
            </dd>
            <dt>Exemplaire</dt>
            <dd>{ticket.code_inventaire}</dd>
            <dt>Réservation (UTC)</dt>
            <dd>{dateUtc(ticket.date_reservation)}</dd>
            {ticket.date_retour_prevue && (
              <>
                <dt>Retour prévu (UTC)</dt>
                <dd>{dateUtc(ticket.date_retour_prevue)}</dd>
              </>
            )}
            <dt>Statut</dt>
            <dd><span className="retrait-statut">{libellesStatut[ticket.statut] ?? ticket.statut}</span></dd>
          </dl>

          {ticket.statut === 'EN_ATTENTE' && (
            <button type="button" disabled={enCours} onClick={() => agir('valider')}>
              Valider le retrait
            </button>
          )}
          {ticket.statut === 'RETIRE' && (
            <button type="button" disabled={enCours} onClick={() => agir('retour')}>
              Enregistrer le retour
            </button>
          )}
          {ticket.statut !== 'EN_ATTENTE' && ticket.statut !== 'RETIRE' && (
            <p className="discret">Aucune action possible pour ce ticket.</p>
          )}
        </div>
      )}
    </section>
  )
}