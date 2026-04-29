import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { vehiculeService } from '../services/vehiculeService';
import { reservationService } from '../services/reservationService';

export default function Reserver() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicule, setVehicule] = useState(null);
  const [form, setForm] = useState({ date_debut: '', date_fin: '' });
  const [prix, setPrix] = useState(null);
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    vehiculeService.getUn(id).then(res => setVehicule(res.data.data));
  }, [id]);

  useEffect(() => {
    if (form.date_debut && form.date_fin && vehicule) {
      const jours = Math.ceil(
        (new Date(form.date_fin) - new Date(form.date_debut)) / (1000 * 60 * 60 * 24)
      );
      if (jours > 0) setPrix(jours * vehicule.prix_par_jour);
      else setPrix(null);
    }
  }, [form, vehicule]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);
    try {
      await reservationService.creer({ vehicule_id: id, ...form });
      setSucces('✅ Réservation confirmée avec succès !');
      setTimeout(() => navigate('/mes-reservations'), 2000);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la réservation');
    } finally {
      setChargement(false);
    }
  };

  if (!vehicule) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
      Chargement...
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 p-6 flex items-center justify-center">
      <div className="w-full max-w-md">
        <button onClick={() => navigate('/vehicules')}
          className="text-gray-400 hover:text-white mb-6 flex items-center gap-2">
          ← Retour
        </button>

        <div className="bg-gray-900 rounded-2xl overflow-hidden">
          <div className="h-48 bg-gray-800">
            {vehicule.image_url ? (
              <img src={`http://localhost:5000${vehicule.image_url}`} alt=""
                className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl">🚗</div>
            )}
          </div>

          <div className="p-6">
            <h2 className="text-2xl font-bold text-white">{vehicule.marque} {vehicule.modele}</h2>
            <p className="text-amber-500 font-semibold">{vehicule.prix_par_jour} MAD / jour</p>

            {succes && (
              <div className="bg-green-500/10 border border-green-500 text-green-400 rounded-lg p-3 my-4 text-sm">
                {succes}
              </div>
            )}
            {erreur && (
              <div className="bg-red-500/10 border border-red-500 text-red-400 rounded-lg p-3 my-4 text-sm">
                {erreur}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="text-gray-400 text-sm block mb-1">Date de début</label>
                <input type="date" value={form.date_debut}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={e => setForm({...form, date_debut: e.target.value})} required
                  className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>

              <div>
                <label className="text-gray-400 text-sm block mb-1">Date de fin</label>
                <input type="date" value={form.date_fin}
                  min={form.date_debut || new Date().toISOString().split('T')[0]}
                  onChange={e => setForm({...form, date_fin: e.target.value})} required
                  className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>

              {prix && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 text-center">
                  <p className="text-gray-400 text-sm">Prix estimé</p>
                  <p className="text-amber-500 text-3xl font-bold">{prix} MAD</p>
                </div>
              )}

              <button type="submit" disabled={chargement}
                className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-3 transition disabled:opacity-50">
                {chargement ? 'Réservation en cours...' : '✅ Confirmer la réservation'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}