import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehiculeService } from '../services/vehiculeService';
import { reservationService } from '../services/reservationService';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import ExportButtons from '../components/ExportButtons';
const ETATS = {
  DISPONIBLE: { label: 'Disponible', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  LOUE: { label: 'Loué', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  EN_MAINTENANCE: { label: 'En maintenance', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
};

const formVide = {
  marque: '', modele: '', immatriculation: '', prix_par_jour: '',
  kilometrage: '', carburant: 'ESSENCE', transmission: 'MANUELLE',
  nombre_places: 5, climatisation: true, description: ''
};

export default function Vehicules() {
  const { utilisateur, deconnecter } = useAuth();
  const navigate = useNavigate();
  const [vehicules, setVehicules] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showReserver, setShowReserver] = useState(false);
  const [vehiculeEdit, setVehiculeEdit] = useState(null);
  const [vehiculeChoisi, setVehiculeChoisi] = useState(null);
  const [form, setForm] = useState(formVide);
  const [formRes, setFormRes] = useState({ date_debut: '', date_fin: '' });
  const [prixEstime, setPrixEstime] = useState(null);
  const [erreur, setErreur] = useState('');
  const [erreurRes, setErreurRes] = useState('');
  const [succes, setSucces] = useState('');
  const [recherche, setRecherche] = useState('');
  const [filtres, setFiltres] = useState({
    etat: '', carburant: '', transmission: '', prix_max: '', places: ''
  });

  const peutGerer = ['ADMIN', 'AGENT'].includes(utilisateur?.role);

  const chargerVehicules = async () => {
    try {
      setChargement(true);
      const res = await vehiculeService.getTous({});
      setVehicules(res.data.data);
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => { chargerVehicules(); }, []);

  // Remplace le useEffect calcul prix par :
  useEffect(() => {
    const estimer = async () => {
      if (formRes.date_debut && formRes.date_fin && vehiculeChoisi) {
        try {
          const res = await api.get('/reservations/estimer', {
            params: {
              vehicule_id: vehiculeChoisi._id,
              date_debut: formRes.date_debut,
              date_fin: formRes.date_fin
            }
          });
          setPrixEstime(res.data.calcul);
        } catch {
          setPrixEstime(null);
        }
      } else {
        setPrixEstime(null);
      }
    };
    estimer();
  }, [formRes, vehiculeChoisi]);

  // Filtrage
  const vehiculesFiltres = vehicules.filter(v => {
    const texte = `${v.marque} ${v.modele} ${v.immatriculation} ${v.carburant} ${v.transmission}`.toLowerCase();
    if (recherche && !texte.includes(recherche.toLowerCase())) return false;
    if (filtres.etat && v.etat !== filtres.etat) return false;
    if (filtres.carburant && v.carburant !== filtres.carburant) return false;
    if (filtres.transmission && v.transmission !== filtres.transmission) return false;
    if (filtres.prix_max && v.prix_par_jour > Number(filtres.prix_max)) return false;
    if (filtres.places && v.nombre_places < Number(filtres.places)) return false;
    return true;
  });

  const ouvrirReservation = (v) => {
    setVehiculeChoisi(v);
    setFormRes({ date_debut: '', date_fin: '' });
    setPrixEstime(null);
    setErreurRes('');
    setSucces('');
    setShowReserver(true);
  };

  const handleReserver = async (e) => {
    e.preventDefault();
    setErreurRes('');
    try {
      await reservationService.creer({
        vehicule_id: vehiculeChoisi._id,
        date_debut: formRes.date_debut,
        date_fin: formRes.date_fin
      });
      setSucces('✅ Réservation confirmée !');
      setTimeout(() => {
        setShowReserver(false);
        chargerVehicules();
        navigate('/mes-reservations');
      }, 1500);
    } catch (err) {
      setErreurRes(err.response?.data?.message || 'Erreur');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    try {
      if (vehiculeEdit) {
        await vehiculeService.modifier(vehiculeEdit._id, form);
      } else {
        await vehiculeService.ajouter(form);
      }
      setShowModal(false);
      chargerVehicules();
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur');
    }
  };

  const handleStatut = async (id, etat) => {
    try {
      await vehiculeService.changerStatut(id, etat);
      chargerVehicules();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  const handleSupprimer = async (id) => {
    if (!confirm('Confirmer la suppression ?')) return;
    try {
      await vehiculeService.supprimer(id);
      chargerVehicules();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  return (
    <div className="min-h-screen bg-gray-950">

      <Navbar />



      <div className="max-w-7xl mx-auto px-6 py-6">

        {/* Header + recherche */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-3xl font-bold text-white">Véhicules</h2>
            <p className="text-gray-400 text-sm">{vehiculesFiltres.length} véhicule(s)</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <input type="text" placeholder="🔍 Rechercher..."
              value={recherche} onChange={e => setRecherche(e.target.value)}
              className="flex-1 md:w-64 bg-gray-800 text-white rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            {peutGerer && (
              <div className="flex items-center gap-3 w-full md:w-auto">
                <ExportButtons type="vehicules" />
                <button onClick={() => { setVehiculeEdit(null); setForm(formVide); setShowModal(true); }}
                  className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-5 py-2 rounded-xl text-sm transition whitespace-nowrap">
                  + Ajouter
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-6">

          {/* Filtres sidebar */}
          <div className="w-52 flex-shrink-0">
            <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800 sticky top-24">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-white font-bold text-sm">Filtres</h3>
                <button onClick={() => setFiltres({ etat: '', carburant: '', transmission: '', prix_max: '', places: '' })}
                  className="text-amber-500 text-xs hover:underline">Reset</button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Statut</label>
                  <select value={filtres.etat} onChange={e => setFiltres({ ...filtres, etat: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-2 py-2 text-xs focus:outline-none">
                    <option value="">Tous</option>
                    <option value="DISPONIBLE">Disponible</option>
                    <option value="LOUE">Loué</option>
                    <option value="EN_MAINTENANCE">Maintenance</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Carburant</label>
                  <select value={filtres.carburant} onChange={e => setFiltres({ ...filtres, carburant: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-2 py-2 text-xs focus:outline-none">
                    <option value="">Tous</option>
                    <option value="ESSENCE">Essence</option>
                    <option value="DIESEL">Diesel</option>
                    <option value="ELECTRIQUE">Électrique</option>
                    <option value="HYBRIDE">Hybride</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Transmission</label>
                  <select value={filtres.transmission} onChange={e => setFiltres({ ...filtres, transmission: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-2 py-2 text-xs focus:outline-none">
                    <option value="">Toutes</option>
                    <option value="MANUELLE">Manuelle</option>
                    <option value="AUTOMATIQUE">Automatique</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Prix max (MAD/j)</label>
                  <input type="number" placeholder="500" value={filtres.prix_max}
                    onChange={e => setFiltres({ ...filtres, prix_max: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-2 py-2 text-xs focus:outline-none" />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Places min</label>
                  <input type="number" placeholder="5" value={filtres.places}
                    onChange={e => setFiltres({ ...filtres, places: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-2 py-2 text-xs focus:outline-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Grille véhicules */}
          <div className="flex-1">
            {chargement ? (
              <div className="text-center text-gray-400 py-20">Chargement...</div>
            ) : vehiculesFiltres.length === 0 ? (
              <div className="text-center text-gray-500 py-20">Aucun véhicule trouvé</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {vehiculesFiltres.map((v) => (
                  <div key={v._id} className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 hover:border-amber-500/30 transition">

                    {/* Image */}
                    <div className="relative h-44 bg-gray-800">
                      {v.image_url ? (
                        <img src={`http://localhost:5000${v.image_url}`} alt={`${v.marque} ${v.modele}`}
                          className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl">🚗</div>
                      )}
                      <span className={`absolute top-3 right-3 text-xs px-2 py-1 rounded-full border font-medium ${ETATS[v.etat].color}`}>
                        {ETATS[v.etat].label}
                      </span>
                    </div>

                    <div className="p-4">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="text-white font-bold">{v.marque} {v.modele}</h3>
                        <span className="text-amber-500 font-bold text-sm">{v.prix_par_jour} MAD/j</span>
                      </div>
                      <p className="text-gray-500 text-xs mb-3">{v.immatriculation}</p>

                      <div className="grid grid-cols-2 gap-1 text-xs text-gray-400 mb-4">
                        <span>⛽ {v.carburant}</span>
                        <span>⚙️ {v.transmission}</span>
                        <span>👥 {v.nombre_places} places</span>
                        <span>🛣️ {v.kilometrage?.toLocaleString()} km</span>
                        <span>❄️ {v.climatisation ? 'Climatisé' : 'Sans clim'}</span>
                      </div>

                      {/* CLIENT — bouton réserver */}
                      {utilisateur?.role === 'CLIENT' && v.etat === 'DISPONIBLE' && (
                        <button onClick={() => ouvrirReservation(v)}
                          className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-2 text-sm transition mb-2">
                          📅 Réserver
                        </button>
                      )}

                      {/* ADMIN/AGENT — gestion */}
                      {peutGerer && (
                        <div className="space-y-2 border-t border-gray-800 pt-3">
                          <label className="w-full flex items-center justify-center gap-2 bg-gray-800 text-gray-400 rounded-lg py-2 text-xs cursor-pointer hover:bg-gray-700 transition">
                            📷 Changer image
                            <input type="file" accept="image/*" className="hidden"
                              onChange={async (e) => {
                                const formData = new FormData();
                                formData.append('image', e.target.files[0]);
                                await api.post(`/vehicules/${v._id}/image`, formData, {
                                  headers: { 'Content-Type': 'multipart/form-data' }
                                });
                                chargerVehicules();
                              }} />
                          </label>
                          <select value={v.etat} onChange={(e) => handleStatut(v._id, e.target.value)}
                            className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-xs">
                            <option value="DISPONIBLE">Disponible</option>
                            <option value="LOUE">Loué</option>
                            <option value="EN_MAINTENANCE">En maintenance</option>
                          </select>
                          <div className="flex gap-2">
                            <button onClick={() => { setVehiculeEdit(v); setForm({ marque: v.marque, modele: v.modele, immatriculation: v.immatriculation, prix_par_jour: v.prix_par_jour, kilometrage: v.kilometrage, carburant: v.carburant, transmission: v.transmission, nombre_places: v.nombre_places, climatisation: v.climatisation, description: v.description || '' }); setShowModal(true); }}
                              className="flex-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-lg py-2 text-xs hover:bg-blue-500/30 transition">
                              ✏️ Modifier
                            </button>
                            {utilisateur?.role === 'ADMIN' && (
                              <button onClick={() => handleSupprimer(v._id)}
                                className="flex-1 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg py-2 text-xs hover:bg-red-500/30 transition">
                                🗑️ Supprimer
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Réservation */}
      {showReserver && vehiculeChoisi && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl w-full max-w-md overflow-hidden">
            <div className="h-40 bg-gray-800">
              {vehiculeChoisi.image_url ? (
                <img src={`http://localhost:5000${vehiculeChoisi.image_url}`} alt=""
                  className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl">🚗</div>
              )}
            </div>
            <div className="p-6">
              <h2 className="text-xl font-bold text-white mb-1">
                {vehiculeChoisi.marque} {vehiculeChoisi.modele}
              </h2>
              <p className="text-amber-500 text-sm mb-4">{vehiculeChoisi.prix_par_jour} MAD / jour</p>

              {succes && (
                <div className="bg-green-500/10 border border-green-500 text-green-400 rounded-lg p-3 mb-4 text-sm">{succes}</div>
              )}
              {erreurRes && (
                <div className="bg-red-500/10 border border-red-500 text-red-400 rounded-lg p-3 mb-4 text-sm">{erreurRes}</div>
              )}

              <form onSubmit={handleReserver} className="space-y-3">
                <div>
                  <label className="text-gray-400 text-sm block mb-1">Date de début</label>
                  <input type="date" value={formRes.date_debut}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => setFormRes({ ...formRes, date_debut: e.target.value })} required
                    className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                </div>
                <div>
                  <label className="text-gray-400 text-sm block mb-1">Date de fin</label>
                  <input type="date" value={formRes.date_fin}
                    min={formRes.date_debut || new Date().toISOString().split('T')[0]}
                    onChange={e => setFormRes({ ...formRes, date_fin: e.target.value })} required
                    className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                </div>

                {prixEstime && (
                  <div className="bg-gray-800 rounded-xl p-4 space-y-2 text-sm">
                    <h4 className="text-white font-bold mb-2">💰 Détail du prix</h4>

                    <div className="flex justify-between text-gray-400">
                      <span>Prix de base ({prixEstime.jours} jours)</span>
                      <span className="text-white">{prixEstime.prix_base} MAD</span>
                    </div>

                    {prixEstime.majoration_saison > 0 && (
                      <div className="flex justify-between text-orange-400">
                        <span>🌞 Haute saison (+20%)</span>
                        <span>+{prixEstime.majoration_saison} MAD</span>
                      </div>
                    )}

                    {prixEstime.reduction_fidelite > 0 && (
                      <div className="flex justify-between text-green-400">
                        <span>⭐ Fidélité (-10%)</span>
                        <span>-{prixEstime.reduction_fidelite} MAD</span>
                      </div>
                    )}

                    <div className="border-t border-gray-700 pt-2 flex justify-between">
                      <span className="text-white font-bold">Total estimé</span>
                      <span className="text-amber-500 text-xl font-bold">{prixEstime.prix_total} MAD</span>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowReserver(false)}
                    className="flex-1 bg-gray-800 text-gray-400 rounded-lg py-3 hover:bg-gray-700 transition">
                    Annuler
                  </button>
                  <button type="submit"
                    className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-3 transition">
                    ✅ Confirmer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajout/Modification véhicule */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-white mb-4">
              {vehiculeEdit ? '✏️ Modifier' : '➕ Ajouter un véhicule'}
            </h2>
            {erreur && (
              <div className="bg-red-500/10 border border-red-500 text-red-400 rounded-lg p-3 mb-4 text-sm">{erreur}</div>
            )}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 text-sm block mb-1">Marque *</label>
                  <input type="text" value={form.marque} onChange={e => setForm({ ...form, marque: e.target.value })} required
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="Toyota" />
                </div>
                <div>
                  <label className="text-gray-400 text-sm block mb-1">Modèle *</label>
                  <input type="text" value={form.modele} onChange={e => setForm({ ...form, modele: e.target.value })} required
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="Corolla" />
                </div>
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Immatriculation *</label>
                <input type="text" value={form.immatriculation} onChange={e => setForm({ ...form, immatriculation: e.target.value })} required
                  className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="12345-A-1" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 text-sm block mb-1">Prix/jour (MAD) *</label>
                  <input type="number" value={form.prix_par_jour} onChange={e => setForm({ ...form, prix_par_jour: e.target.value })} required min="0"
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="300" />
                </div>
                <div>
                  <label className="text-gray-400 text-sm block mb-1">Kilométrage</label>
                  <input type="number" value={form.kilometrage} onChange={e => setForm({ ...form, kilometrage: e.target.value })} min="0"
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="0" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 text-sm block mb-1">Carburant</label>
                  <select value={form.carburant} onChange={e => setForm({ ...form, carburant: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500">
                    <option value="ESSENCE">Essence</option>
                    <option value="DIESEL">Diesel</option>
                    <option value="ELECTRIQUE">Électrique</option>
                    <option value="HYBRIDE">Hybride</option>
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-sm block mb-1">Transmission</label>
                  <select value={form.transmission} onChange={e => setForm({ ...form, transmission: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500">
                    <option value="MANUELLE">Manuelle</option>
                    <option value="AUTOMATIQUE">Automatique</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 text-sm block mb-1">Nombre de places</label>
                  <input type="number" value={form.nombre_places} onChange={e => setForm({ ...form, nombre_places: e.target.value })} min="1" max="9"
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                </div>
                <div className="flex items-center gap-3 mt-6">
                  <input type="checkbox" id="clim" checked={form.climatisation}
                    onChange={e => setForm({ ...form, climatisation: e.target.checked })}
                    className="w-4 h-4 accent-amber-500" />
                  <label htmlFor="clim" className="text-gray-400 text-sm">Climatisation</label>
                </div>
              </div>
              <div>
                <label className="text-gray-400 text-sm block mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2}
                  className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Détails supplémentaires..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-800 text-gray-400 rounded-lg py-3 hover:bg-gray-700 transition">
                  Annuler
                </button>
                <button type="submit"
                  className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-3 transition">
                  {vehiculeEdit ? 'Modifier' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}