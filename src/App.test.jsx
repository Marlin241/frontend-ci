import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { jeton, profil } from './api.js'
import App from './App.jsx'

const reponse = (status, corps) => new Response(JSON.stringify(corps), { status })

function afficher(chemin = '/') {
  render(
    <MemoryRouter initialEntries={[chemin]}>
      <App />
    </MemoryRouter>,
  )
}

describe('mise en page', () => {
  it('affiche le menu et la version du service', async () => {
   vi.stubGlobal(
  'fetch',
  vi.fn((url) => {
    if (url === '/health') {
      return Promise.resolve(reponse(200, { version: 'abc1234' }))
    }

    if (url.startsWith('/api/livres')) {
      return Promise.resolve(reponse(200, []))
    }

    return Promise.resolve(reponse(404, {}))
  }),
)
    afficher()
    expect(screen.getByRole('link', { name: 'Catalogue' })).toBeInTheDocument()
    expect(await screen.findByText(/version abc1234/)).toBeInTheDocument()
  })

  it('signale un service indisponible', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reponse(503, { detail: 'Base indisponible' })))
    afficher()
    expect(await screen.findByText('Service momentanément indisponible')).toBeInTheDocument()
  })

  it('gère une adresse inconnue', () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reponse(200, {})))
    afficher('/nexiste-pas')
    expect(screen.getByText(/Page introuvable/)).toBeInTheDocument()
  })
})



describe('menu de la personne connectée', () => {
  beforeEach(() => {
    jeton.effacer()
    profil.effacer()
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(reponse(200, []))))
  })

  it('propose Inscription et Connexion si personne n’est connecté', () => {
    afficher()
    expect(screen.getByRole('link', { name: 'Connexion' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Inscription' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Se déconnecter' })).not.toBeInTheDocument()
  })

  it('affiche le prénom et permet de se déconnecter', () => {
    jeton.enregistrer('jeton-essai')
    profil.enregistrer({ prenom: 'Awa', role: 'ETUDIANT' })
    afficher()

    expect(screen.getByText('Awa')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Connexion' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Inscription' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Se déconnecter' }))

    expect(jeton.lire()).toBeNull()
    expect(profil.lire()).toBeNull()
    expect(screen.getByRole('link', { name: 'Connexion' })).toBeInTheDocument()
  })


  it('montre à un visiteur seulement le catalogue, l’inscription et la connexion', () => {
    afficher()
    expect(screen.getByRole('link', { name: 'Catalogue' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Mes tickets' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Notifications' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Guichet' })).not.toBeInTheDocument()
  })

  it('montre à un étudiant ses tickets et ses notifications, mais pas le guichet', () => {
    jeton.enregistrer('jeton-essai')
    profil.enregistrer({ prenom: 'Awa', role: 'ETUDIANT' })
    afficher()
    expect(screen.getByRole('link', { name: 'Mes tickets' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Notifications' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Guichet' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Gestion du catalogue' })).not.toBeInTheDocument()
  })

  it('montre à un bibliothécaire le guichet, mais pas les tickets d’étudiant', () => {
    jeton.enregistrer('jeton-essai')
    profil.enregistrer({ prenom: 'Moussa', role: 'BIBLIOTHECAIRE' })
    afficher()
    expect(screen.getByRole('link', { name: 'Guichet' })).toHaveAttribute('href', '/guichet')
    expect(screen.getByRole('link', { name: 'Gestion du catalogue' })).toHaveAttribute('href', '/gestion-catalogue')
    expect(screen.queryByRole('link', { name: 'Mes tickets' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Notifications' })).not.toBeInTheDocument()
  })

  it('montre à l’administrateur le lien Administration, et à lui seul', () => {
    jeton.enregistrer('jeton-essai')
    profil.enregistrer({ prenom: 'Awa', role: 'ADMIN' })
    afficher()
    expect(screen.getByRole('link', { name: 'Administration' })).toHaveAttribute('href', '/administration')
    expect(screen.getByRole('link', { name: 'Tableau de bord' })).toHaveAttribute('href', '/tableau-de-bord')
  })

  it('ne montre pas Administration à un bibliothécaire', () => {
    jeton.enregistrer('jeton-essai')
    profil.enregistrer({ prenom: 'Moussa', role: 'BIBLIOTHECAIRE' })
    afficher()
    expect(screen.queryByRole('link', { name: 'Administration' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Tableau de bord' })).not.toBeInTheDocument()
  })
})
