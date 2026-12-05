import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import GestionCatalogue from './GestionCatalogue.jsx'

const livre = {
  id: 1,
  titre: 'Une si longue lettre',
  auteur: 'Mariama Bâ',
  editeur: null,
  annee: 1979,
  categorie: 'Roman',
  image_url: null,
  exemplaires_disponibles: 2,
}

const detail = {
  ...livre,
  isbn: '9782708701731',
  description: null,
  exemplaires: [
    { id: 10, code_inventaire: 'INV-001', statut: 'DISPONIBLE' },
    { id: 11, code_inventaire: 'INV-002', statut: 'EMPRUNTE' },
  ],
}

const reponse = (status, corps) => new Response(corps === null ? null : JSON.stringify(corps), { status })

// Simule le backend : chaque route est une fonction qui renvoie une nouvelle réponse.
function simuler(routes) {
  const appel = vi.fn((url, options = {}) => {
    const route = routes[`${options.method ?? 'GET'} ${url}`]
    return Promise.resolve(route ? route() : reponse(404, { detail: 'Introuvable' }))
  })
  vi.stubGlobal('fetch', appel)
  return appel
}

const envoye = (appel, methode, url) => {
  const [, options] = appel.mock.calls.find(([u, o]) => u === url && (o?.method ?? 'GET') === methode)
  return JSON.parse(options.body)
}

const afficher = () => render(<MemoryRouter><GestionCatalogue /></MemoryRouter>)

describe('gestion du catalogue (US07)', () => {
  it('affiche les livres avec leur disponibilité', async () => {
    simuler({ 'GET /api/livres': () => reponse(200, [livre]) })
    afficher()

    const ligne = await screen.findByRole('row', { name: /Une si longue lettre/ })
    expect(ligne).toHaveTextContent('Mariama Bâ')
    expect(ligne).toHaveTextContent('Roman')
    expect(within(ligne).getByText('2')).toBeInTheDocument()
  })

  it('refuse un formulaire incomplet sans appeler le backend', async () => {
    const appel = simuler({ 'GET /api/livres': () => reponse(200, []) })
    afficher()

    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter un livre' }))
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Le titre, l’auteur et la catégorie sont obligatoires.')
    expect(appel.mock.calls.some(([, o]) => o?.method === 'POST')).toBe(false)
  })

  it('ajoute un livre puis propose ses exemplaires', async () => {
    const livres = []
    const nouveau = { ...livre, id: 2, titre: 'Sunjata', auteur: 'D. T. Niane', categorie: 'Histoire', annee: null }
    const appel = simuler({
      'GET /api/livres': () => reponse(200, livres),
      'POST /api/livres': () => {
        livres.push(nouveau)
        return reponse(201, { ...nouveau, isbn: null, description: null, exemplaires: [] })
      },
      'GET /api/livres/2': () => reponse(200, { ...nouveau, isbn: null, description: null, exemplaires: [] }),
    })
    afficher()

    fireEvent.click(await screen.findByRole('button', { name: 'Ajouter un livre' }))
    fireEvent.change(screen.getByLabelText('Titre'), { target: { value: ' Sunjata ' } })
    fireEvent.change(screen.getByLabelText('Auteur'), { target: { value: 'D. T. Niane' } })
    fireEvent.change(screen.getByLabelText('Catégorie'), { target: { value: 'Histoire' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(await screen.findByText(/Le livre « Sunjata » a été ajouté/)).toBeInTheDocument()
    expect(envoye(appel, 'POST', '/api/livres')).toEqual({
      titre: 'Sunjata',
      auteur: 'D. T. Niane',
      categorie: 'Histoire',
      isbn: null,
      editeur: null,
      annee: null,
      description: null,
      image_url: null,
    })
    expect(await screen.findByText('Aucun exemplaire pour ce livre.')).toBeInTheDocument()
    expect(await screen.findByRole('row', { name: /Sunjata/ })).toBeInTheDocument()
  })

  it('modifie un livre à partir de ses informations actuelles', async () => {
    const appel = simuler({
      'GET /api/livres': () => reponse(200, [livre]),
      'GET /api/livres/1': () => reponse(200, detail),
      'PUT /api/livres/1': () => reponse(200, { ...detail, titre: 'Une si longue lettre (poche)' }),
    })
    afficher()

    fireEvent.click(await screen.findByRole('button', { name: 'Modifier Une si longue lettre' }))
    expect(await screen.findByLabelText('ISBN')).toHaveValue('9782708701731')
    fireEvent.change(screen.getByLabelText('Titre'), { target: { value: 'Une si longue lettre (poche)' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    expect(await screen.findByText('Le livre « Une si longue lettre (poche) » a été modifié.')).toBeInTheDocument()
    expect(envoye(appel, 'PUT', '/api/livres/1')).toMatchObject({
      titre: 'Une si longue lettre (poche)',
      isbn: '9782708701731',
      annee: 1979,
    })
  })

  it('ajoute et retire des exemplaires', async () => {
    const appel = simuler({
      'GET /api/livres': () => reponse(200, [livre]),
      'GET /api/livres/1': () => reponse(200, detail),
      'POST /api/livres/1/exemplaires': () => reponse(201, { id: 12, code_inventaire: 'INV-003', statut: 'DISPONIBLE' }),
      'PATCH /api/exemplaires/10': () => reponse(200, { id: 10, code_inventaire: 'INV-001', statut: 'INDISPONIBLE' }),
    })
    afficher()

    fireEvent.click(await screen.findByRole('button', { name: 'Exemplaires de Une si longue lettre' }))
    expect(await screen.findByText('INV-001')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Retirer l’exemplaire INV-002' })).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Code d’inventaire'), { target: { value: ' INV-003 ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter l’exemplaire' }))
    expect(await screen.findByText('L’exemplaire INV-003 a été ajouté.')).toBeInTheDocument()
    expect(envoye(appel, 'POST', '/api/livres/1/exemplaires')).toEqual({ code_inventaire: 'INV-003' })

    fireEvent.click(screen.getByRole('button', { name: 'Retirer l’exemplaire INV-001' }))
    expect(await screen.findByText('L’exemplaire INV-001 a été retiré.')).toBeInTheDocument()
    expect(envoye(appel, 'PATCH', '/api/exemplaires/10')).toEqual({ retirer: true })
  })

  it('retire un livre après confirmation', async () => {
    const livres = [livre]
    simuler({
      'GET /api/livres': () => reponse(200, livres),
      'DELETE /api/livres/1': () => {
        livres.length = 0
        return reponse(204, null)
      },
    })
    afficher()

    fireEvent.click(await screen.findByRole('button', { name: 'Retirer Une si longue lettre' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirmer le retrait' }))

    expect(await screen.findByText('Le livre « Une si longue lettre » a été retiré du catalogue.')).toBeInTheDocument()
    expect(await screen.findByText('Aucun livre dans le catalogue.')).toBeInTheDocument()
  })

  it('affiche le refus du backend quand un exemplaire est emprunté', async () => {
    simuler({
      'GET /api/livres': () => reponse(200, [livre]),
      'DELETE /api/livres/1': () => reponse(409, { detail: 'Un exemplaire est réservé ou emprunté' }),
    })
    afficher()

    fireEvent.click(await screen.findByRole('button', { name: 'Retirer Une si longue lettre' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirmer le retrait' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Un exemplaire est réservé ou emprunté')
    expect(screen.getByRole('row', { name: /Une si longue lettre/ })).toBeInTheDocument()
  })
})
describe('le panneau ouvert depuis le tableau est amené à l’écran', () => {
  const preparer = () => {
    const defiler = vi.fn()
    Element.prototype.scrollIntoView = defiler
    simuler({ 'GET /api/livres': () => reponse(200, [livre]), 'GET /api/livres/1': () => reponse(200, detail) })
    afficher()
    return defiler
  }

  it('à la modification d’un livre', async () => {
    const defiler = preparer()
    const bouton = await screen.findByRole('button', { name: 'Modifier Une si longue lettre' })
    expect(defiler).not.toHaveBeenCalled()
    fireEvent.click(bouton)
    await screen.findByRole('heading', { name: 'Modifier le livre' })
    await vi.waitFor(() => expect(defiler).toHaveBeenCalled())
    expect(defiler.mock.contexts[0]).toContainElement(screen.getByRole('heading', { name: 'Modifier le livre' }))
    delete Element.prototype.scrollIntoView
  })

  it('à chaque demande des exemplaires, même deux fois pour le même livre', async () => {
    const defiler = preparer()
    const bouton = await screen.findByRole('button', { name: 'Exemplaires de Une si longue lettre' })
    fireEvent.click(bouton)
    await screen.findByText('INV-001')
    expect(defiler).toHaveBeenCalledTimes(1)
    fireEvent.click(bouton)
    await vi.waitFor(() => expect(defiler).toHaveBeenCalledTimes(2))
    delete Element.prototype.scrollIntoView
  })
})
