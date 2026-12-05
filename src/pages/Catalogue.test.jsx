import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Catalogue from './Catalogue.jsx'

describe('catalogue', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('affiche les livres récupérés depuis le backend', async () => {
    const livres = [
      {
        id: 1,
        titre: 'Une si longue lettre',
        auteur: 'Mariama Bâ',
        categorie: 'Roman',
        editeur: 'NEAS',
        annee: 1979,
        exemplaires_disponibles: 3,
      },
    ]

    const appel = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(livres), { status: 200 })
    )

    vi.stubGlobal('fetch', appel)

    render(
      <MemoryRouter>
        <Catalogue />
      </MemoryRouter>
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Une si longue lettre',
      })
    ).toBeInTheDocument()

    expect(screen.getByText('Auteur : Mariama Bâ')).toBeInTheDocument()
    expect(screen.getByText('Disponible', { selector: 'span' })).toBeInTheDocument()

    const lien = screen.getByRole('link', {
      name: 'Voir les détails',
    })

    expect(lien).toHaveAttribute('href', '/livres/1')

    expect(appel).toHaveBeenCalledWith(
      '/api/livres',
      expect.objectContaining({})
    )
  })
})