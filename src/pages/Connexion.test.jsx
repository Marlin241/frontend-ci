import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { jeton, profil } from '../api.js'
import Connexion from './Connexion.jsx'

const reponse = (status, corps) => new Response(JSON.stringify(corps), { status })

function afficher() {
  render(
    <MemoryRouter initialEntries={['/connexion']}>
      <Routes>
        <Route path="/" element={<p>Page catalogue</p>} />
        <Route path="/connexion" element={<Connexion />} />
      </Routes>
    </MemoryRouter>,
  )
}

function remplir(email, motDePasse) {
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: motDePasse } })
  fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }))
}

describe('formulaire de connexion', () => {
  beforeEach(() => {
    jeton.effacer()
    profil.effacer()
  })

  it('enregistre le jeton et revient au catalogue', async () => {
    const appel = vi.fn().mockResolvedValue(reponse(200, { access_token: 'jeton-essai' }))
    vi.stubGlobal('fetch', appel)
    afficher()
    remplir(' etudiant@exemple.sn ', 'valeur-essai')

    expect(await screen.findByText('Page catalogue')).toBeInTheDocument()
    expect(appel).toHaveBeenCalledWith('/api/auth/login', expect.objectContaining({ method: 'POST' }))
    expect(JSON.parse(appel.mock.calls[0][1].body)).toEqual({ email: 'etudiant@exemple.sn', mot_de_passe: 'valeur-essai' })
    expect(jeton.lire()).toBe('jeton-essai')
  })

  it('mémorise la personne connectée pour le menu', async () => {
    const utilisateur = { prenom: 'Awa', role: 'etudiant' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reponse(200, { access_token: 'jeton-essai', utilisateur })))
    afficher()
    remplir('etudiant@exemple.sn', 'valeur-essai')

    expect(await screen.findByText('Page catalogue')).toBeInTheDocument()
    expect(profil.lire()).toEqual(utilisateur)
  })

  it('affiche le message du serveur si la connexion est refusée', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reponse(401, { detail: 'E-mail ou mot de passe incorrect' })))
    afficher()
    remplir('etudiant@exemple.sn', 'mauvaise-valeur')

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou mot de passe incorrect')
    expect(jeton.lire()).toBeNull()
  })

  it('n’appelle pas le serveur si le formulaire est vide', () => {
    const appel = vi.fn()
    vi.stubGlobal('fetch', appel)
    afficher()
    remplir('', '')

    expect(screen.getByRole('alert')).toHaveTextContent('Saisissez votre e-mail et votre mot de passe.')
    expect(appel).not.toHaveBeenCalled()
  })
})
