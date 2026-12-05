import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../api.js'
import ExemplairesLivre from '../composants/ExemplairesLivre.jsx'
import FormulaireLivre from '../composants/FormulaireLivre.jsx'

export default function GestionCatalogue() {
  const [livres, setLivres] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [formulaire, setFormulaire] = useState(null) // null, ou { livre } (livre = null pour un ajout)
  const [exemplairesDe, setExemplairesDe] = useState(null)
  const [aRetirer, setARetirer] = useState(null)
  const [enCours, setEnCours] = useState(false)

  const panneau = useRef(null)

  // Le formulaire et les exemplaires s'ouvrent au-dessus du tableau : on les amène à l'écran.
  useEffect(() => {
    if (formulaire || exemplairesDe) panneau.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [formulaire, exemplairesDe])

  const charger = useCallback(async () => {
    try {
      setLivres(await api('/api/livres'))
    } catch (err) {
      setErreur(err.message)
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    charger()
  }, [charger])

  function reinitialiser() {
    setErreur('')
    setConfirmation('')
    setARetirer(null)
  }

  function ajouter() {
    reinitialiser()
    setExemplairesDe(null)
    setFormulaire({ livre: null })
  }

  async function modifier(livre) {
    reinitialiser()
    setExemplairesDe(null)
    try {
      setFormulaire({ livre: await api(`/api/livres/${livre.id}`) })
    } catch (err) {
      setErreur(err.message)
    }
  }

  function gererExemplaires(livre) {
    reinitialiser()
    setFormulaire(null)
    setExemplairesDe({ ...livre }) // nouvel objet : redemander le même livre fait aussi défiler
  }

  async function apresEnregistrement(livre) {
    const creation = formulaire.livre === null
    setConfirmation(
      creation
        ? `Le livre « ${livre.titre} » a été ajouté. Ajoutez maintenant ses exemplaires.`
        : `Le livre « ${livre.titre} » a été modifié.`,
    )
    setFormulaire(null)
    setExemplairesDe(creation ? livre : null)
    await charger()
  }

  async function retirer() {
    const livre = aRetirer
    reinitialiser()
    setEnCours(true)
    try {
      await api(`/api/livres/${livre.id}`, { method: 'DELETE' })
      setConfirmation(`Le livre « ${livre.titre} » a été retiré du catalogue.`)
      if (exemplairesDe?.id === livre.id) setExemplairesDe(null)
      await charger()
    } catch (err) {
      setErreur(err.message)
    } finally {
      setEnCours(false)
    }
  }

  return (
    <section className="gestion-catalogue">
      <div className="guichet-entete">
        <div>
          <h1>Gestion du catalogue</h1>
          <p className="discret">Ajoutez, modifiez ou retirez des livres et gérez leurs exemplaires.</p>
        </div>
        <button type="button" onClick={ajouter}>Ajouter un livre</button>
      </div>

      <div ref={panneau}>
        {erreur && <p className="etat-erreur" role="alert">{erreur}</p>}
        {confirmation && <p className="etat" role="status">{confirmation}</p>}

        {formulaire && (
          <FormulaireLivre
            key={formulaire.livre?.id ?? 'nouveau'}
            livre={formulaire.livre}
            onEnregistre={apresEnregistrement}
            onAnnuler={() => setFormulaire(null)}
          />
        )}

        {exemplairesDe && (
          <ExemplairesLivre
            key={exemplairesDe.id}
            livre={exemplairesDe}
            onChange={charger}
            onFermer={() => setExemplairesDe(null)}
          />
        )}
      </div>

      {chargement && <p className="etat">Chargement du catalogue…</p>}
      {!chargement && livres.length === 0 && <p className="discret">Aucun livre dans le catalogue.</p>}

      {livres.length > 0 && (
        <div className="guichet-tableau-defilement">
          <table className="guichet-tableau">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Catégorie</th>
                <th>Disponibles</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {livres.map((livre) => (
                <tr key={livre.id}>
                  <td>
                    {livre.titre}
                    <span className="guichet-sous-texte">{livre.auteur}</span>
                  </td>
                  <td>{livre.categorie}</td>
                  <td>{livre.exemplaires_disponibles}</td>
                  <td>
                    {aRetirer?.id === livre.id ? (
                      <div className="actions-ligne">
                        <button type="button" className="danger" disabled={enCours} onClick={retirer}>
                          Confirmer le retrait
                        </button>
                        <button type="button" className="secondaire" onClick={() => setARetirer(null)}>
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <div className="actions-ligne">
                        <button type="button" aria-label={`Modifier ${livre.titre}`} onClick={() => modifier(livre)}>
                          Modifier
                        </button>
                        <button
                          type="button"
                          className="secondaire"
                          aria-label={`Exemplaires de ${livre.titre}`}
                          onClick={() => gererExemplaires(livre)}
                        >
                          Exemplaires
                        </button>
                        <button
                          type="button"
                          className="danger"
                          aria-label={`Retirer ${livre.titre}`}
                          onClick={() => {
                            reinitialiser()
                            setARetirer(livre)
                          }}
                        >
                          Retirer
                        </button>
                      </div>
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