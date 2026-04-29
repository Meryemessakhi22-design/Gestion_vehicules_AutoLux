import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { utilisateur, deconnecter } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const isDashboard = location.pathname.includes('dashboard');

  const handleDeconnexion = () => { deconnecter(); navigate('/login'); };

  if (!utilisateur) return null;

  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex justify-between items-center">

        {/* Logo + retour dashboard */}
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(
            utilisateur.role === 'ADMIN'  ? '/admin/dashboard'  :
            utilisateur.role === 'AGENT'  ? '/agent/dashboard'  :
            '/client/dashboard'
          )} className="flex items-center gap-2 hover:opacity-80 transition">
            <span className="text-2xl">🚗</span>
            <span className="text-amber-500 font-bold text-lg">AutoLux</span>
          </button>

          {/* Bouton retour dashboard si pas déjà dessus */}
          {!isDashboard && (
            <button onClick={() => navigate(
              utilisateur.role === 'ADMIN'  ? '/admin/dashboard'  :
              utilisateur.role === 'AGENT'  ? '/agent/dashboard'  :
              '/client/dashboard'
            )} className="bg-gray-800 text-gray-300 px-3 py-1.5 rounded-lg text-xs hover:bg-gray-700 transition flex items-center gap-1">
              ← Dashboard
            </button>
          )}
        </div>

        {/* Navigation selon rôle */}
        <div className="flex items-center gap-2">

          {/* ADMIN + AGENT */}
          {(utilisateur.role === 'ADMIN' || utilisateur.role === 'AGENT') && (
            <>
              <button onClick={() => navigate('/vehicules')}
                className={`px-3 py-1.5 rounded-lg text-sm transition ${
                  location.pathname === '/vehicules'
                    ? 'bg-amber-500 text-black font-bold'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}>
                🚗 Véhicules
              </button>
              <button onClick={() => navigate('/reservations-agent')}
                className={`px-3 py-1.5 rounded-lg text-sm transition ${
                  location.pathname === '/reservations-agent'
                    ? 'bg-amber-500 text-black font-bold'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}>
                📋 Réservations
              </button>
            </>
          )}

          {/* ADMIN seulement */}
          {utilisateur.role === 'ADMIN' && (
            <button onClick={() => navigate('/admin/users')}
              className={`px-3 py-1.5 rounded-lg text-sm transition ${
                location.pathname === '/admin/users'
                  ? 'bg-amber-500 text-black font-bold'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}>
              👥 Utilisateurs
            </button>
          )}

          {/* CLIENT */}
          {utilisateur.role === 'CLIENT' && (
            <>
              <button onClick={() => navigate('/vehicules')}
                className={`px-3 py-1.5 rounded-lg text-sm transition ${
                  location.pathname === '/vehicules'
                    ? 'bg-amber-500 text-black font-bold'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}>
                🚗 Véhicules
              </button>
              <button onClick={() => navigate('/mes-reservations')}
                className={`px-3 py-1.5 rounded-lg text-sm transition ${
                  location.pathname === '/mes-reservations'
                    ? 'bg-amber-500 text-black font-bold'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}>
                📅 Mes réservations
              </button>
            </>
          )}

          <span className="text-gray-600 text-sm mx-1">|</span>
          <span className="text-gray-400 text-xs">{utilisateur.nom}</span>
          <button onClick={handleDeconnexion}
            className="bg-red-500/20 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg text-sm hover:bg-red-500/30 transition">
            Déconnexion
          </button>
        </div>
      </div>
    </nav>
  );
}