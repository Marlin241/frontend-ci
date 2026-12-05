// Administration (US14, US15) : comptes bibliothécaires et paramètres de la bibliothèque.
// Réservé au rôle ADMIN : le backend répond 401 ou 403 sinon.
import { useEffect, useState } from 'react'
import { api } from '../api.js'

const COMPTE_VIDE = { nom: '', prenom: '', email: '', mot_de_passe: '' }

const CHAMPS_PARAMETRES = [
  { cle: 'duree_validite_h', libelle: 'Validité d’un ticket', unite: 'heures', min: 1, max: 720 },
  { cle: 'quota_tickets', libelle: 'Tickets actifs par étudiant', unite: 'tickets', min: 1, max: 20 },
  { cle: 'duree_pret_j', libelle: 'Durée d’un prêt', unite: 'jours', min: 1, max: 365 },
]

const date = (iso) =>
  new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeZone: 'UTC' }).format(new Date(iso))

function messageAcces(erreur) {
  if (erreur.statut === 401) return 'Connectez-vous avec un compte administrateur.'
  if (erreur.statut === 403) return 'Cette page est réservée à l’administrateur.'
  return erreur.message
}

// ------------------------------------------------------------ US14 : bibliothécaires

function Bibliothecaires() {
  const [comptes, setComptes] = useState(null)
  const [nouveau, setNouveau] = useState(COMPTE_VIDE)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  useEffect(() => {
    api('/api/admin/bibliothecaires')
      .then(setComptes)
      .catch((e) => setErreur(messageAcces(e)))
  }, [])

  const saisir = (champ) => (e) => setNouveau({ ...nouveau, [champ]: e.target.value })

  async function creer(e) {
    e.preventDefault()
    setEnvoi(true)
    setErreur('')
    setSucces('')
    try {
      const compte = await api('/api/admin/bibliothecaires', { method: 'POST', corps: nouveau })
      setComptes([...(comptes ?? []), compte])
      setNouveau(COMPTE_VIDE)
      setSucces(`Compte créé pour ${compte.prenom} ${compte.nom}.`)
    } catch (e) {
      setErreur(messageAcces(e))
    } finally {
      setEnvoi(false)
    }
  }

  async function basculer(compte) {
    setErreur('')
    setSucces('')
    try {
      const modifie = await api(`/api/admin/bibliothecaires/${compte.id}`, {
        method: 'PATCH',
        corps: { actif: !compte.actif },
      })
      setComptes(comptes.map((c) => (c.id === modifie.id ? modifie : c)))
    } catch (e) {
      setErreur(messageAcces(e))
    }
  }

  return (
    <section className="admin-bloc" aria-labelledby="titre-bibliothecaires">
      <h2 id="titre-bibliothecaires">Bibliothécaires</h2>

      {comptes === null && !erreur && <p className="discret">Chargement…</p>}
      {comptes?.length === 0 && <p className="discret">Aucun bibliothécaire pour le moment.</p>}
      {comptes?.length > 0 && (
        <div className="admin-defilement">
          <table className="admin-table">
            <thead>
              <tr><th>Nom</th><th>E-mail</th><th>Créé le</th><th>Statut</th><th /></tr>
            </thead>
            <tbody>
              {comptes.map((c) => (
                <tr key={c.id}>
                  <td>{c.prenom} {c.nom}</td>
                  <td>{c.email}</td>
                  <td>{date(c.date_creation)}</td>
                  <td className={c.actif ? 'etat' : 'discret'}>{c.actif ? 'Actif' : 'Désactivé'}</td>
                  <td>
                    <button type="button" className="secondaire" onClick={() => basculer(c)}>
                      {c.actif ? 'Désactiver' : 'Réactiver'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <form className="admin-formulaire" onSubmit={creer}>
        <h3>Nouveau bibliothécaire</h3>
        <label>Prénom<input value={nouveau.prenom} onChange={saisir('prenom')} required maxLength={80} /></label>
        <label>Nom<input value={nouveau.nom} onChange={saisir('nom')} required maxLength={80} /></label>
        <label>E-mail<input type="email" value={nouveau.email} onChange={saisir('email')} required /></label>
        <label>
          Mot de passe provisoire
          <input type="password" value={nouveau.mot_de_passe} onChange={saisir('mot_de_passe')}
            required minLength={8} autoComplete="new-password" />
        </label>
        <button type="submit" disabled={envoi}>{envoi ? 'Création…' : 'Créer le compte'}</button>
      </form>

      {succes && <p className="etat" role="status">{succes}</p>}
      {erreur && <p className="etat-erreur" role="alert">{erreur}</p>}
    </section>
  )
}

// ------------------------------------------------------------ US15 : paramètres

function Parametres() {
  const [valeurs, setValeurs] = useState(null)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')

  useEffect(() => {
    api('/api/admin/parametres')
      .then(setValeurs)
      .catch((e) => setErreur(messageAcces(e)))
  }, [])

  async function enregistrer(e) {
    e.preventDefault()
    setEnvoi(true)
    setErreur('')
    setSucces('')
    try {
      const corps = Object.fromEntries(CHAMPS_PARAMETRES.map(({ cle }) => [cle, Number(valeurs[cle])]))
      setValeurs(await api('/api/admin/parametres', { method: 'PUT', corps }))
      setSucces('Paramètres enregistrés. Ils s’appliquent aux prochains tickets.')
    } catch (e) {
      setErreur(messageAcces(e))
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <section className="admin-bloc" aria-labelledby="titre-parametres">
      <h2 id="titre-parametres">Paramètres</h2>

      {valeurs === null && !erreur && <p className="discret">Chargement…</p>}
      {valeurs && (
        <form className="admin-formulaire" onSubmit={enregistrer}>
          {CHAMPS_PARAMETRES.map(({ cle, libelle, unite, min, max }) => (
            <label key={cle}>
              {libelle} ({unite})
              <input type="number" min={min} max={max} required value={valeurs[cle]}
                onChange={(e) => setValeurs({ ...valeurs, [cle]: e.target.value })} />
            </label>
          ))}
          <button type="submit" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</button>
        </form>
      )}

      {succes && <p className="etat" role="status">{succes}</p>}
      {erreur && <p className="etat-erreur" role="alert">{erreur}</p>}
    </section>
  )
}

export default function Administration() {
  return (
    <>
      <h1>Administration</h1>
      <p className="discret">Gérez les comptes des bibliothécaires et les règles de réservation.</p>
      <Bibliothecaires />
      <Parametres />
    </>
  )
}
