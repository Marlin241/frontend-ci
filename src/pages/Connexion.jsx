import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, jeton, profil } from '../api.js'
import Inscription from './Inscription.jsx'

export default function Connexion({ onConnexion }) {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [visible, setVisible] = useState(false)
  const [erreur, setErreur] = useState('')
  const [info, setInfo] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [inscriptionOuverte, setInscriptionOuverte] = useState(false)

  useEffect(() => {
    if (!inscriptionOuverte) return

    const surTouche = (e) => {
      if (e.key === 'Escape') setInscriptionOuverte(false)
    }

    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [inscriptionOuverte])

  async function seConnecter(e) {
    e.preventDefault()
    setErreur('')
    setInfo('')

    if (!email.trim() || !motDePasse) {
      setErreur('Saisissez votre e-mail et votre mot de passe.')
      return
    }

    setEnvoi(true)

    try {
      const session = await api('/api/auth/login', {
        method: 'POST',
        corps: {
          email: email.trim(),
          mot_de_passe: motDePasse,
        },
      })

      jeton.enregistrer(session.access_token)
      if (session.utilisateur) profil.enregistrer(session.utilisateur)
      onConnexion?.(session.utilisateur ?? null)
      setInfo('Connexion réussie !')
      navigate('/')
    } catch (err) {
      setErreur(err.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <section className="auth">
      <div className="auth-carte">
        <h1>Connexion</h1>
        <p>Connectez-vous avec votre e-mail et votre mot de passe.</p>

        <form onSubmit={seConnecter} noValidate>
          <div className="champ">
            <input
              type="email"
              placeholder="E-mail"
              aria-label="E-mail"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="champ">
            <input
              type={visible ? 'text' : 'password'}
              placeholder="Mot de passe"
              aria-label="Mot de passe"
              autoComplete="current-password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
            />

            <button
              type="button"
              className="afficher"
              onClick={() => setVisible((v) => !v)}
            >
              {visible ? 'Masquer' : 'Afficher'}
            </button>
          </div>

          {erreur && <p className="erreur-form" role="alert">{erreur}</p>}
          {info && <p className="etat" role="status">{info}</p>}

          <button type="submit" className="bouton-plein" disabled={envoi}>
            {envoi ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p className="auth-bas">
          Nouveau ici ?{' '}
          <button
            type="button"
            className="lien"
            onClick={() => setInscriptionOuverte(true)}
          >
            Créez votre compte
          </button>
        </p>
      </div>

      {inscriptionOuverte && (
        <div
          className="superposition"
          onClick={() => setInscriptionOuverte(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Inscription"
            onClick={(e) => e.stopPropagation()}
          >
            <Inscription
              onFermer={() => setInscriptionOuverte(false)}
              onSucces={() => {
                setInscriptionOuverte(false)
                setInfo('Compte créé. Vous pouvez maintenant vous connecter.')
              }}
            />
          </div>
        </div>
      )}
    </section>
  )
}