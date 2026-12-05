import { fireEvent, render, screen, within } from '@testing-library/react'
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
const retire = { ...ticket, statut: 'RETIRE', date_retrait: '2026-12-05T09:00:00Z' }

const reponse = (corps) => Promise.resolve(new Response(JSON.stringify(corps), { status: 200 }))

function serveur() {
  vi.stubGlobal(
    'fetch',
    vi.fn((chemin, { method = 'GET' } = {}) => {
      if (method === 'PATCH') return reponse(retire)
      if (chemin.startsWith('/api/tickets?date=')) return reponse([ticket])
      return reponse(ticket)
    }),
  )
}

async function chercher() {
  const bloc = within(screen.getByRole('region', { name: 'Retrait et retour par code' }))
  fireEvent.change(bloc.getByLabelText('Code du ticket'), { target: { value: ticket.code } })
  fireEvent.click(bloc.getByRole('button', { name: 'Rechercher' }))
  await bloc.findByRole('button', { name: 'Valider le retrait' })
  return bloc
}

describe('guichet : recherche par code et tableau du jour', () => {
  it('met le tableau à jour après un retrait validé par code', async () => {
    serveur()
    render(<Guichet />)
    const tableau = within(await screen.findByRole('table'))
    const bloc = await chercher()

    fireEvent.click(bloc.getByRole('button', { name: 'Valider le retrait' }))

    expect(await tableau.findByText('Retiré')).toBeInTheDocument()
    expect(tableau.queryByRole('button', { name: 'Valider le retrait' })).not.toBeInTheDocument()
  })

  it('met le ticket recherché à jour après un retrait validé dans le tableau', async () => {
    serveur()
    render(<Guichet />)
    const tableau = within(await screen.findByRole('table'))
    const bloc = await chercher()

    fireEvent.click(tableau.getByRole('button', { name: 'Valider le retrait' }))

    expect(await bloc.findByRole('button', { name: 'Enregistrer le retour' })).toBeInTheDocument()
    expect(bloc.queryByRole('button', { name: 'Valider le retrait' })).not.toBeInTheDocument()
  })
})
