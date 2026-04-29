import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function ClientDashboard() {
  const { utilisateur } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-12">

        {/* Bienvenue */}
        <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 text-center mb-6">
          <div className="text-6xl mb-4">👤</div>
          <h1 className="text-2xl font-bold text-white">
            Bienvenue, {utilisateur?.nom} !
          </h1>
          <p className="text-amber-500 font-semibold mt-1">CLIENT</p>
          <p className="text-gray-500 text-sm mt-1">{utilisateur?.email}</p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 gap-4">
          <button onClick={() => navigate('/vehicules')}
            className="bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl p-5 text-left transition flex items-center gap-4">
            <span className="text-3xl">🚗</span>
            <div>
              <p className="font-bold text-lg">Voir les véhicules</p>
              <p className="text-sm opacity-70">Parcourez et réservez une voiture</p>
            </div>
          </button>

          <button onClick={() => navigate('/mes-reservations')}
            className="bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl p-5 text-left transition flex items-center gap-4 border border-gray-700">
            <span className="text-3xl">📅</span>
            <div>
              <p className="font-bold text-lg">Mes réservations</p>
              <p className="text-sm text-gray-400">Voir l'historique et le statut</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}