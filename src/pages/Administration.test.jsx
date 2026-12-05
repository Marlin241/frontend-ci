import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Administration from './Administration.jsx'

const reponse = (status, corps) => new Response(JSON.stringify(corps), { status })

const fatou = { id: 1, nom: 'Sarr', prenom: 'Fatou', email: 'fatou@biblioticket.sn', actif: true, date_creation: '2026-11-20T09:00:00Z' }
const parametres = { duree_validite_h: 48, quota_tickets: 3, duree_pret_j: 14 }

// Répond selon la méthode et le chemin appelés.
function backend(routes) {
  const fetch = vi.fn((chemin, { method = 'GET' } = {}) => {
    const r = routes[`${method} ${chemin}`]
    return Promise.resolve(typeof r === 'function' ? r() : r)
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

const corpsEnvoye = (fetch, methode, chemin) =>
  JSON.parse(fetch.mock.calls.find(([c, o]) => c === chemin && o?.method === methode)[1].body)

const blocBibliothecaires = () => screen.getByRole('region', { name: 'Bibliothécaires' })
const blocParametres = () => screen.getByRole('region', { name: 'Paramètres' })

describe('administration — bibliothécaires (US14)', () => {
  it('liste les bibliothécaires', async () => {
    backend({
      'GET /api/admin/bibliothecaires': reponse(200, [fatou]),
      'GET /api/admin/parametres': reponse(200, parametres),
    })
    render(<Administration />)
    expect(await screen.findByText('Fatou Sarr')).toBeInTheDocument()
    expect(screen.getByText('fatou@biblioticket.sn')).toBeInTheDocument()
    expect(screen.getByText('Actif')).toBeInTheDocument()
  })

  it('crée un bibliothécaire et l’ajoute à la liste', async () => {
    const moussa = { ...fatou, id: 2, nom: 'Fall', prenom: 'Moussa', email: 'moussa@biblioticket.sn' }
    const fetch = backend({
      'GET /api/admin/bibliothecaires': reponse(200, []),
      'POST /api/admin/bibliothecaires': reponse(201, moussa),
      'GET /api/admin/parametres': reponse(200, parametres),
    })
    render(<Administration />)
    const bloc = within(await screen.findByRole('region', { name: 'Bibliothécaires' }))
    await bloc.findByText('Aucun bibliothécaire pour le moment.')

    fireEvent.change(bloc.getByLabelText('Prénom'), { target: { value: 'Moussa' } })
    fireEvent.change(bloc.getByLabelText('Nom'), { target: { value: 'Fall' } })
    fireEvent.change(bloc.getByLabelText('E-mail'), { target: { value: 'moussa@biblioticket.sn' } })
    fireEvent.change(bloc.getByLabelText('Mot de passe provisoire'), { target: { value: 'motdepasse' } })
    fireEvent.click(bloc.getByRole('button', { name: 'Créer le compte' }))

    expect(await bloc.findByText('Compte créé pour Moussa Fall.')).toBeInTheDocument()
    expect(bloc.getByText('Moussa Fall')).toBeInTheDocument()
    expect(corpsEnvoye(fetch, 'POST', '/api/admin/bibliothecaires')).toEqual({
      nom: 'Fall', prenom: 'Moussa', email: 'moussa@biblioticket.sn', mot_de_passe: 'motdepasse',
    })
  })

  it('affiche le refus du backend (e-mail déjà utilisé)', async () => {
    backend({
      'GET /api/admin/bibliothecaires': reponse(200, []),
      'POST /api/admin/bibliothecaires': reponse(409, { detail: 'Un compte existe déjà avec cet e-mail' }),
      'GET /api/admin/parametres': reponse(200, parametres),
    })
    render(<Administration />)
    const bloc = within(await screen.findByRole('region', { name: 'Bibliothécaires' }))
    await bloc.findByText('Aucun bibliothécaire pour le moment.')

    fireEvent.submit(bloc.getByRole('button', { name: 'Créer le compte' }))

    expect(await bloc.findByRole('alert')).toHaveTextContent('Un compte existe déjà avec cet e-mail')
  })

  it('désactive un compte', async () => {
    const fetch = backend({
      'GET /api/admin/bibliothecaires': reponse(200, [fatou]),
      'PATCH /api/admin/bibliothecaires/1': reponse(200, { ...fatou, actif: false }),
      'GET /api/admin/parametres': reponse(200, parametres),
    })
    render(<Administration />)
    fireEvent.click(await screen.findByRole('button', { name: 'Désactiver' }))

    expect(await screen.findByText('Désactivé')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réactiver' })).toBeInTheDocument()
    expect(corpsEnvoye(fetch, 'PATCH', '/api/admin/bibliothecaires/1')).toEqual({ actif: false })
  })

  it('signale une page réservée à l’administrateur', async () => {
    backend({
      'GET /api/admin/bibliothecaires': reponse(403, { detail: 'Accès refusé' }),
      'GET /api/admin/parametres': reponse(403, { detail: 'Accès refusé' }),
    })
    render(<Administration />)
    expect(await within(blocBibliothecaires()).findByText('Cette page est réservée à l’administrateur.')).toBeInTheDocument()
  })
})

describe('administration — paramètres (US15)', () => {
  it('affiche les paramètres actuels', async () => {
    backend({
      'GET /api/admin/bibliothecaires': reponse(200, []),
      'GET /api/admin/parametres': reponse(200, parametres),
    })
    render(<Administration />)
    expect(await screen.findByLabelText('Validité d’un ticket (heures)')).toHaveValue(48)
    expect(screen.getByLabelText('Tickets actifs par étudiant (tickets)')).toHaveValue(3)
    expect(screen.getByLabelText('Durée d’un prêt (jours)')).toHaveValue(14)
  })

  it('enregistre les nouveaux paramètres', async () => {
    const fetch = backend({
      'GET /api/admin/bibliothecaires': reponse(200, []),
      'GET /api/admin/parametres': reponse(200, parametres),
      'PUT /api/admin/parametres': reponse(200, { ...parametres, duree_validite_h: 24 }),
    })
    render(<Administration />)
    fireEvent.change(await screen.findByLabelText('Validité d’un ticket (heures)'), { target: { value: '24' } })
    fireEvent.click(within(blocParametres()).getByRole('button', { name: 'Enregistrer' }))

    expect(await screen.findByText(/Paramètres enregistrés/)).toBeInTheDocument()
    expect(corpsEnvoye(fetch, 'PUT', '/api/admin/parametres')).toEqual({
      duree_validite_h: 24, quota_tickets: 3, duree_pret_j: 14,
    })
  })
})
