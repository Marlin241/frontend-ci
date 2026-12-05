import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

export default function Catalogue() {
  const [livres, setLivres] = useState([])
  const [categories, setCategories] = useState(['Toutes'])

  const [recherche, setRecherche] = useState('')
  const [categorie, setCategorie] = useState('Toutes')
  const [disponibilite, setDisponibilite] = useState('Toutes')

  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    let actif = true

    async function chargerLivres() {
      setChargement(true)
      setErreur('')

      try {
        const parametres = new URLSearchParams()

        if (recherche.trim()) {
          parametres.set('q', recherche.trim())
        }

        if (categorie !== 'Toutes') {
          parametres.set('categorie', categorie)
        }

        if (disponibilite !== 'Toutes') {
          parametres.set(
            'disponible',
            disponibilite === 'Disponible' ? 'true' : 'false'
          )
        }

        const suffixe = parametres.toString()
        const resultat = await api(
          `/api/livres${suffixe ? `?${suffixe}` : ''}`
        )

        if (!actif) return

        setLivres(resultat)

        if (
          !recherche.trim() &&
          categorie === 'Toutes' &&
          disponibilite === 'Toutes'
        ) {
          const listeCategories = [
            'Toutes',
            ...new Set(resultat.map((livre) => livre.categorie)),
          ]

          setCategories(listeCategories)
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

    chargerLivres()

    return () => {
      actif = false
    }
  }, [recherche, categorie, disponibilite])

  return (
    <section className="catalogue">
      <h1>Catalogue de la bibliothèque</h1>

      <p className="discret">
        Découvrez les livres disponibles dans notre bibliothèque.
      </p>

      <div className="filtres-catalogue">
        <input
          type="search"
          placeholder="Rechercher un livre ou un auteur..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          aria-label="Rechercher un livre ou un auteur"
        />

        <select
          value={categorie}
          onChange={(e) => setCategorie(e.target.value)}
          aria-label="Filtrer par catégorie"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'Toutes' ? 'Toutes les catégories' : cat}
            </option>
          ))}
        </select>

        <select
          value={disponibilite}
          onChange={(e) => setDisponibilite(e.target.value)}
          aria-label="Filtrer par disponibilité"
        >
          <option value="Toutes">Toutes les disponibilités</option>
          <option value="Disponible">Disponible</option>
          <option value="Indisponible">Indisponible</option>
        </select>
      </div>

      {chargement && <p>Chargement des livres...</p>}

      {erreur && (
        <p className="etat-erreur" role="alert">
          Impossible de charger les livres : {erreur}
        </p>
      )}

      {!chargement && !erreur && (
        <>
          <p className="nombre-livres">
            {livres.length} livre(s) trouvé(s)
          </p>

          <div className="grille-livres">
            {livres.length > 0 ? (
              livres.map((livre) => (
                <article className="carte-livre" key={livre.id}>
                  <h2>{livre.titre}</h2>

                  <p>Auteur : {livre.auteur}</p>
                  <p>Catégorie : {livre.categorie}</p>

                  {livre.editeur && <p>Éditeur : {livre.editeur}</p>}

                  <p>
                    Année : {livre.annee ?? 'Non renseignée'}
                  </p>

                  <span
                    className={
                      livre.exemplaires_disponibles > 0
                        ? 'badge-disponible'
                        : 'badge-indisponible'
                    }
                  >
                    {livre.exemplaires_disponibles > 0
                      ? 'Disponible'
                      : 'Indisponible'}
                  </span>

                  <p className="discret">
                    {livre.exemplaires_disponibles} exemplaire(s)
                    disponible(s)
                  </p>

                  <Link
                    className="bouton-livre"
                    to={`/livres/${livre.id}`}
                  >
                    Voir les détails
                  </Link>
                </article>
              ))
            ) : (
              <p>Aucun livre ne correspond à votre recherche.</p>
            )}
          </div>
        </>
      )}
    </section>
  )
}