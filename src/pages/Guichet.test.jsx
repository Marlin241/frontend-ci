import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Guichet from './Guichet.jsx'

const ticket = {
  code: 'BIB-2026-AB2345',
  statut: 'EN_ATTENTE',
  livre: { id: 12, titre: 'Une si longue lettre', auteur: 'Mariama Bâ' },
  code_inventaire: 'INV-001',
  etudiant: { nom: 'Diop', prenom: 'Awa', numero_carte: 'DIT-0001' },
  date_reservation: '2026-12-04T08:30:00Z',
  date_expiration: '2026-12-06T08:30:00Z',
  date_retrait: null,
  date_retour_prevue: null,
  date_retour: null,
}

const reponse = (corps) => new Response(JSON.stringify(corps), { status: 200 })

describe('guichet (US10)', () => {
  it('charge et affiche les tickets du jour en UTC', async () => {
    const fetch = vi.fn().mockResolvedValue(reponse([ticket]))
    vi.stubGlobal('fetch', fetch)

    render(<Guichet />)

    expect(await screen.findByText('BIB-2026-AB2345')).toBeInTheDocument()
    expect(screen.getByText('Awa Diop')).toBeInTheDocument()
    expect(screen.getByText('Une si longue lettre')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith(
      `/api/tickets?date=${new Date().toISOString().slice(0, 10)}`,
      expect.any(Object),
    )
  })

  it('filtre par date et valide un retrait depuis le tableau', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(reponse([ticket]))
      .mockResolvedValueOnce(reponse([ticket]))
      .mockResolvedValueOnce(reponse({ ...ticket, statut: 'RETIRE' }))
    vi.stubGlobal('fetch', fetch)
    render(<Guichet />)

    await screen.findByText('BIB-2026-AB2345')
    fireEvent.change(screen.getByLabelText('Date des réservations'), {
      target: { value: '2000-01-02' },
    })
    await waitFor(() => {
      expect(fetch).toHaveBeenLastCalledWith('/api/tickets?date=2000-01-02', expect.any(Object))
    })

    fireEvent.click(await screen.findByRole('button', { name: 'Valider le retrait' }))

    expect(await screen.findByText('Retiré')).toBeInTheDocument()
    expect(fetch).toHaveBeenLastCalledWith(
      '/api/tickets/BIB-2026-AB2345/valider',
      expect.objectContaining({ method: 'PATCH' }),
    )
  })
})
