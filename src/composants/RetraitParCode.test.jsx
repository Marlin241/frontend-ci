import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import RetraitParCode from './RetraitParCode.jsx'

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

const reponse = (status, corps) => new Response(JSON.stringify(corps), { status })

function chercher(code) {
  fireEvent.change(screen.getByLabelText('Code du ticket'), { target: { value: code } })
  fireEvent.click(screen.getByRole('button', { name: 'Rechercher' }))
}

describe('retrait et retour par code (US06, US08)', () => {
  it('demande un code avant de chercher', () => {
    const appel = vi.fn()
    vi.stubGlobal('fetch', appel)
    render(<RetraitParCode />)
    chercher('   ')

    expect(screen.getByRole('alert')).toHaveTextContent('Saisissez le code du ticket.')
    expect(appel).not.toHaveBeenCalled()
  })

  it('affiche le message du serveur si le ticket est introuvable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reponse(404, { detail: 'Ticket introuvable' })))
    render(<RetraitParCode />)
    chercher('BIB-0000-ZZZZZZ')

    expect(await screen.findByRole('alert')).toHaveTextContent('Ticket introuvable')
  })

  it('valide le retrait puis enregistre le retour', async () => {
    const appel = vi.fn()
      .mockResolvedValueOnce(reponse(200, ticket))
      .mockResolvedValueOnce(
        reponse(200, { ...ticket, statut: 'RETIRE', date_retour_prevue: '2026-12-20T09:00:00Z' }),
      )
      .mockResolvedValueOnce(reponse(200, { ...ticket, statut: 'RENDU' }))
    vi.stubGlobal('fetch', appel)
    render(<RetraitParCode />)

    chercher(' bib-2026-ab2345 ')
    expect(await screen.findByText('Une si longue lettre')).toBeInTheDocument()
    expect(appel).toHaveBeenLastCalledWith('/api/tickets/BIB-2026-AB2345', expect.any(Object))

    fireEvent.click(screen.getByRole('button', { name: 'Valider le retrait' }))
    expect(await screen.findByText('Le retrait du ticket BIB-2026-AB2345 a été validé.')).toBeInTheDocument()
    expect(appel).toHaveBeenLastCalledWith(
      '/api/tickets/BIB-2026-AB2345/valider',
      expect.objectContaining({ method: 'PATCH' }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer le retour' }))
    expect(await screen.findByText('Le retour du ticket BIB-2026-AB2345 a été enregistré.')).toBeInTheDocument()
    expect(appel).toHaveBeenLastCalledWith(
      '/api/tickets/BIB-2026-AB2345/retour',
      expect.objectContaining({ method: 'PATCH' }),
    )
    expect(screen.queryByRole('button', { name: 'Enregistrer le retour' })).not.toBeInTheDocument()
  })
})