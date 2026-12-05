import { Link, NavLink, Route, Routes } from 'react-router-dom'
import EtatService from './composants/EtatService.jsx'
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

export default function App() {
  return (
    <>
      <header>
        <Link to="/" className="marque">BiblioTicket</Link>
        <nav aria-label="Menu principal">
          <NavLink to="/" end>Catalogue</NavLink>
          <NavLink to="/mes-tickets">Mes tickets</NavLink>
          <NavLink to="/guichet">Guichet</NavLink>
          <NavLink to="/notifications">Notifications</NavLink>
          <NavLink to="/inscription">Inscription</NavLink>
          <NavLink to="/connexion">Connexion</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Catalogue />} />
          <Route path="/livres/:id" element={<FicheLivre />} />
          <Route path="/mes-tickets" element={<MesTickets />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/connexion" element={<Connexion />} />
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
