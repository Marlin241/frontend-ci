import { useParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api } from '../api.js'
import FileAttente from '../composants/FileAttente.jsx'

export default function FicheLivre() {
  const { id } = useParams()

  const [livre, setLivre] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [reservationEnCours, setReservationEnCours] = useState(false)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let actif = true

    async function chargerLivre() {
      setChargement(true)
      setErreur('')

      try {
        const resultat = await api(`/api/livres/${id}`)

        if (actif) {
          setLivre(resultat)
        }
      } catch (err) {
        if (actif) {
          setErreur(err.message)
        }
      } finally {
        if (actif) {
          setChargement(false)
        }
      }
    }

    chargerLivre()

    return () => {
      actif = false
    }
  }, [id])

  async function reserverLivre() {
    setReservationEnCours(true)
    setMessage('')

    try {
     await api('/api/tickets', {
  method: 'POST',
  corps: { livre_id: livre.id },
})

// Recharger les informations du livre après réservation
const livreActualise = await api(`/api/livres/${livre.id}`)
setLivre(livreActualise)

setMessage('Votre demande de réservation a été envoyée !')
    } catch (err) {
      setMessage(err.message)
    } finally {
      setReservationEnCours(false)
    }
  }

  if (chargement) {
    return <p>Chargement du livre...</p>
  }

  if (erreur || !livre) {
    return (
      <section>
        <h1>Livre introuvable</h1>
        <p className="etat-erreur">{erreur}</p>
        <Link to="/">Retour au catalogue</Link>
      </section>
    )
  }

  return (
    <section className="fiche-livre">
      <Link to="/">← Retour au catalogue</Link>

      <h1>{livre.titre}</h1>

      <p>Auteur : {livre.auteur}</p>
      <p>Catégorie : {livre.categorie}</p>
      <p>Année : {livre.annee ?? 'Non renseignée'}</p>

      {livre.editeur && <p>Éditeur : {livre.editeur}</p>}
      {livre.isbn && <p>ISBN : {livre.isbn}</p>}
      {livre.description && <p>{livre.description}</p>}

      <p>
        Disponibilité :{' '}
        {livre.exemplaires_disponibles > 0
          ? 'Disponible'
          : 'Indisponible'}
      </p>

      <p>
        {livre.exemplaires_disponibles} exemplaire(s) disponible(s)
      </p>

      {livre.exemplaires_disponibles > 0 ? (
        <button
          onClick={reserverLivre}
          disabled={reservationEnCours}
        >
          {reservationEnCours
            ? 'Réservation en cours...'
            : 'Réserver ce livre'}
        </button>
      ) : (
        <FileAttente livreId={livre.id} />
      )}

      {message && <p className="etat">{message}</p>}
    </section>
  )
}