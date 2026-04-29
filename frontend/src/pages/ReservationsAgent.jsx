import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';          // ← un seul import api
import Navbar from '../components/Navbar';
import ExportButtons from '../components/ExportButtons';

const ONGLETS = ['EN COURS', 'HISTORIQUE'];

export default function ReservationsAgent() {
  const [onglet, setOnglet]           = useState('EN COURS');
  const [enCours, setEnCours]         = useState([]);
  const [historique, setHistorique]   = useState([]);
  const [chargement, setChargement]   = useState(true);
  const [recherche, setRecherche]     = useState('');
  const [filtreDate, setFiltreDate]   = useState('');
  const [showModal, setShowModal]     = useState(false);
  const [reservationChoisie, setReservationChoisie] = useState(null);
  const [form, setForm]               = useState({ etat_vehicule: 'BON', commentaire: '' });
  const [resultat, setResultat]       = useState(null);
  const navigate = useNavigate();

  const charger = async () => {
    setChargement(true);
    try {
      const [resEnCours, resHistorique] = await Promise.all([
        api.get('/reservations'),
        api.get('/reservations/historique')
      ]);
      setEnCours(resEnCours.data.data.filter(r => r.statut === 'CONFIRMEE'));
      setHistorique(resHistorique.data.data);
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => { charger(); }, []);

  const joursRetard = (date_fin) => {
    const fin = new Date(date_fin);
    const auj = new Date();
    return Math.ceil((auj - fin) / (1000 * 60 * 60 * 24));
  };

  const filtrer = (liste) => {
    return liste.filter(r => {
      const vehicule = `${r.vehicule_id?.marque} ${r.vehicule_id?.modele} ${r.vehicule_id?.immatriculation}`.toLowerCase();
      const client   = `${r.client_id?.utilisateur_id?.nom} ${r.client_id?.utilisateur_id?.email}`.toLowerCase();
      const q        = recherche.toLowerCase();
      if (recherche && !vehicule.includes(q) && !client.includes(q)) return false;
      if (filtreDate) {
        const dateDebut = new Date(r.date_debut).toISOString().split('T')[0];
        if (dateDebut < filtreDate) return false;
      }
      return true;
    });
  };

  const enCoursFiltres    = filtrer(enCours);
  const historiqueFiltres = filtrer(historique);

  const ouvrirRetour = (r) => {
    setReservationChoisie(r);
    setForm({ etat_vehicule: 'BON', commentaire: '' });
    setResultat(null);
    setShowModal(true);
  };

  const handleRetour = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/reservations/${reservationChoisie._id}/retour`, form);
      setResultat(res.data);
      charger();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  const exporterPDF = async (id) => {
    try {
      const res = await api.get(`/export/pdf/retour/${id}`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href     = URL.createObjectURL(blob);
      link.download = `retour-${id}.pdf`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      alert("Erreur lors de l'export PDF");
    }
  };

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">📋 Réservations</h1>
            <p className="text-gray-400 text-sm mt-1">
              {enCours.length} en cours · {historique.length} dans l'historique
            </p>
          </div>
          <ExportButtons type={onglet === 'EN COURS' ? 'reservations' : 'historique'} />
        </div>

        {/* Onglets */}
        <div className="flex gap-2 mb-4">
          {ONGLETS.map(o => (
            <button key={o} onClick={() => setOnglet(o)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
                onglet === o ? 'bg-amber-500 text-black' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}>
              {o === 'EN COURS'
                ? `🔵 En cours (${enCoursFiltres.length})`
                : `📚 Historique (${historiqueFiltres.length})`}
            </button>
          ))}
        </div>

        {/* Filtres */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <input type="text" placeholder="🔍 Rechercher client ou véhicule..."
            value={recherche} onChange={e => setRecherche(e.target.value)}
            className="flex-1 min-w-48 bg-gray-800 text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
          <input type="date" value={filtreDate} onChange={e => setFiltreDate(e.target.value)}
            className="bg-gray-800 text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
          <button onClick={() => { setRecherche(''); setFiltreDate(''); }}
            className="bg-gray-800 text-gray-400 px-4 py-2 rounded-xl text-sm hover:bg-gray-700 transition">
            🔄 Reset
          </button>
        </div>

        {chargement ? (
          <div className="text-center text-gray-400 py-20">Chargement...</div>
        ) : onglet === 'EN COURS' ? (

          enCoursFiltres.length === 0 ? (
            <div className="text-center text-gray-500 py-20">Aucune réservation en cours</div>
          ) : (
            <div className="space-y-4">
              {enCoursFiltres.map(r => {
                const retard   = joursRetard(r.date_fin);
                const enRetard = retard > 0;
                return (
                  <div key={r._id}
                    className={`bg-gray-900 rounded-2xl p-5 border ${enRetard ? 'border-red-500/50' : 'border-gray-800'}`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs px-2 py-1 rounded-full">
                            EN COURS
                          </span>
                          {enRetard && (
                            <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-xs px-2 py-1 rounded-full">
                              ⚠️ RETARD {retard} jour(s)
                            </span>
                          )}
                          {r.client_id?.statut === 'FIDEL' && (
                            <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs px-2 py-1 rounded-full">
                              ⭐ Fidèle
                            </span>
                          )}
                        </div>
                        <h3 className="text-white font-bold text-lg mb-1">
                          {r.vehicule_id?.marque} {r.vehicule_id?.modele}
                        </h3>
                        <p className="text-gray-500 text-xs mb-3">{r.vehicule_id?.immatriculation}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                          <div>
                            <p className="text-gray-500 text-xs">Client</p>
                            <p className="text-white font-medium">{r.client_id?.utilisateur_id?.nom || 'N/A'}</p>
                            <p className="text-gray-500 text-xs">{r.client_id?.utilisateur_id?.email}</p>
                          </div>
                          <div>
                            <p className="text-gray-500 text-xs">Date début</p>
                            <p className="text-white">{new Date(r.date_debut).toLocaleDateString('fr-FR')}</p>
                          </div>
                          <div>
                            <p className="text-gray-500 text-xs">Date fin prévue</p>
                            <p className={enRetard ? 'text-red-400 font-bold' : 'text-white'}>
                              {new Date(r.date_fin).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500 text-xs">Prix initial</p>
                            <p className="text-amber-500 font-bold">{r.prix_total} MAD</p>
                            {enRetard && (
                              <p className="text-red-400 text-xs">
                                +{Math.round(retard * r.vehicule_id?.prix_par_jour * 1.5)} MAD pénalité
                              </p>
                            )}
                          </div>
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
          )

        ) : (

          historiqueFiltres.length === 0 ? (
            <div className="text-center text-gray-500 py-20">Aucun historique</div>
          ) : (
            <div className="space-y-3">
              {historiqueFiltres.map(h => (
                <div key={h._id} className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="bg-gray-500/20 text-gray-400 border border-gray-500/30 text-xs px-2 py-1 rounded-full">
                      TERMINÉE
                    </span>
                    {h.etat_vehicule === 'ENDOMMAGE' && (
                      <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs px-2 py-1 rounded-full">
                        🔧 Endommagé
                      </span>
                    )}
                    {h.penalite > 0 && (
                      <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-xs px-2 py-1 rounded-full">
                        ⚠️ Pénalité {h.penalite} MAD
                      </span>
                    )}
                  </div>

                  <h3 className="text-white font-bold">{h.vehicule_id?.marque} {h.vehicule_id?.modele}</h3>
                  <p className="text-gray-500 text-xs mb-3">{h.vehicule_id?.immatriculation}</p>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm mb-4">
                    <div>
                      <p className="text-gray-500 text-xs">Client</p>
                      <p className="text-white">{h.client_id?.utilisateur_id?.nom || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Début</p>
                      <p className="text-white">{new Date(h.date_debut).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Fin prévue</p>
                      <p className="text-white">{new Date(h.date_fin_prevue).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Retour réel</p>
                      <p className="text-white">{new Date(h.date_retour_reelle).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Prix final</p>
                      <p className="text-amber-500 font-bold">{h.prix_total} MAD</p>
                      {h.penalite > 0 && (
                        <p className="text-red-400 text-xs">+{h.penalite} MAD pénalité</p>
                      )}
                      <p className="text-green-400 font-bold text-sm border-t border-gray-700 pt-1 mt-1">
                        Total : {h.prix_total + (h.penalite || 0)} MAD
                      </p>
                    </div>
                  </div>

                  {/* Bouton PDF */}
                  <div className="border-t border-gray-800 pt-3 flex justify-end">
                    <button onClick={() => exporterPDF(h._id)}
                      className="flex items-center gap-2 bg-red-500/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg text-xs hover:bg-red-500/30 transition">
                      📄 Exporter PDF
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* Modal retour */}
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
                <div className="bg-gray-800 rounded-xl p-4 mb-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Prix initial</span>
                    <span className="text-white font-bold">{reservationChoisie.prix_total} MAD</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Fin prévue</span>
                    <span className="text-white">
                      {new Date(reservationChoisie.date_fin).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Retour aujourd'hui</span>
                    <span className="text-amber-500 font-bold">
                      {new Date().toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  {joursRetard(reservationChoisie.date_fin) > 0 && (
                    <>
                      <div className="border-t border-gray-700 pt-2 flex justify-between">
                        <span className="text-red-400">⚠️ Retard</span>
                        <span className="text-red-400 font-bold">
                          {joursRetard(reservationChoisie.date_fin)} jour(s)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-red-400">Pénalité estimée</span>
                        <span className="text-red-400 font-bold">
                          +{Math.round(joursRetard(reservationChoisie.date_fin) * reservationChoisie.vehicule_id?.prix_par_jour * 1.5)} MAD
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-gray-700 pt-2">
                        <span className="text-white font-bold">Prix final estimé</span>
                        <span className="text-amber-500 font-bold text-lg">
                          {reservationChoisie.prix_total + Math.round(joursRetard(reservationChoisie.date_fin) * reservationChoisie.vehicule_id?.prix_par_jour * 1.5)} MAD
                        </span>
                      </div>
                    </>
                  )}
                </div>
                <form onSubmit={handleRetour} className="space-y-3">
                  <div>
                    <label className="text-gray-400 text-sm block mb-1">État du véhicule</label>
                    <select value={form.etat_vehicule}
                      onChange={e => setForm({...form, etat_vehicule: e.target.value})}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500">
                      <option value="BON">✅ Bon état → Disponible</option>
                      <option value="ENDOMMAGE">⚠️ Endommagé → Maintenance</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm block mb-1">Commentaire</label>
                    <textarea value={form.commentaire}
                      onChange={e => setForm({...form, commentaire: e.target.value})} rows={2}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      placeholder="Remarques..." />
                  </div>
                  <div className="flex gap-3">
                    <button type="button" onClick={() => setShowModal(false)}
                      className="flex-1 bg-gray-800 text-gray-400 rounded-lg py-3 hover:bg-gray-700 transition">
                      Annuler
                    </button>
                    <button type="submit"
                      className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-3 transition">
                      Confirmer
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="text-center">
                <div className="text-5xl mb-3">{resultat.data?.penalite > 0 ? '⚠️' : '✅'}</div>
                <h2 className="text-xl font-bold text-white mb-2">Retour validé !</h2>
                <p className="text-gray-400 text-sm mb-4">{resultat.message}</p>
                {resultat.data?.penalite > 0 && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 mb-4">
                    <p className="text-red-400 text-sm">Pénalité appliquée</p>
                    <p className="text-red-400 text-2xl font-bold">{resultat.data.penalite} MAD</p>
                  </div>
                )}
                <div className="bg-gray-800 rounded-xl p-3 mb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Statut véhicule</span>
                    <span className={resultat.data?.nouvel_etat_vehicule === 'DISPONIBLE'
                      ? 'text-green-400 font-bold' : 'text-orange-400 font-bold'}>
                      {resultat.data?.nouvel_etat_vehicule}
                    </span>
                  </div>
                </div>
                <button onClick={() => setShowModal(false)}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-3 transition">
                  Fermer
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}