// Tous les appels à l'API passent par ici, avec des chemins relatifs (/api/...).
const CLE_JETON = 'biblioticket.jeton'

export const jeton = {
  lire: () => localStorage.getItem(CLE_JETON),
  enregistrer: (valeur) => localStorage.setItem(CLE_JETON, valeur),
  effacer: () => localStorage.removeItem(CLE_JETON),
}

// Profil de la personne connectée (prénom, rôle…), gardé pour que le menu l'affiche après un rechargement.
const CLE_PROFIL = 'biblioticket.profil'

export const profil = {
  lire: () => {
    try {
      return JSON.parse(localStorage.getItem(CLE_PROFIL))
    } catch {
      return null
    }
  },
  enregistrer: (valeur) => localStorage.setItem(CLE_PROFIL, JSON.stringify(valeur)),
  effacer: () => localStorage.removeItem(CLE_PROFIL),
}

// Exemple : await api('/api/livres')
//           await api('/api/tickets', { method: 'POST', corps: { livre_id: 1 } })
export async function api(chemin, { corps, headers, ...options } = {}) {
  const entetes = { ...headers }
  if (corps !== undefined) entetes['Content-Type'] = 'application/json'
  if (jeton.lire()) entetes.Authorization = `Bearer ${jeton.lire()}`

  let reponse
  try {
    reponse = await fetch(chemin, {
      ...options,
      headers: entetes,
      body: corps === undefined ? undefined : JSON.stringify(corps),
    })
  } catch {
    throw new Error('Connexion impossible. Vérifiez votre réseau.')
  }

  const donnees = await reponse.json().catch(() => null)
  if (!reponse.ok) {
    const detail = typeof donnees?.detail === 'string' ? donnees.detail : null
    const erreur = new Error(detail ?? `Une erreur est survenue (${reponse.status}).`)
    erreur.statut = reponse.status
    throw erreur
  }
  return donnees
}
