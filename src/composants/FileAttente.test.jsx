import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import FileAttente from './FileAttente.jsx'

const reponse = (status, corps) =>
  new Response(corps === undefined ? null : JSON.stringify(corps), { status })

const entree = { livre_id: 7, position: 2, total: 5, date_inscription: '2026-12-03T10:00:00Z' }

// Chaque appel à fetch renvoie la réponse suivante de la liste.
function backend(...reponses) {
  const fetch = vi.fn()
  reponses.forEach((r) => fetch.mockResolvedValueOnce(r))
  vi.stubGlobal('fetch', fetch)
  return fetch
}

describe("file d'attente (US09)", () => {
  it("propose de rejoindre la file quand l'étudiant n'y est pas", async () => {
    backend(reponse(404, { detail: "Vous n'êtes pas dans la file d'attente de ce livre." }))
    render(<FileAttente livreId={7} />)
    expect(await screen.findByRole('button', { name: "Rejoindre la file d'attente" })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it("rejoint la file et affiche la position", async () => {
    const fetch = backend(reponse(404, {}), reponse(201, entree))
    render(<FileAttente livreId={7} />)

    fireEvent.click(await screen.findByRole('button', { name: "Rejoindre la file d'attente" }))

    expect(await screen.findByText(/sur 5 dans la file/)).toBeInTheDocument()
    expect(screen.getByText('2e')).toBeInTheDocument()
    expect(fetch).toHaveBeenLastCalledWith('/api/livres/7/file-attente', expect.objectContaining({ method: 'POST' }))
  })

  it('affiche 1er en tête de file', async () => {
    backend(reponse(200, { ...entree, position: 1 }))
    render(<FileAttente livreId={7} />)
    expect(await screen.findByText('1er')).toBeInTheDocument()
  })

  it('quitte la file après confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const fetch = backend(reponse(200, entree), reponse(204))
    render(<FileAttente livreId={7} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Quitter la file' }))

    expect(await screen.findByRole('button', { name: "Rejoindre la file d'attente" })).toBeInTheDocument()
    expect(fetch).toHaveBeenLastCalledWith('/api/livres/7/file-attente/moi', expect.objectContaining({ method: 'DELETE' }))
  })

  it('affiche le message du backend en cas de refus', async () => {
    backend(reponse(404, {}), reponse(409, { detail: 'Un exemplaire est disponible : réservez-le directement.' }))
    render(<FileAttente livreId={7} />)

    fireEvent.click(await screen.findByRole('button', { name: "Rejoindre la file d'attente" }))

    expect(await screen.findByRole('alert')).toHaveTextContent('réservez-le directement')
  })
})
