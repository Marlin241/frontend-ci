import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, jeton } from '../api.js'

export default function Connexion() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [message, setMessage] = useState('')
  const [chargement, setChargement] = useState(false)

  async function connecter(e) {
    e.preventDefault()
    setMessage('')
    setChargement(true)

    try {
      const resultat = await api('/api/auth/login', {
        method: 'POST',
        corps: {
          email,
          mot_de_passe: motDePasse,
        },
      })

      jeton.enregistrer(resultat.access_token)

      setMessage('Connexion réussie !')
      navigate('/')
    } catch (erreur) {
      setMessage(erreur.message)
    } finally {
      setChargement(false)
    }
  }

  return (
    <section>
      <h1>Connexion</h1>
      <p>Connectez-vous avec votre e-mail et votre mot de passe.</p>

      <form onSubmit={connecter}>
        <div>
          <label htmlFor="email">Adresse e-mail</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="exemple@email.com"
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
            placeholder="Votre mot de passe"
            required
          />
        </div>

        <button type="submit" disabled={chargement}>
          {chargement ? 'Connexion...' : 'Se connecter'}
        </button>
      </form>

      {message && <p className="etat">{message}</p>}
    </section>
  )
}