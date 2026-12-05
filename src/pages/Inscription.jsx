import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { AvatarNeutre, Livres } from '../composants/Illustrations.jsx'

export default function Inscription({ onFermer, onSucces }) {
  const navigate = useNavigate()

  const [valeurs, setValeurs] = useState({
    prenom: '',
    nom: '',
    email: '',
    motDePasse: '',
    numeroCarte: '',
  })

  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  const changer = (champ) => (e) => {
    setValeurs((v) => ({ ...v, [champ]: e.target.value }))
  }

  function valider() {
    if (!valeurs.prenom.trim() || !valeurs.nom.trim()) {
      return 'Saisissez votre prénom et votre nom.'
    }

    if (!/^\S+@\S+\.\S+$/.test(valeurs.email.trim())) {
      return 'Saisissez une adresse e-mail valide.'
    }

    if (valeurs.motDePasse.length < 8) {
      return 'Le mot de passe doit contenir au moins 8 caractères.'
    }

    if (!valeurs.numeroCarte.trim()) {
      return 'Saisissez votre numéro de carte étudiant.'
    }

    return ''
  }

  async function sInscrire(e) {
    e.preventDefault()

    const probleme = valider()

    if (probleme) {
      setErreur(probleme)
      return
    }

    setErreur('')
    setEnvoi(true)

    try {
      await api('/api/auth/register', {
        method: 'POST',
        corps: {
          prenom: valeurs.prenom.trim(),
          nom: valeurs.nom.trim(),
          email: valeurs.email.trim(),
          mot_de_passe: valeurs.motDePasse,
          numero_carte: valeurs.numeroCarte.trim(),
        },
      })

      if (onSucces) {
        onSucces()
      } else {
        navigate('/connexion')
      }
    } catch (err) {
      setErreur(err.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="inscription">
      {onFermer && (
        <button
          type="button"
          className="fermer"
          aria-label="Fermer"
          onClick={onFermer}
        >
          ×
        </button>
      )}

      <div className="inscription-gauche">
        <AvatarNeutre />
        <Livres />
      </div>

      <form onSubmit={sInscrire} noValidate>
        <h2>Créer un compte étudiant</h2>

        <div className="rangee-noms">
          <label>
            Prénom
            <input
              value={valeurs.prenom}
              onChange={changer('prenom')}
              autoComplete="given-name"
            />
          </label>

          <label>
            Nom
            <input
              value={valeurs.nom}
              onChange={changer('nom')}
              autoComplete="family-name"
            />
          </label>
        </div>

        <label>
          E-mail
          <input
            type="email"
            value={valeurs.email}
            onChange={changer('email')}
            autoComplete="email"
          />
        </label>

        <label>
          Mot de passe
          <input
            type="password"
            value={valeurs.motDePasse}
            onChange={changer('motDePasse')}
            autoComplete="new-password"
          />
          <small>8 caractères minimum.</small>
        </label>

        <label>
          Numéro de carte étudiant
          <input
            value={valeurs.numeroCarte}
            onChange={changer('numeroCarte')}
          />
        </label>

        {erreur && (
          <p className="erreur-form" role="alert">
            {erreur}
          </p>
        )}

        <div className="inscription-bas">
          {!onFermer && (
            <Link to="/connexion">
              Déjà inscrit ? Se connecter
            </Link>
          )}

          <button type="submit" className="bouton-plein" disabled={envoi}>
            {envoi ? 'Inscription en cours...' : "S'inscrire"}
          </button>
        </div>
      </form>
    </div>
  )
}