import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'

const libellesStatut = {
  DISPONIBLE: 'Disponible',
  RESERVE: 'Réservé',
  EMPRUNTE: 'Emprunté',
  INDISPONIBLE: 'Retiré',
}

// Exemplaires d'un livre : liste, ajout et retrait (US07).
export default function ExemplairesLivre({ livre, onChange, onFermer }) {
  const [exemplaires, setExemplaires] = useState([])
  const [chargement, setChargement] = useState(true)
  const [code, setCode] = useState('')
  const [erreur, setErreur] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [enCours, setEnCours] = useState(false)

  const charger = useCallback(async () => {
    try {
      const detail = await api(`/api/livres/${livre.id}`)
      setExemplaires(detail.exemplaires)
    } catch (err) {
      setErreur(err.message)
    } finally {
      setChargement(false)
    }
  }, [livre.id])

  useEffect(() => {
    charger()
  }, [charger])

  async function executer(action, message) {
    setErreur('')
    setConfirmation('')
    setEnCours(true)
    try {
      await action()
      setConfirmation(message)
      await charger()
      onChange()
    } catch (err) {
      setErreur(err.message)
    } finally {
      setEnCours(false)
    }
  }

  function ajouter(e) {
    e.preventDefault()
    const valeur = code.trim()
    if (!valeur) {
      setErreur('Saisissez le code d’inventaire.')
      return
    }
    executer(async () => {
      await api(`/api/livres/${livre.id}/exemplaires`, {
        method: 'POST',
        corps: { code_inventaire: valeur },
      })
      setCode('')
    }, `L’exemplaire ${valeur} a été ajouté.`)
  }

  function retirer(exemplaire) {
    executer(
      () => api(`/api/exemplaires/${exemplaire.id}`, { method: 'PATCH', corps: { retirer: true } }),
      `L’exemplaire ${exemplaire.code_inventaire} a été retiré.`,
    )
  }

  return (
    <section className="carte-gestion" aria-label={`Exemplaires de ${livre.titre}`}>
      <div className="carte-entete">
        <h2>Exemplaires — {livre.titre}</h2>
        <button type="button" className="secondaire" onClick={onFermer}>Fermer</button>
      </div>

      <form className="retrait-formulaire" onSubmit={ajouter} noValidate>
        <label>
          Code d’inventaire
          <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={40} autoComplete="off" />
        </label>
        <button type="submit" disabled={enCours}>Ajouter l’exemplaire</button>
      </form>

      {erreur && <p className="etat-erreur" role="alert">{erreur}</p>}
      {confirmation && <p className="etat" role="status">{confirmation}</p>}

      {chargement && <p className="etat">Chargement des exemplaires…</p>}
      {!chargement && exemplaires.length === 0 && (
        <p className="discret">Aucun exemplaire pour ce livre.</p>
      )}
      {exemplaires.length > 0 && (
        <ul className="exemplaires-liste">
          {exemplaires.map((exemplaire) => (
            <li key={exemplaire.id}>
              <span>{exemplaire.code_inventaire}</span>
              <span className="retrait-statut">{libellesStatut[exemplaire.statut] ?? exemplaire.statut}</span>
              {exemplaire.statut === 'DISPONIBLE' && (
                <button
                  type="button"
                  className="danger"
                  disabled={enCours}
                  aria-label={`Retirer l’exemplaire ${exemplaire.code_inventaire}`}
                  onClick={() => retirer(exemplaire)}
                >
                  Retirer
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}