import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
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
    expect(screen.getByRole('link', { name: 'Mes tickets' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Guichet' })).toHaveAttribute('href', '/guichet')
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
