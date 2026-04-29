import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ETATS = {
  DISPONIBLE: { label: 'Disponible', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  LOUE: { label: 'Loué', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  EN_MAINTENANCE: { label: 'En maintenance', color: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
};

export default function Home() {
  const [vehicules, setVehicules] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche] = useState('');
  const [filtres, setFiltres] = useState({
    etat: '', carburant: '', transmission: '', prix_max: '', places: ''
  });
  const [vehiculeDetail, setVehiculeDetail] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Utilise la route publique qui existe déjà
    axios.get('http://localhost:5000/api/vehicules/public')
      .then(res => setVehicules(res.data.data))
      .catch(() => setVehicules([]))
      .finally(() => setChargement(false));
  }, []);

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

  const resetFiltres = () => {
    setRecherche('');
    setFiltres({ etat: '', carburant: '', transmission: '', prix_max: '', places: '' });
  };

  return (
    <div className="min-h-screen bg-gray-950">

      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-amber-500">🚗 AutoLux</h1>
          <div className="flex gap-3">
            <button onClick={() => navigate('/login')}
              className="bg-gray-800 text-gray-300 hover:text-white px-4 py-2 rounded-lg text-sm transition">
              Se connecter
            </button>
            <button onClick={() => navigate('/register')}
              className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2 rounded-lg text-sm transition">
              S'inscrire
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="bg-gradient-to-b from-gray-900 to-gray-950 py-14 px-6 text-center">
        <h2 className="text-4xl font-bold text-white mb-3">
          Louez votre voiture <span className="text-amber-500">idéale</span>
        </h2>
        <p className="text-gray-400 mb-8">
          Parcourez notre flotte. Inscrivez-vous pour réserver en quelques clics.
        </p>
        <input
          type="text"
          placeholder="🔍 Rechercher par marque, modèle, carburant..."
          value={recherche}
          onChange={e => setRecherche(e.target.value)}
          className="w-full max-w-xl bg-gray-800 text-white rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-12">
        <div className="flex gap-6">

          {/* Sidebar filtres */}
          <div className="w-56 flex-shrink-0">
            <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800 sticky top-24">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-white font-bold text-sm">Filtres</h3>
                <button onClick={resetFiltres} className="text-amber-500 text-xs hover:underline">
                  Réinitialiser
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Disponibilité</label>
                  <select value={filtres.etat} onChange={e => setFiltres({ ...filtres, etat: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500">
                    <option value="">Tous</option>
                    <option value="DISPONIBLE">Disponible</option>
                    <option value="LOUE">Loué</option>
                    <option value="EN_MAINTENANCE">En maintenance</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-400 text-xs block mb-1">Carburant</label>
                  <select value={filtres.carburant} onChange={e => setFiltres({ ...filtres, carburant: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500">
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
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500">
                    <option value="">Toutes</option>
                    <option value="MANUELLE">Manuelle</option>
                    <option value="AUTOMATIQUE">Automatique</option>
                  </select>
                </div>

                <div>
                  <label className="text-gray-400 text-xs block mb-1">Prix max (MAD/jour)</label>
                  <input type="number" placeholder="ex: 500" value={filtres.prix_max}
                    onChange={e => setFiltres({ ...filtres, prix_max: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500" />
                </div>

                <div>
                  <label className="text-gray-400 text-xs block mb-1">Places minimum</label>
                  <input type="number" placeholder="ex: 5" value={filtres.places}
                    onChange={e => setFiltres({ ...filtres, places: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500" />
                </div>
              </div>

              <p className="text-gray-500 text-xs mt-4 text-center">
                {vehiculesFiltres.length} résultat(s)
              </p>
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
                  <div key={v._id}
                    className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 hover:border-amber-500/50 transition cursor-pointer"
                    onClick={() => setVehiculeDetail(v)}>

                    <div className="relative h-44 bg-gray-800">
                      {v.image_url ? (
                        <img src={`http://localhost:5000${v.image_url}`} alt={`${v.marque} ${v.modele}`}
                          className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl">🚗</div>
                      )}
                      <span className={`absolute top-3 right-3 text-xs px-3 py-1 rounded-full border font-medium ${ETATS[v.etat].color}`}>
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

                      {v.etat === 'DISPONIBLE' ? (
                        <button
                          onClick={(e) => { e.stopPropagation(); navigate('/register'); }}
                          className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-2 text-sm transition">
                          📅 Réserver — S'inscrire
                        </button>
                      ) : (
                        <div className="w-full bg-gray-800 text-gray-500 rounded-lg py-2 text-sm text-center">
                          Non disponible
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

      {/* Modal détail véhicule */}
      {vehiculeDetail && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setVehiculeDetail(null)}>
          <div className="bg-gray-900 rounded-2xl w-full max-w-lg overflow-hidden"
            onClick={e => e.stopPropagation()}>

            <div className="h-56 bg-gray-800">
              {vehiculeDetail.image_url ? (
                <img src={`http://localhost:5000${vehiculeDetail.image_url}`} alt=""
                  className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-7xl">🚗</div>
              )}
            </div>

            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {vehiculeDetail.marque} {vehiculeDetail.modele}
                  </h2>
                  <p className="text-gray-500 text-sm">{vehiculeDetail.immatriculation}</p>
                </div>
                <span className="text-amber-500 text-xl font-bold">
                  {vehiculeDetail.prix_par_jour} MAD/j
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-gray-500 text-xs">Carburant</p>
                  <p className="text-white font-medium">⛽ {vehiculeDetail.carburant}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-gray-500 text-xs">Transmission</p>
                  <p className="text-white font-medium">⚙️ {vehiculeDetail.transmission}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-gray-500 text-xs">Places</p>
                  <p className="text-white font-medium">👥 {vehiculeDetail.nombre_places}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-gray-500 text-xs">Kilométrage</p>
                  <p className="text-white font-medium">🛣️ {vehiculeDetail.kilometrage?.toLocaleString()} km</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-gray-500 text-xs">Climatisation</p>
                  <p className="text-white font-medium">❄️ {vehiculeDetail.climatisation ? 'Oui' : 'Non'}</p>
                </div>
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-gray-500 text-xs">Statut</p>
                  <p className={`font-medium text-xs ${ETATS[vehiculeDetail.etat].color.split(' ')[1]}`}>
                    {ETATS[vehiculeDetail.etat].label}
                  </p>
                </div>
              </div>

              {vehiculeDetail.description && (
                <p className="text-gray-400 text-sm mb-4">{vehiculeDetail.description}</p>
              )}

              <div className="flex gap-3">
                <button onClick={() => setVehiculeDetail(null)}
                  className="flex-1 bg-gray-800 text-gray-400 rounded-lg py-3 hover:bg-gray-700 transition">
                  Fermer
                </button>
                {vehiculeDetail.etat === 'DISPONIBLE' && (
                  <button onClick={() => navigate('/register')}
                    className="flex-1 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-3 transition">
                    📅 Réserver maintenant
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}