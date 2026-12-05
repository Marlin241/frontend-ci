import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Inscription() {
  const navigate = useNavigate()

  const [nom, setNom] = useState('')
  const [prenom, setPrenom] = useState('')
  const [email, setEmail] = useState('')
  const [numeroCarte, setNumeroCarte] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [message, setMessage] = useState('')
  const [chargement, setChargement] = useState(false)

  async function inscrire(e) {
    e.preventDefault()
    setMessage('')
    setChargement(true)

    try {
      await api('/api/auth/register', {
        method: 'POST',
        corps: {
          nom,
          prenom,
          email,
          numero_carte: numeroCarte,
          mot_de_passe: motDePasse,
        },
      })

      navigate('/connexion')
    } catch (erreur) {
      setMessage(erreur.message)
    } finally {
      setChargement(false)
    }
  }

  return (
    <section>
      <h1>Créer un compte étudiant</h1>
      <p>Remplissez les informations pour vous inscrire.</p>

      <form onSubmit={inscrire}>
        <div>
          <label htmlFor="nom">Nom</label>
          <input
            id="nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="prenom">Prénom</label>
          <input
            id="prenom"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="email">Adresse e-mail</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="numeroCarte">Numéro de carte étudiant</label>
          <input
            id="numeroCarte"
            value={numeroCarte}
            onChange={(e) => setNumeroCarte(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="motDePasse">Mot de passe</label>
          <input
            id="motDePasse"
            type="password"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            minLength={8}
            required
          />
          <small>8 caractères minimum.</small>
        </div>

        <button type="submit" disabled={chargement}>
          {chargement ? 'Inscription en cours...' : "S'inscrire"}
        </button>
      </form>

      {message && <p className="etat-erreur">{message}</p>}

      <p>
        Déjà un compte ? <Link to="/connexion">Se connecter</Link>
      </p>
    </section>
  )
}