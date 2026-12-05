import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import MesTickets from './MesTickets.jsx'

const ticket = {
  code: 'BIB-2026-AB2345',
  statut: 'EN_ATTENTE',
  livre: { id: 12, titre: 'Une si longue lettre', auteur: 'Mariama Bâ' },
  code_inventaire: 'INV-001',
  etudiant: { nom: 'Fall', prenom: 'Fatou', numero_carte: 'DIT-0001' },
  date_reservation: '2026-12-04T08:30:00Z',
  date_expiration: '2026-12-06T08:30:00Z',
  date_retrait: null,
  date_retour_prevue: null,
  date_retour: null,
}

const reponse = (statut, corps) => new Response(JSON.stringify(corps), { status: statut })

describe('mes tickets (US04, US05)', () => {
  it('garde les tickets à l’écran quand une annulation est refusée', async () => {
    const refus = 'Annulation impossible : le ticket est retiré'
    vi.stubGlobal('confirm', vi.fn(() => true))
    vi.stubGlobal(
      'fetch',
      vi.fn()
        .mockResolvedValueOnce(reponse(200, [ticket]))
        .mockResolvedValueOnce(reponse(409, { detail: refus })),
    )
    render(<MesTickets />)

    fireEvent.click(await screen.findByRole('button', { name: 'Annuler la réservation' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(refus)
    expect(screen.getByText('BIB-2026-AB2345')).toBeInTheDocument()
  })
})
