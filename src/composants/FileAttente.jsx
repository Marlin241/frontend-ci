// File d'attente d'un livre indisponible (US09).
// À placer dans la fiche livre quand aucun exemplaire n'est disponible :
//   <FileAttente livreId={livre.id} />
import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'

const RAFRAICHISSEMENT_MS = 30_000

const ordinal = (n) => (n === 1 ? '1er' : `${n}e`)

export default function FileAttente({ livreId }) {
  const url = `/api/livres/${livreId}/file-attente`
  const [entree, setEntree] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')

  const actualiser = useCallback(async () => {
    try {
      setEntree(await api(`${url}/moi`))
      setErreur('')
    } catch (e) {
      if (e.statut === 404) setEntree(null) // pas inscrit dans la file
      else setErreur(e.message)
    } finally {
      setChargement(false)
    }
  }, [url])

  // La position change quand d'autres quittent la file ou sont servis.
  useEffect(() => {
    actualiser()
    const minuteur = setInterval(actualiser, RAFRAICHISSEMENT_MS)
    return () => clearInterval(minuteur)
  }, [actualiser])

  async function agir(action) {
    setEnvoi(true)
    setErreur('')
    try {
      await action()
    } catch (e) {
      setErreur(e.message)
    } finally {
      setEnvoi(false)
    }
  }

  const rejoindre = () => agir(async () => setEntree(await api(url, { method: 'POST' })))

  const quitter = () => {
    if (!window.confirm('Quitter la file ? Vous perdrez votre place.')) return
    agir(async () => {
      await api(`${url}/moi`, { method: 'DELETE' })
      setEntree(null)
    })
  }

  if (chargement) return <p className="discret">Chargement de la file d'attente…</p>

  return (
    <section className={entree ? 'file-attente inscrit' : 'file-attente'} aria-live="polite">
      <h2>File d'attente</h2>

      {entree ? (
        <>
          <p className="position">
            Vous êtes <strong>{ordinal(entree.position)}</strong> sur {entree.total} dans la file.
          </p>
          <p className="discret">
            Dès qu'un exemplaire revient, un ticket est créé pour vous ; retirez-le avant la date indiquée sur votre ticket.
          </p>
          <button type="button" onClick={quitter} disabled={envoi}>Quitter la file</button>
        </>
      ) : (
        <>
          <p>Aucun exemplaire n'est disponible pour le moment.</p>
          <button type="button" onClick={rejoindre} disabled={envoi}>
            {envoi ? 'Inscription…' : "Rejoindre la file d'attente"}
          </button>
          <p>Si c'est votre tour, regardez la page Mes tickets.</p> 
        </>
      )}

      {erreur && <p className="etat-erreur" role="alert">{erreur}</p>}
    </section>
  )
}
