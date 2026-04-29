import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reservationService } from '../services/reservationService';

const STATUTS = {
  CONFIRMEE: 'bg-green-500/20 text-green-400 border-green-500/30',
  ANNULEE:   'bg-red-500/20 text-red-400 border-red-500/30',
  TERMINEE:  'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

export default function MesReservations() {
  const [reservations, setReservations] = useState([]);
  const [chargement, setChargement] = useState(true);
  const navigate = useNavigate();

  const charger = async () => {
    try {
      const res = await reservationService.mesReservations();
      setReservations(res.data.data);
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => { charger(); }, []);

  const annuler = async (id) => {
    if (!confirm('Annuler cette réservation ?')) return;
    try {
      await reservationService.annuler(id);
      charger();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-white">📅 Mes Réservations</h1>
          <button onClick={() => navigate('/vehicules')}
            className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2 rounded-lg text-sm">
            + Nouvelle réservation
          </button>
        </div>

        {chargement ? (
          <div className="text-center text-gray-400 py-20">Chargement...</div>
        ) : reservations.length === 0 ? (
          <div className="text-center text-gray-500 py-20">Aucune réservation</div>
        ) : (
          <div className="space-y-4">
            {reservations.map((r) => (
              <div key={r._id} className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-white font-bold">
                      {r.vehicule_id?.marque} {r.vehicule_id?.modele}
                    </h3>
                    <p className="text-gray-500 text-sm">{r.vehicule_id?.immatriculation}</p>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full border ${STATUTS[r.statut]}`}>
                    {r.statut}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4 text-sm">
                  <div>
                    <p className="text-gray-500">Début</p>
                    <p className="text-white">{new Date(r.date_debut).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Fin</p>
                    <p className="text-white">{new Date(r.date_fin).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Prix total</p>
                    <p className="text-amber-500 font-bold">{r.prix_total} MAD</p>
                  </div>
                </div>

                {r.statut === 'CONFIRMEE' && (
                  <button onClick={() => annuler(r._id)}
                    className="mt-4 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg px-4 py-2 text-sm hover:bg-red-500/30 transition">
                    Annuler la réservation
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}  