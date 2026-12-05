import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import PastilleNotifications from '../composants/PastilleNotifications.jsx'
import Notifications from './Notifications.jsx'

const reponse = (status, corps) => new Response(JSON.stringify(corps), { status })

const attribuee = {
  id: 2, lue: false, date_creation: '2026-12-05T10:30:00Z', ticket_code: 'BIB-2026-000042',
  message: 'Un exemplaire de « Une si longue lettre » vous attend : retirez-le avant le 07/12.',
}
const ancienne = {
  id: 1, lue: true, date_creation: '2026-12-01T08:00:00Z', ticket_code: null,
  message: 'Bienvenue sur BiblioTicket.',
}

// Répond selon la méthode et le chemin appelés.
function backend(routes) {
  const fetch = vi.fn((chemin, { method = 'GET' } = {}) => {
    const r = routes[`${method} ${chemin}`]
    return Promise.resolve(typeof r === 'function' ? r() : r)
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

const afficherPage = () =>
  render(
    <MemoryRouter>
      <Notifications />
    </MemoryRouter>,
  )

describe('liste des messages (US13)', () => {
  it('affiche les messages, les non lus mis en avant, avec le lien vers le ticket', async () => {
    backend({ 'GET /api/notifications': reponse(200, [attribuee, ancienne]) })
    afficherPage()

    expect(await screen.findByText(attribuee.message)).toBeInTheDocument()
    expect(screen.getByText(ancienne.message)).toBeInTheDocument()
    expect(screen.getByText('1 message non lu.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'BIB-2026-000042' })).toHaveAttribute('href', '/mes-tickets')
    expect(screen.getByText(/05\/12\/2026/)).toBeInTheDocument()

    const [premier, second] = screen.getAllByRole('listitem')
    expect(premier).toHaveClass('non-lue')
    expect(second).not.toHaveClass('non-lue')
  })

  it('marque un message comme lu', async () => {
    const fetch = backend({
      'GET /api/notifications': reponse(200, [attribuee, ancienne]),
      'PATCH /api/notifications/2/lue': reponse(200, { ...attribuee, lue: true }),
    })
    const prevenu = vi.fn()
    window.addEventListener('biblioticket:notifications', prevenu)
    afficherPage()

    fireEvent.click(await screen.findByRole('button', { name: 'Marquer comme lue' }))

    await waitFor(() => expect(screen.queryByRole('button', { name: 'Marquer comme lue' })).not.toBeInTheDocument())
    expect(screen.getByText('Vos messages de la bibliothèque.')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith('/api/notifications/2/lue', expect.objectContaining({ method: 'PATCH' }))
    expect(prevenu).toHaveBeenCalled()
    window.removeEventListener('biblioticket:notifications', prevenu)
  })

  it('marque tout comme lu', async () => {
    const autre = { ...attribuee, id: 3, message: 'Un autre livre vous attend.' }
    backend({
      'GET /api/notifications': reponse(200, [autre, attribuee]),
      'PATCH /api/notifications/3/lue': reponse(200, { ...autre, lue: true }),
      'PATCH /api/notifications/2/lue': reponse(200, { ...attribuee, lue: true }),
    })
    afficherPage()

    fireEvent.click(await screen.findByRole('button', { name: 'Tout marquer comme lu' }))

    expect(await screen.findByText('Vos messages de la bibliothèque.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Marquer comme lue' })).not.toBeInTheDocument()
  })

  it('explique quand il n’y a aucun message', async () => {
    backend({ 'GET /api/notifications': reponse(200, []) })
    afficherPage()
    expect(await screen.findByText(/Aucune notification/)).toBeInTheDocument()
  })

  it('demande de se connecter', async () => {
    backend({ 'GET /api/notifications': reponse(401, { detail: 'Authentification requise' }) })
    afficherPage()
    expect(await screen.findByRole('alert')).toHaveTextContent('Connectez-vous pour voir vos notifications.')
  })
})

describe('pastille dans le menu (US13)', () => {
  const etudiant = { prenom: 'Awa', role: 'ETUDIANT' }

  it('affiche le nombre de messages non lus', async () => {
    backend({ 'GET /api/notifications': reponse(200, [attribuee, ancienne]) })
    render(<PastilleNotifications utilisateur={etudiant} />)
    expect(await screen.findByLabelText('1 non lue')).toHaveTextContent('1')
  })

  it('n’affiche rien quand tout est lu', async () => {
    const fetch = backend({ 'GET /api/notifications': reponse(200, [ancienne]) })
    const { container } = render(<PastilleNotifications utilisateur={etudiant} />)
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    expect(container).toBeEmptyDOMElement()
  })

  it('ne demande rien pour un bibliothécaire ou une personne non connectée', () => {
    const fetch = backend({})
    render(<PastilleNotifications utilisateur={{ prenom: 'Ibou', role: 'BIBLIOTHECAIRE' }} />)
    render(<PastilleNotifications utilisateur={null} />)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('se met à jour quand la page marque un message comme lu', async () => {
    let lue = false
    backend({ 'GET /api/notifications': () => reponse(200, [{ ...attribuee, lue }]) })
    const { container } = render(<PastilleNotifications utilisateur={etudiant} />)
    await screen.findByLabelText('1 non lue')

    lue = true
    window.dispatchEvent(new Event('biblioticket:notifications'))

    await waitFor(() => expect(container).toBeEmptyDOMElement())
  })

  it('apparaît dans le menu à côté de Notifications', async () => {
    const { default: App } = await import('../App.jsx')
    const { jeton, profil } = await import('../api.js')
    jeton.enregistrer('jeton-essai')
    profil.enregistrer(etudiant)
    backend({
      'GET /health': reponse(200, { version: 'abc1234' }),
      'GET /api/notifications': reponse(200, [attribuee]),
      'GET /api/livres': reponse(200, []),
    })
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )
    const lien = screen.getByRole('link', { name: /Notifications/ })
    expect(await within(lien).findByLabelText('1 non lue')).toBeInTheDocument()
    jeton.effacer()
    profil.effacer()
  })
})
