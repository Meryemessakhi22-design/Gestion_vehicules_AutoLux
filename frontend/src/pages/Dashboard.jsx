import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';


export default function Dashboard() {
  const { utilisateur, deconnecter } = useAuth();
  const navigate = useNavigate();

  const handleDeconnexion = () => {
    deconnecter();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="bg-gray-900 rounded-2xl p-8 text-center">
        <div className="text-5xl mb-4">
          {utilisateur?.role === 'ADMIN' ? '👑' : utilisateur?.role === 'AGENT' ? '🧑‍💼' : '🚗'}
        </div>
        <h1 className="text-2xl font-bold text-white">Bienvenue, {utilisateur?.nom} !</h1>
        <p className="text-amber-500 font-semibold mt-1">{utilisateur?.role}</p>
        <p className="text-gray-500 text-sm mt-2">{utilisateur?.email}</p>

        {/* Boutons navigation */}
        <div className="mt-6 flex flex-col gap-3">

          {/* Véhicules — visible par tous */}
          <button onClick={() => navigate('/vehicules')}
            className="bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-lg px-6 py-2 hover:bg-amber-500/30 transition">
            🚗 Gérer les véhicules
          </button>

          {/* Déconnexion */}
          <button onClick={handleDeconnexion}
            className="bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg px-6 py-2 hover:bg-red-500/30 transition">
            Se déconnecter
          </button>

          {utilisateur?.role === 'CLIENT' && (
            <button onClick={() => navigate('/mes-reservations')}
              className="bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg px-6 py-2 hover:bg-blue-500/30 transition">
              📅 Mes réservations
            </button>
          )}

          {(utilisateur?.role === 'ADMIN' || utilisateur?.role === 'AGENT') && (
            <button onClick={() => navigate('/retours')}
              className="bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg px-6 py-2 hover:bg-blue-500/30 transition">
              🔄 Gérer les retours
            </button>
          )}

          {(utilisateur?.role === 'ADMIN' || utilisateur?.role === 'AGENT') && (
            <button onClick={() => navigate('/reservations-agent')}
              className="bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-lg px-6 py-2 hover:bg-purple-500/30 transition">
              📋 Réservations & Historique
            </button>
          )}

          {utilisateur?.role === 'ADMIN' && (
            <button onClick={() => navigate('/admin/users')}
              className="bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-lg px-6 py-2 hover:bg-purple-500/30 transition">
              👥 Gestion des utilisateurs
            </button>
          )}
        </div>
      </div>
    </div>
  );
}