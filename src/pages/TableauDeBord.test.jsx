import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import TableauDeBord from './TableauDeBord.jsx'

const stats = {
  livres: 30,
  exemplaires: 75,
  exemplaires_disponibles: 60,
  exemplaires_reserves: 5,
  exemplaires_empruntes: 8,
  tickets_du_jour: 4,
  tickets_en_attente: 5,
  reservations: 12,
  taux_retrait: 66.67,
  livres_plus_demandes: [
    { livre_id: 1, titre: 'Une si longue lettre', auteur: 'Mariama Bâ', reservations: 6 },
    { livre_id: 2, titre: 'Sunjata', auteur: 'D. T. Niane', reservations: 1 },
  ],
}

const reponse = (status, corps) => new Response(JSON.stringify(corps), { status })
const simuler = (status, corps) =>
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(reponse(status, corps))))

const indicateur = (libelle) => screen.getByText(libelle).closest('div')

describe('tableau de bord (US12)', () => {
  it('affiche les indicateurs clés', async () => {
    simuler(200, stats)
    render(<TableauDeBord />)

    expect(await screen.findByText('Livres au catalogue')).toBeInTheDocument()
    expect(indicateur('Livres au catalogue')).toHaveTextContent('30')
    expect(indicateur('Exemplaires disponibles')).toHaveTextContent('60')
    expect(indicateur('Exemplaires empruntés')).toHaveTextContent('8')
    expect(indicateur('Tickets du jour')).toHaveTextContent('4')
    expect(indicateur('Réservations au total')).toHaveTextContent('12')
    expect(indicateur('Taux de retrait')).toHaveTextContent('66,7 %')
  })

  it('classe les livres les plus demandés', async () => {
    simuler(200, stats)
    render(<TableauDeBord />)

    const lignes = await screen.findAllByRole('listitem')
    expect(lignes).toHaveLength(2)
    expect(lignes[0]).toHaveTextContent('Une si longue lettre')
    expect(within(lignes[0]).getByText('6 réservations')).toBeInTheDocument()
    expect(within(lignes[1]).getByText('1 réservation')).toBeInTheDocument()
  })

  it('indique quand aucun livre n’a encore été réservé', async () => {
    simuler(200, { ...stats, reservations: 0, taux_retrait: 0, livres_plus_demandes: [] })
    render(<TableauDeBord />)

    expect(await screen.findByText('Aucune réservation pour le moment.')).toBeInTheDocument()
    expect(indicateur('Taux de retrait')).toHaveTextContent('0 %')
  })

  it('refuse l’accès à un compte qui n’est pas administrateur', async () => {
    simuler(403, { detail: 'Accès refusé' })
    render(<TableauDeBord />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Cette page est réservée à l’administrateur.')
    expect(screen.queryByText('Livres au catalogue')).not.toBeInTheDocument()
  })

  it('met les chiffres à jour avec le bouton Actualiser', async () => {
    const appel = vi
      .fn()
      .mockImplementationOnce(() => Promise.resolve(reponse(200, stats)))
      .mockImplementationOnce(() => Promise.resolve(reponse(200, { ...stats, tickets_du_jour: 9 })))
    vi.stubGlobal('fetch', appel)
    render(<TableauDeBord />)

    expect(await screen.findByText('Tickets du jour')).toBeInTheDocument()
    expect(indicateur('Tickets du jour')).toHaveTextContent('4')

    fireEvent.click(screen.getByRole('button', { name: 'Actualiser' }))
    expect(await screen.findByText('9')).toBeInTheDocument()
    expect(appel).toHaveBeenCalledTimes(2)
  })
})