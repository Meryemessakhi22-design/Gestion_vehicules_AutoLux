import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

export default function GestionRetours() {
  const [reservations, setReservations]         = useState([]);
  const [chargement, setChargement]             = useState(true);
  const [showModal, setShowModal]               = useState(false);
  const [reservationChoisie, setReservationChoisie] = useState(null);
  const [form, setForm]                         = useState({ etat_vehicule: 'BON', commentaire: '' });
  const [resultat, setResultat]                 = useState(null);
  const [nouveauKm, setNouveauKm]               = useState('');
  const [alerteKm, setAlerteKm]                 = useState(false); // ✅ corrigé setAlerte → setAlerteKm
  const navigate = useNavigate();

  const charger = async () => {
    try {
      const res = await api.get('/reservations');
      setReservations(res.data.data.filter(r => r.statut === 'CONFIRMEE'));
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => { charger(); }, []);

  const ouvrirRetour = (r) => {
    setReservationChoisie(r);
    setForm({ etat_vehicule: 'BON', commentaire: '' });
    setNouveauKm(r.vehicule_id?.kilometrage || '');
    setResultat(null);
    setAlerteKm(false); 
    setShowModal(true);
  };

  const handleRetour = async (e) => {
    e.preventDefault();
    try {
      // 1. Mettre à jour kilométrage si changé
      if (nouveauKm && Number(nouveauKm) !== reservationChoisie.vehicule_id?.kilometrage) {
        const resKm = await api.patch(
          `/vehicules/${reservationChoisie.vehicule_id._id}/kilometrage`,
          { kilometrage: Number(nouveauKm) }
        );
        if (resKm.data.alerte_maintenance) setAlerteKm(true);
      }
      // 2. Valider retour
      const res = await api.post(`/reservations/${reservationChoisie._id}/retour`, form);
      setResultat({ ...res.data, alerte_km: alerteKm });
      charger();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  const joursRestants = (date_fin) => {
    const fin  = new Date(date_fin);
    const auj  = new Date();
    return Math.ceil((fin - auj) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      <div className="max-w-5xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">🔄 Gestion des Retours</h1>
            <p className="text-gray-400 text-sm mt-1">
              {reservations.length} réservation(s) en cours
            </p>
          </div>
        </div>

        {chargement ? (
          <div className="text-center text-gray-400 py-20">Chargement...</div>
        ) : reservations.length === 0 ? (
          <div className="text-center text-gray-500 py-20">
            Aucune réservation en cours
          </div>
        ) : (
          <div className="space-y-4">
            {reservations.map((r) => {
              const jours = joursRestants(r.date_fin);
              return (
                <div key={r._id} className={`bg-gray-900 rounded-2xl p-5 border ${
                  jours < 0 ? 'border-red-500/50' : 'border-gray-800'
                }`}>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <h3 className="text-white font-bold text-lg">
                          {r.vehicule_id?.marque} {r.vehicule_id?.modele}
                        </h3>
                        <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs px-2 py-1 rounded-full">
                          EN COURS
                        </span>
                        {jours < 0 && (
                          <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-xs px-2 py-1 rounded-full">
                            ⚠️ {Math.abs(jours)} jour(s) de retard
                          </span>
                        )}
                        {r.vehicule_id?.kilometrage >= 10000 && (
                          <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs px-2 py-1 rounded-full">
                            🔧 Maintenance requise
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500 text-xs">Client</p>
                          <p className="text-white">{r.client_id?.utilisateur_id?.nom || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs">Date début</p>
                          <p className="text-white">{new Date(r.date_debut).toLocaleDateString('fr-FR')}</p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs">Date fin prévue</p>
                          <p className={jours < 0 ? 'text-red-400 font-bold' : 'text-white'}>
                            {new Date(r.date_fin).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500 text-xs">Prix total</p>
                          <p className="text-amber-500 font-bold">{r.prix_total} MAD</p>
                          {jours < 0 && (
                            <p className="text-red-400 text-xs">
                              +{Math.round(Math.abs(jours) * r.vehicule_id?.prix_par_jour * 1.5)} MAD pénalité
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-2">
                        {jours >= 0 ? (
                          <p className="text-green-400 text-xs">✅ {jours} jour(s) restant(s)</p>
                        ) : null}
                        <p className="text-gray-500 text-xs">
                          🛣️ Km actuel : {r.vehicule_id?.kilometrage?.toLocaleString()} km
                        </p>
                      </div>
                    </div>

                    <button onClick={() => ouvrirRetour(r)}
                      className="ml-4 bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2 rounded-lg text-sm transition whitespace-nowrap">
                      🔄 Valider retour
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal retour — ✅ kilométrage est DANS la modal */}
      {showModal && reservationChoisie && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">

            {!resultat ? (
              <>
                <h2 className="text-xl font-bold text-white mb-1">🔄 Valider le retour</h2>
                <p className="text-gray-400 text-sm mb-4">
                  {reservationChoisie.vehicule_id?.marque} {reservationChoisie.vehicule_id?.modele}
                  {' — '}{reservationChoisie.client_id?.utilisateur_id?.nom}
                </p>

                {/* Résumé dates */}
                <div className="bg-gray-800 rounded-xl p-3 mb-4 text-sm space-y-2">
                  <div className="flex justify-between text-gray-400">
                    <span>Date retour prévue</span>
                    <span className="text-white">
                      {new Date(reservationChoisie.date_fin).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Date retour réelle</span>
                    <span className="text-amber-500 font-bold">
                      {new Date().toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Prix initial</span>
                    <span className="text-white font-bold">{reservationChoisie.prix_total} MAD</span>
                  </div>
                  {joursRestants(reservationChoisie.date_fin) < 0 && (
                    <>
                      <div className="border-t border-gray-700 pt-2 flex justify-between">
                        <span className="text-red-400">⚠️ Retard</span>
                        <span className="text-red-400 font-bold">
                          {Math.abs(joursRestants(reservationChoisie.date_fin))} jour(s)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-red-400">Pénalité estimée</span>
                        <span className="text-red-400 font-bold">
                          +{Math.round(Math.abs(joursRestants(reservationChoisie.date_fin)) * reservationChoisie.vehicule_id?.prix_par_jour * 1.5)} MAD
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-gray-700 pt-2">
                        <span className="text-white font-bold">Prix final estimé</span>
                        <span className="text-amber-500 font-bold text-lg">
                          {reservationChoisie.prix_total + Math.round(Math.abs(joursRestants(reservationChoisie.date_fin)) * reservationChoisie.vehicule_id?.prix_par_jour * 1.5)} MAD
                        </span>
                      </div>
                    </>
                  )}
                </div>

                <form onSubmit={handleRetour} className="space-y-4">

                  {/* ✅ Kilométrage — bien DANS le form */}
                  <div>
                    <label className="text-gray-400 text-sm block mb-1">
                      🛣️ Kilométrage
                    </label>
                    <div className="bg-gray-800 rounded-xl p-3">
                      <p className="text-gray-500 text-xs mb-2">
                        Actuel : <span className="text-white font-bold">
                          {reservationChoisie.vehicule_id?.kilometrage?.toLocaleString()} km
                        </span>
                      </p>
                      <input
                        type="number"
                        value={nouveauKm}
                        onChange={e => setNouveauKm(e.target.value)}
                        min={reservationChoisie.vehicule_id?.kilometrage}
                        className="w-full bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        placeholder="Nouveau kilométrage"
                      />
                      {Number(nouveauKm) >= 10000 && (
                        <p className="text-orange-400 text-xs mt-2">
                          ⚠️ Alerte : kilométrage dépasse 10 000 km → maintenance recommandée
                        </p>
                      )}
                    </div>
                  </div>

                  {/* État véhicule */}
                  <div>
                    <label className="text-gray-400 text-sm block mb-1">État du véhicule</label>
                    <select value={form.etat_vehicule}
                      onChange={e => setForm({ ...form, etat_vehicule: e.target.value })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500">
                      <option value="BON">✅ Bon état → Disponible</option>
                      <option value="ENDOMMAGE">⚠️ Endommagé → Maintenance</option>
                    </select>
                  </div>

                  {/* Commentaire */}
                  <div>
                    <label className="text-gray-400 text-sm block mb-1">Commentaire (optionnel)</label>
                    <textarea value={form.commentaire}
                      onChange={e => setForm({ ...form, commentaire: e.target.value })} rows={2}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      placeholder="Remarques sur l'état du véhicule..." />
                  </div>

                  <div className="flex gap-3">
                    <button type="button" onClick={() => setShowModal(false)}
                      className="flex-1 bg-gray-800 text-gray-400 rounded-lg py-3 hover:bg-gray-700 transition">
                      Annuler
                    </button>
                    <button type="submit"
                      className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-3 transition">
                      Confirmer retour
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* Résultat */
              <div className="text-center">
                <div className="text-5xl mb-4">
                  {resultat.data?.jours_retard > 0 ? '⚠️' : '✅'}
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Retour validé !</h2>
                <p className="text-gray-400 text-sm mb-4">{resultat.message}</p>

                {/* Alerte kilométrage */}
                {(resultat?.alerte_km || alerteKm) && (
                  <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-3 mb-4">
                    <p className="text-orange-400 font-bold">🔧 Alerte Maintenance !</p>
                    <p className="text-white text-sm font-medium">
                      {reservationChoisie?.vehicule_id?.marque} {reservationChoisie?.vehicule_id?.modele}
                    </p>
                    <p className="text-orange-400 text-sm font-bold">
                      {reservationChoisie?.vehicule_id?.immatriculation}
                    </p>
                    <p className="text-gray-400 text-xs mt-1">
                      Kilométrage dépasse 10 000 km — maintenance requise
                    </p>
                  </div>
                )}

                {/* Pénalité */}
                {resultat.data?.penalite > 0 && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-4">
                    <p className="text-red-400 text-sm">Pénalité de retard</p>
                    <p className="text-red-400 text-2xl font-bold">{resultat.data.penalite} MAD</p>
                    <p className="text-gray-500 text-xs">
                      {resultat.data.jours_retard} jour(s) × prix/jour × 1.5
                    </p>
                  </div>
                )}

                {/* Statut véhicule */}
                <div className="bg-gray-800 rounded-xl p-3 mb-4 text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Nouveau statut véhicule</span>
                    <span className={resultat.data?.nouvel_etat_vehicule === 'DISPONIBLE'
                      ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>
                      {resultat.data?.nouvel_etat_vehicule}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Nouveau kilométrage</span>
                    <span className="text-white font-bold">
                      {Number(nouveauKm).toLocaleString()} km
                    </span>
                  </div>
                </div>

                <button onClick={() => setShowModal(false)}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-3 transition">
                  Fermer
                </button>

                // Dans le bloc resultat, après le bouton Fermer :
{resultat && reservationChoisie && (
  <button
    onClick={() => {
      const token = localStorage.getItem('token');
      fetch(`http://localhost:5000/api/export/pdf/retour/${reservationChoisie._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => res.blob())
      .then(blob => {
        const link = document.createElement('a');
        link.href  = URL.createObjectURL(blob);
        link.download = `retour-${reservationChoisie._id}.pdf`;
        link.click();
      });
    }}
    className="w-full mt-3 bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold rounded-lg py-3 hover:bg-blue-500/30 transition">
    📄 Télécharger le reçu PDF
  </button>
)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}