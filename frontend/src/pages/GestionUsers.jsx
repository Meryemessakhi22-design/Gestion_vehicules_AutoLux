import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import ExportButtons from '../components/ExportButtons';

const ROLES = {
  ADMIN:  { color: 'bg-purple-500/20 text-purple-400 border-purple-500/30', label: '👑 Admin' },
  AGENT:  { color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',       label: '🧑‍💼 Agent' },
  CLIENT: { color: 'bg-green-500/20 text-green-400 border-green-500/30',    label: '👤 Client' },
};

export default function GestionUsers() {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [clients, setClients]           = useState([]);
  const [onglet, setOnglet]             = useState('TOUS');
  const [chargement, setChargement]     = useState(true);
  const [recherche, setRecherche]       = useState('');
  const [clientDetail, setClientDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const navigate = useNavigate();

  const charger = async () => {
    setChargement(true);
    try {
      const [resUsers, resClients] = await Promise.all([
        api.get('/admin/utilisateurs'),
        api.get('/admin/clients')
      ]);
      setUtilisateurs(resUsers.data.data);
      setClients(resClients.data.data);
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => { charger(); }, []);

  const voirDetailClient = async (clientId) => {
    setLoadingDetail(true);
    try {
      const res = await api.get(`/admin/clients/${clientId}`);
      setClientDetail(res.data.data);
    } finally {
      setLoadingDetail(false);
    }
  };

  const toggleActif = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/toggle`);
      charger();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  const filtrer = (liste) => {
    if (!recherche) return liste;
    const q = recherche.toLowerCase();
    return liste.filter(u => {
      const nom   = (u.nom   || u.utilisateur_id?.nom   || '').toLowerCase();
      const email = (u.email || u.utilisateur_id?.email || '').toLowerCase();
      return nom.includes(q) || email.includes(q);
    });
  };

  const utilisateursFiltres = filtrer(utilisateurs);
  const clientsFiltres      = filtrer(clients);

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />

      <div className="max-w-6xl mx-auto p-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">👥 Gestion des Utilisateurs</h1>
            <p className="text-gray-400 text-sm mt-1">
              {utilisateurs.length} utilisateur(s) · {clients.length} client(s)
            </p>
          </div>
          <ExportButtons type="clients" />
        </div>

        {/* Onglets */}
        <div className="flex gap-2 mb-4">
          {['TOUS', 'CLIENTS'].map(o => (
            <button key={o} onClick={() => setOnglet(o)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition ${
                onglet === o ? 'bg-amber-500 text-black' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}>
              {o === 'TOUS' ? `👥 Tous (${utilisateurs.length})` : `👤 Clients (${clients.length})`}
            </button>
          ))}
        </div>

        {/* Recherche */}
        <input type="text" placeholder="🔍 Rechercher par nom ou email..."
          value={recherche} onChange={e => setRecherche(e.target.value)}
          className="w-full bg-gray-800 text-white rounded-xl px-4 py-3 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />

        {chargement ? (
          <div className="text-center text-gray-400 py-20">Chargement...</div>
        ) : onglet === 'TOUS' ? (

          <div className="space-y-3">
            {utilisateursFiltres.map(u => (
              <div key={u._id} className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-xl">
                      {u.role === 'ADMIN' ? '👑' : u.role === 'AGENT' ? '🧑‍💼' : '👤'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-white font-medium">{u.nom}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full border ${ROLES[u.role]?.color}`}>
                          {ROLES[u.role]?.label}
                        </span>
                        {!u.actif && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                            Désactivé
                          </span>
                        )}
                      </div>
                      <p className="text-gray-500 text-sm">{u.email}</p>
                      <p className="text-gray-600 text-xs">
                        Inscrit le {new Date(u.date_creation).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  {u.role !== 'ADMIN' && (
                    <button onClick={() => toggleActif(u._id)}
                      className={`px-4 py-2 rounded-lg text-sm transition ${
                        u.actif
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30'
                          : 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                      }`}>
                      {u.actif ? '🚫 Désactiver' : '✅ Activer'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

        ) : (

          <div className="space-y-3">
            {clientsFiltres.map(c => (
              <div key={c._id} className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-xl">
                      {c.statut === 'FIDEL' ? '⭐' : '👤'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-white font-medium">{c.utilisateur_id?.nom}</p>
                        {c.statut === 'FIDEL' && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            ⭐ Fidèle
                          </span>
                        )}
                      </div>
                      <p className="text-gray-500 text-sm">{c.utilisateur_id?.email}</p>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="text-gray-600 text-xs">📍 {c.nombre_locations} location(s)</span>
                        {c.telephone && <span className="text-gray-600 text-xs">📞 {c.telephone}</span>}
                        {c.numero_permis && <span className="text-gray-600 text-xs">🪪 {c.numero_permis}</span>}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="w-32 bg-gray-700 rounded-full h-1.5">
                          <div className="bg-amber-500 h-1.5 rounded-full transition-all"
                            style={{ width: `${Math.min((c.nombre_locations / 5) * 100, 100)}%` }} />
                        </div>
                        <span className="text-gray-500 text-xs">{c.nombre_locations}/5 pour être fidèle</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => voirDetailClient(c._id)}
                    className="bg-amber-500/20 text-amber-400 border border-amber-500/30 px-4 py-2 rounded-lg text-sm hover:bg-amber-500/30 transition">
                    Voir détails
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal détail client */}
      {clientDetail && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {clientDetail.client.utilisateur_id?.nom}
                  </h2>
                  <p className="text-gray-400 text-sm">{clientDetail.client.utilisateur_id?.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  {clientDetail.client.statut === 'FIDEL' && (
                    <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-sm px-3 py-1 rounded-full">
                      ⭐ Client Fidèle
                    </span>
                  )}
                  <button onClick={() => setClientDetail(null)}
                    className="text-gray-500 hover:text-white text-xl ml-2">✕</button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-gray-800 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-amber-500">{clientDetail.stats.nombre_locations}</p>
                  <p className="text-gray-400 text-xs">Total locations</p>
                </div>
                <div className="bg-gray-800 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-blue-400">
                    {clientDetail.reservations.filter(r => r.statut === 'CONFIRMEE').length}
                  </p>
                  <p className="text-gray-400 text-xs">En cours</p>
                </div>
                <div className="bg-gray-800 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-green-400">{clientDetail.historique.length}</p>
                  <p className="text-gray-400 text-xs">Terminées</p>
                </div>
              </div>

              {/* Infos */}
              <div className="bg-gray-800 rounded-xl p-4 mb-4 text-sm space-y-2">
                {clientDetail.client.telephone && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Téléphone</span>
                    <span className="text-white">{clientDetail.client.telephone}</span>
                  </div>
                )}
                {clientDetail.client.numero_permis && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">N° Permis</span>
                    <span className="text-white">{clientDetail.client.numero_permis}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-400">Inscrit le</span>
                  <span className="text-white">
                    {new Date(clientDetail.client.date_inscription).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Progression fidélité</span>
                  <span className="text-amber-500">{clientDetail.stats.nombre_locations}/5 locations</span>
                </div>
              </div>

              {/* Réservation en cours */}
              {clientDetail.reservations.filter(r => r.statut === 'CONFIRMEE').length > 0 && (
                <div className="mb-4">
                  <h3 className="text-white font-bold mb-2">🔵 Réservation en cours</h3>
                  {clientDetail.reservations.filter(r => r.statut === 'CONFIRMEE').map(r => (
                    <div key={r._id} className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-3 text-sm">
                      <p className="text-white font-medium">{r.vehicule_id?.marque} {r.vehicule_id?.modele}</p>
                      <div className="flex justify-between text-gray-400 mt-1">
                        <span>
                          {new Date(r.date_debut).toLocaleDateString('fr-FR')} →{' '}
                          {new Date(r.date_fin).toLocaleDateString('fr-FR')}
                        </span>
                        <span className="text-amber-500 font-bold">{r.prix_total} MAD</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Historique */}
              <div>
                <h3 className="text-white font-bold mb-2">📚 Historique ({clientDetail.historique.length})</h3>
                {clientDetail.historique.length === 0 ? (
                  <p className="text-gray-500 text-sm">Aucune location terminée</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {clientDetail.historique.map(h => (
                      <div key={h._id} className="bg-gray-800 rounded-xl p-3 text-sm">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-white font-medium">{h.vehicule_id?.marque} {h.vehicule_id?.modele}</p>
                            <p className="text-gray-500 text-xs">
                              {new Date(h.date_debut).toLocaleDateString('fr-FR')} →{' '}
                              {new Date(h.date_retour_reelle).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-amber-500 font-bold">{h.prix_total} MAD</p>
                            {h.penalite > 0 && (
                              <p className="text-red-400 text-xs">+{h.penalite} MAD pénalité</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}