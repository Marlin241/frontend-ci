import { useState } from 'react'
import { api } from '../api.js'

const optionnel = (valeur) => (String(valeur).trim() ? String(valeur).trim() : null)

// Formulaire d'ajout (sans `livre`) ou de modification (avec `livre`) d'un livre (US07).
export default function FormulaireLivre({ livre, onEnregistre, onAnnuler }) {
  const [valeurs, setValeurs] = useState({
    titre: livre?.titre ?? '',
    auteur: livre?.auteur ?? '',
    categorie: livre?.categorie ?? '',
    isbn: livre?.isbn ?? '',
    editeur: livre?.editeur ?? '',
    annee: livre?.annee ?? '',
    description: livre?.description ?? '',
    imageUrl: livre?.image_url ?? '',
  })
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  const changer = (champ) => (e) => setValeurs((v) => ({ ...v, [champ]: e.target.value }))

  function valider() {
    if (!valeurs.titre.trim() || !valeurs.auteur.trim() || !valeurs.categorie.trim()) {
      return 'Le titre, l’auteur et la catégorie sont obligatoires.'
    }
    const annee = String(valeurs.annee).trim()
    if (annee && !(/^\d{4}$/.test(annee) && Number(annee) >= 1000 && Number(annee) <= 2100)) {
      return 'L’année doit être comprise entre 1000 et 2100.'
    }
    return ''
  }

  async function enregistrer(e) {
    e.preventDefault()
    const probleme = valider()
    if (probleme) {
      setErreur(probleme)
      return
    }
    setErreur('')
    setEnvoi(true)
    const corps = {
      titre: valeurs.titre.trim(),
      auteur: valeurs.auteur.trim(),
      categorie: valeurs.categorie.trim(),
      isbn: optionnel(valeurs.isbn),
      editeur: optionnel(valeurs.editeur),
      annee: optionnel(valeurs.annee) === null ? null : Number(valeurs.annee),
      description: optionnel(valeurs.description),
      image_url: optionnel(valeurs.imageUrl),
    }
    try {
      const enregistre = livre
        ? await api(`/api/livres/${livre.id}`, { method: 'PUT', corps })
        : await api('/api/livres', { method: 'POST', corps })
      onEnregistre(enregistre)
    } catch (err) {
      setErreur(err.message)
      setEnvoi(false)
    }
  }

  return (
    <section className="carte-gestion" aria-labelledby="titre-formulaire-livre">
      <div className="carte-entete">
        <h2 id="titre-formulaire-livre">{livre ? 'Modifier le livre' : 'Ajouter un livre'}</h2>
      </div>
      <p className="discret">Le titre, l’auteur et la catégorie sont obligatoires.</p>

      <form className="formulaire-livre" onSubmit={enregistrer} noValidate>
        <label>Titre
          <input value={valeurs.titre} onChange={changer('titre')} maxLength={255} />
        </label>
        <label>Auteur
          <input value={valeurs.auteur} onChange={changer('auteur')} maxLength={255} />
        </label>
        <label>Catégorie
          <input value={valeurs.categorie} onChange={changer('categorie')} maxLength={80} />
        </label>
        <label>ISBN
          <input value={valeurs.isbn} onChange={changer('isbn')} maxLength={20} />
        </label>
        <label>Éditeur
          <input value={valeurs.editeur} onChange={changer('editeur')} maxLength={120} />
        </label>
        <label>Année
          <input value={valeurs.annee} onChange={changer('annee')} inputMode="numeric" maxLength={4} />
        </label>
        <label className="large">URL de l’image
          <input value={valeurs.imageUrl} onChange={changer('imageUrl')} maxLength={500} />
        </label>
        <label className="large">Description
          <textarea rows={3} value={valeurs.description} onChange={changer('description')} />
        </label>

        {erreur && <p className="etat-erreur large" role="alert">{erreur}</p>}

        <div className="actions-formulaire">
          <button type="submit" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</button>
          <button type="button" className="secondaire" onClick={onAnnuler}>Annuler</button>
        </div>
      </form>
    </section>
  )
}