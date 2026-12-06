import { useState } from 'react'
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { jeton, profil } from './api.js'
import EtatService from './composants/EtatService.jsx'
import PastilleNotifications from './composants/PastilleNotifications.jsx'
import Administration from './pages/Administration.jsx'
import Catalogue from './pages/Catalogue.jsx'
import Connexion from './pages/Connexion.jsx'
import FicheLivre from './pages/FicheLivre.jsx'
import GestionCatalogue from './pages/GestionCatalogue.jsx'
import Guichet from './pages/Guichet.jsx'
import Inscription from './pages/Inscription.jsx'
import MesTickets from './pages/MesTickets.jsx'
import Notifications from './pages/Notifications.jsx'
import TableauDeBord from './pages/TableauDeBord.jsx'

function IconeUtilisateur() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
  )
}

export default function App() {
  const navigate = useNavigate()
  const [utilisateur, setUtilisateur] = useState(() => (jeton.lire() ? profil.lire() : null))
  const role = utilisateur?.role

  function seDeconnecter() {
    jeton.effacer()
    profil.effacer()
    setUtilisateur(null)
    navigate('/connexion')
  }

  return (
    <>
      <header>
        <Link to="/" className="marque">BiblioTicket</Link>
        <nav aria-label="Menu principal">
          <NavLink to="/" end>Catalogue</NavLink>
          {role === 'ETUDIANT' && (
            <>
              <NavLink to="/mes-tickets">Mes tickets</NavLink>
              <NavLink to="/notifications">
                Notifications <PastilleNotifications utilisateur={utilisateur} />
              </NavLink>
            </>
          )}
          {role === 'BIBLIOTHECAIRE' && (
            <>
              <NavLink to="/guichet">Guichet</NavLink>
              <NavLink to="/gestion-catalogue">Gestion du catalogue</NavLink>
            </>
          )}
          {role === 'ADMIN' && (
            <>
              <NavLink to="/tableau-de-bord">Tableau de bord</NavLink>
              <NavLink to="/administration">Administration</NavLink>
            </>
          )}
          {utilisateur ? (
            <div className="session">
              <span className="utilisateur">
                <IconeUtilisateur /> {utilisateur.prenom}
              </span>
              <button type="button" className="deconnexion" onClick={seDeconnecter}>
                Se déconnecter
              </button>
            </div>
          ) : (
            <>
              <NavLink to="/inscription">Inscription</NavLink>
              <NavLink to="/connexion">Connexion</NavLink>
            </>
          )}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Catalogue />} />
          <Route path="/livres/:id" element={<FicheLivre />} />
          <Route path="/mes-tickets" element={<MesTickets />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/connexion" element={<Connexion onConnexion={setUtilisateur} />} />
          <Route path="/inscription" element={<Inscription />} />
          <Route path="/guichet" element={<Guichet />} />
          <Route path="/gestion-catalogue" element={<GestionCatalogue />} />
          <Route path="/tableau-de-bord" element={<TableauDeBord />} />
          <Route path="/administration" element={<Administration />} />
          <Route path="*" element={<p>Page introuvable. <Link to="/">Retour au catalogue</Link></p>} />
        </Routes>
      </main>
      <footer>
        <EtatService />
      </footer>
    </>
  )
}
