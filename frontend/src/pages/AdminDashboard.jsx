import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';

const MOIS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

// ── Barre progression ────────────────────
const ProgressBar = ({ label, value, total, color, textColor }) => {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-400">{label}</span>
        <div className="flex items-center gap-2">
          <span className={`font-bold ${textColor}`}>{value}</span>
          <span className="text-gray-600 text-xs">({pct}%)</span>
        </div>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-3">
        <div className={`${color} h-3 rounded-full transition-all duration-700`}
          style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

// ── Carte alerte maintenance ─────────────
// ⚠️ Ce composant doit être défini AVANT AdminDashboard
function AlerteCard({ vehicule, onMaintenance }) {
  const [loading, setLoading] = useState(false);
  const [fait, setFait]       = useState(vehicule.etat === 'EN_MAINTENANCE');

  const mettreEnMaintenance = async () => {
    if (!confirm(`Mettre ${vehicule.marque} ${vehicule.modele} en maintenance ?`)) return;
    setLoading(true);
    try {
      await api.patch(`/vehicules/${vehicule._id}/maintenance-alerte`);
      setFait(true);
      onMaintenance();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`bg-gray-900 border rounded-xl p-4 ${
      fait ? 'border-gray-600 opacity-60' : 'border-orange-500/30'
    }`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{fait ? '🔧' : '⚠️'}</span>
          <div>
            <p className="text-white font-bold text-sm">{vehicule.marque} {vehicule.modele}</p>
            <p className="text-orange-400 text-xs font-bold">{vehicule.immatriculation}</p>
            <p className="text-gray-400 text-xs">{vehicule.kilometrage?.toLocaleString()} km</p>
            <p className="text-gray-500 text-xs">État : {vehicule.etat}</p>
          </div>
        </div>
        {!fait ? (
          <button onClick={mettreEnMaintenance} disabled={loading}
            className="bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold px-3 py-1.5 rounded-lg transition disabled:opacity-50 whitespace-nowrap">
            {loading ? '...' : '🔧 Maintenance'}
          </button>
        ) : (
          <span className="text-orange-400 text-xs font-bold px-2 py-1 bg-orange-500/20 rounded-lg whitespace-nowrap">
            ✅ En maintenance
          </span>
        )}
      </div>
    </div>
  );
}

// ── Dashboard principal ──────────────────
export default function AdminDashboard() {
  const { utilisateur } = useAuth();
  const [stats, setStats]             = useState(null);
  const [alertes, setAlertes]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [pourcentage, setPourcentage] = useState('');
  const [msgPrix, setMsgPrix]         = useState(null);
  const [loadingPrix, setLoadingPrix] = useState(false);
  const [ajustementActif, setAjustementActif] = useState(0);
  const navigate = useNavigate();
  const isAdmin  = utilisateur?.role === 'ADMIN';

  const charger = () => {
    setLoading(true);
    Promise.all([
      api.get('/stats'),
      api.get('/vehicules/alertes/maintenance')
    ]).then(([resStats, resAlertes]) => {
      setStats(resStats.data.data);
      setAlertes(resAlertes.data.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    charger();
    // Vérifier si un ajustement est actif
    api.get('/vehicules/public').then(res => {
      const v = res.data.data.find(v => v.ajustement_saisonnier > 0);
      if (v) setAjustementActif(v.ajustement_saisonnier);
    }).catch(() => {});
  }, []);

  // Appliquer pourcentage sur tous les véhicules
  const handleAjusterPrix = async (e) => {
    e.preventDefault();
    if (!pourcentage || Number(pourcentage) <= 0) return;
    setLoadingPrix(true);
    setMsgPrix(null);
    try {
      const res = await api.post('/vehicules/prix/saisonnier', {
        pourcentage: Number(pourcentage)
      });
      setMsgPrix({ type: 'succes', text: res.data.message });
      setAjustementActif(Number(pourcentage));
      setPourcentage('');
      charger();
    } catch (err) {
      setMsgPrix({ type: 'erreur', text: err.response?.data?.message || 'Erreur' });
    } finally {
      setLoadingPrix(false);
    }
  };

  // Réinitialiser tous les prix originaux
  const handleReinitialiser = async () => {
    if (!confirm('Réinitialiser tous les prix aux valeurs originales ?')) return;
    setLoadingPrix(true);
    setMsgPrix(null);
    try {
      const res = await api.post('/vehicules/prix/reinitialiser');
      setMsgPrix({ type: 'succes', text: res.data.message });
      setAjustementActif(0);
      charger();
    } catch (err) {
      setMsgPrix({ type: 'erreur', text: err.response?.data?.message || 'Erreur' });
    } finally {
      setLoadingPrix(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-4 animate-pulse">🚗</div>
        <p className="text-white text-lg">Chargement du dashboard...</p>
      </div>
    </div>
  );

  const maxRevenu = stats?.revenuParMois?.length
    ? Math.max(...stats.revenuParMois.map(r => r.revenu), 1) : 1;

  const tauxColor =
    stats?.tauxOccupation >= 75 ? 'text-green-400' :
    stats?.tauxOccupation >= 50 ? 'text-amber-400' : 'text-red-400';

  const tauxBarColor =
    stats?.tauxOccupation >= 75 ? 'bg-green-500' :
    stats?.tauxOccupation >= 50 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-6">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-3xl font-bold text-white">
              {isAdmin ? '👑 Dashboard Admin' : '🧑‍💼 Dashboard Agent'}
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              {new Date().toLocaleDateString('fr-FR', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })}
            </p>
          </div>
          <button onClick={charger}
            className="bg-gray-800 text-gray-400 px-4 py-2 rounded-lg text-sm hover:bg-gray-700 transition">
            🔄 Actualiser
          </button>
        </div>

        {/* ── ADMIN ONLY — Ajustement prix saisonnier ── */}
        {isAdmin && (
          <div className="bg-gray-900 border border-amber-500/30 rounded-2xl p-5 mb-6">
            <div className="mb-4">
              <h3 className="text-white font-bold text-lg flex items-center gap-2">
                🌞 Ajustement Prix Saisonnier
                {ajustementActif > 0 && (
                  <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs px-2 py-0.5 rounded-full">
                    +{ajustementActif}% actif sur tous les véhicules
                  </span>
                )}
              </h3>
              <p className="text-gray-400 text-sm mt-1">
                Ajouter un pourcentage sur le prix de <strong className="text-white">tous</strong> les véhicules existants
              </p>
            </div>

            {/* Message succès/erreur */}
            {msgPrix && (
              <div className={`rounded-lg p-3 mb-4 text-sm ${
                msgPrix.type === 'succes'
                  ? 'bg-green-500/10 border border-green-500/30 text-green-400'
                  : 'bg-red-500/10 border border-red-500/30 text-red-400'
              }`}>
                {msgPrix.text}
              </div>
            )}

            <div className="flex gap-3 items-end flex-wrap">
              {/* Input pourcentage */}
              <div className="flex-1 min-w-52">
                <label className="text-gray-400 text-xs block mb-1">
                  Entrer le pourcentage à ajouter
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={pourcentage}
                    onChange={e => setPourcentage(e.target.value)}
                    min="1" max="200"
                    placeholder="ex: 20"
                    className="w-full bg-gray-800 text-white rounded-xl px-4 py-3 pr-10 focus:outline-none focus:ring-2 focus:ring-amber-500 text-xl font-bold"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-500 font-bold text-lg">%</span>
                </div>
                {pourcentage && Number(pourcentage) > 0 && (
                  <p className="text-amber-400 text-xs mt-1">
                    Exemple : voiture à 300 MAD → <strong>{Math.round(300 * (1 + Number(pourcentage) / 100))} MAD</strong>
                  </p>
                )}
              </div>

              {/* Bouton Appliquer */}
              <button
                onClick={handleAjusterPrix}
                disabled={loadingPrix || !pourcentage || Number(pourcentage) <= 0}
                className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 py-3 rounded-xl transition disabled:opacity-50 whitespace-nowrap text-sm">
                {loadingPrix ? '⏳ Application...' : '✅ Appliquer sur tous les véhicules'}
              </button>

              {/* Bouton Réinitialiser — visible seulement si ajustement actif */}
              {ajustementActif > 0 && (
                <button
                  onClick={handleReinitialiser}
                  disabled={loadingPrix}
                  className="bg-gray-700 hover:bg-red-500/20 text-white hover:text-red-400 font-bold px-6 py-3 rounded-xl transition disabled:opacity-50 whitespace-nowrap border border-gray-600 hover:border-red-500/50 text-sm">
                  {loadingPrix ? '...' : '🔄 Réinitialiser les prix'}
                </button>
              )}
            </div>

            {/* Info état actuel */}
            {ajustementActif > 0 && (
              <div className="mt-3 bg-amber-500/5 border border-amber-500/20 rounded-lg p-3 text-xs text-amber-400">
                ℹ️ Un ajustement de <strong>+{ajustementActif}%</strong> est actuellement appliqué sur tous les véhicules.
                Cliquez sur "Réinitialiser" pour revenir aux prix d'origine.
              </div>
            )}
          </div>
        )}

        {/* ── Alertes maintenance ── */}
        {alertes.length > 0 && (
          <div className="bg-orange-500/10 border border-orange-500/40 rounded-2xl p-5 mb-6">
            <h3 className="text-orange-400 font-bold text-lg mb-3 flex items-center gap-2">
              🔧 Alertes Maintenance
              <span className="bg-orange-500 text-black text-xs font-bold px-2 py-0.5 rounded-full">
                {alertes.length}
              </span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {alertes.map(v => (
                <AlerteCard key={v._id} vehicule={v} onMaintenance={charger} />
              ))}
            </div>
          </div>
        )}

        {/* ── KPIs ligne 1 ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div className="bg-gray-900 rounded-2xl p-5 border border-blue-500/30 col-span-2 lg:col-span-1">
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-2">Taux d'occupation</p>
            <p className={`text-5xl font-bold ${tauxColor}`}>{stats?.tauxOccupation}%</p>
            <div className="mt-3 bg-gray-800 rounded-full h-3">
              <div className={`${tauxBarColor} h-3 rounded-full transition-all duration-700`}
                style={{ width: `${stats?.tauxOccupation}%` }} />
            </div>
            <p className="text-gray-500 text-xs mt-2">
              {stats?.vehicules.loues} loués / {stats?.vehicules.total} véhicules
            </p>
          </div>

          <div className="bg-gray-900 rounded-2xl p-5 border border-amber-500/30">
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-2">Revenus ce mois</p>
            <p className="text-3xl font-bold text-amber-500">
              {stats?.revenus.ce_mois?.toLocaleString()}
            </p>
            <p className="text-amber-400 text-sm">MAD</p>
            <div className="mt-3 pt-3 border-t border-gray-800">
              <p className="text-gray-500 text-xs">
                Total : <span className="text-white font-bold">{stats?.revenus.total?.toLocaleString()} MAD</span>
              </p>
            </div>
          </div>

          <div className="bg-gray-900 rounded-2xl p-5 border border-green-500/30">
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-2">Clients</p>
            <p className="text-3xl font-bold text-green-400">{stats?.clients.total}</p>
            <p className="text-gray-500 text-xs mt-1">inscrits</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-amber-400 text-sm">⭐ {stats?.clients.fideles}</span>
              <span className="text-gray-600 text-xs">fidèles</span>
            </div>
            <div className="mt-1 bg-gray-800 rounded-full h-1.5">
              <div className="bg-amber-500 h-1.5 rounded-full"
                style={{ width: stats?.clients.total > 0
                  ? `${(stats.clients.fideles / stats.clients.total) * 100}%` : '0%' }} />
            </div>
          </div>

          <div className="bg-gray-900 rounded-2xl p-5 border border-purple-500/30">
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-2">Réservations</p>
            <p className="text-3xl font-bold text-purple-400">{stats?.reservations.total}</p>
            <div className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-blue-400">🔵 En cours</span>
                <span className="text-white font-bold">{stats?.reservations.enCours}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">✅ Terminées</span>
                <span className="text-white font-bold">{stats?.reservations.terminees}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── KPIs véhicules ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { icon: '🚗', label: 'Total',        value: stats?.vehicules.total,        color: 'border-gray-700',        link: '/vehicules' },
            { icon: '✅', label: 'Disponibles',  value: stats?.vehicules.disponibles,  color: 'border-green-500/30',    link: '/vehicules' },
            { icon: '🔑', label: 'Loués',        value: stats?.vehicules.loues,        color: 'border-blue-500/30',     link: '/reservations-agent' },
            { icon: '🔧', label: 'Maintenance',  value: stats?.vehicules.maintenance,  color: 'border-orange-500/30' },
          ].map(item => (
            <div key={item.label}
              onClick={() => item.link && navigate(item.link)}
              className={`bg-gray-900 rounded-2xl p-4 border ${item.color} ${
                item.link ? 'cursor-pointer hover:scale-105 transition-transform' : ''
              } flex items-center gap-4`}>
              <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center text-2xl">
                {item.icon}
              </div>
              <div>
                <p className="text-gray-400 text-xs">{item.label}</p>
                <p className="text-2xl font-bold text-white">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Graphiques ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* Revenus par mois */}
          <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="text-white font-bold">📈 Revenus par mois</h3>
                <p className="text-gray-500 text-xs mt-0.5">6 derniers mois</p>
              </div>
              <span className="text-amber-500 font-bold text-sm">
                {stats?.revenus.total?.toLocaleString()} MAD total
              </span>
            </div>
            {!stats?.revenuParMois?.length ? (
              <div className="flex flex-col items-center justify-center h-44 text-gray-600">
                <span className="text-4xl mb-2">📊</span>
                <p className="text-sm">Pas encore de données</p>
                <p className="text-xs mt-1 text-gray-700">Apparaîtra après les premières locations</p>
              </div>
            ) : (
              <>
                <div className="flex items-end gap-2 h-44 mb-2">
                  {stats.revenuParMois.map((r, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                      <div className="relative w-full">
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-gray-700 border border-gray-600 text-white text-xs px-3 py-2 rounded-lg hidden group-hover:block whitespace-nowrap z-10 shadow-xl">
                          <p className="font-bold text-amber-400">{r.revenu?.toLocaleString()} MAD</p>
                          <p className="text-gray-400">{r.count} location(s)</p>
                          <p className="text-gray-500">{MOIS[r._id.mois - 1]} {r._id.annee}</p>
                        </div>
                        <div
                          className="w-full bg-gradient-to-t from-amber-600 to-amber-400 hover:from-amber-500 hover:to-amber-300 rounded-t-lg transition-all cursor-pointer"
                          style={{ height: `${Math.max((r.revenu / maxRevenu) * 140, 6)}px` }}
                        />
                      </div>
                      <span className="text-gray-500 text-xs">{MOIS[r._id.mois - 1]}</span>
                    </div>
                  ))}
                </div>
                <p className="text-gray-600 text-xs text-center border-t border-gray-800 pt-2">
                  Survolez une barre pour voir les détails
                </p>
              </>
            )}
          </div>

          {/* Répartition parc */}
          <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
            <h3 className="text-white font-bold mb-5">🚗 Répartition du parc automobile</h3>
            <div className="space-y-4">
              <ProgressBar label="✅ Disponibles" value={stats?.vehicules.disponibles} total={stats?.vehicules.total} color="bg-green-500"  textColor="text-green-400" />
              <ProgressBar label="🔑 Loués"       value={stats?.vehicules.loues}       total={stats?.vehicules.total} color="bg-blue-500"   textColor="text-blue-400" />
              <ProgressBar label="🔧 Maintenance" value={stats?.vehicules.maintenance}  total={stats?.vehicules.total} color="bg-orange-500" textColor="text-orange-400" />
            </div>
            <div className="mt-5 pt-4 border-t border-gray-800 grid grid-cols-3 gap-3">
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-500">
                  {stats?.revenus.total > 0 && stats?.reservations.terminees > 0
                    ? Math.round(stats.revenus.total / stats.reservations.terminees) : 0}
                </p>
                <p className="text-gray-500 text-xs mt-0.5">MAD moy./loc.</p>
              </div>
              <div className="text-center border-x border-gray-800">
                <p className="text-2xl font-bold text-purple-400">{stats?.reservations.terminees}</p>
                <p className="text-gray-500 text-xs mt-0.5">Terminées</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-400">{stats?.clients.fideles}</p>
                <p className="text-gray-500 text-xs mt-0.5">Fidèles ⭐</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Top véhicules + Top clients ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* Top véhicules */}
          <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-bold">🏆 Top véhicules les plus loués</h3>
              <button onClick={() => navigate('/vehicules')} className="text-amber-500 text-xs hover:underline">
                Voir tous →
              </button>
            </div>
            {!stats?.topVehicules?.length ? (
              <div className="flex flex-col items-center justify-center h-32 text-gray-600">
                <span className="text-3xl mb-2">🚗</span>
                <p className="text-sm">Pas encore de données</p>
              </div>
            ) : (
              <div className="space-y-2">
                {stats.topVehicules.map((v, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl">
                    <span className="text-xl w-8 text-center flex-shrink-0">
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm truncate">
                        {v.vehicule.marque} {v.vehicule.modele}
                      </p>
                      <p className="text-gray-500 text-xs">{v.vehicule.immatriculation}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-amber-500 font-bold text-sm">{v.count} loc.</p>
                      <p className="text-gray-500 text-xs">{v.revenu?.toLocaleString()} MAD</p>
                    </div>
                    <div className="w-14 bg-gray-700 rounded-full h-1.5 flex-shrink-0">
                      <div className="bg-amber-500 h-1.5 rounded-full"
                        style={{ width: `${(v.count / stats.topVehicules[0].count) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top clients */}
          <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-bold">⭐ Top clients</h3>
              {isAdmin && (
                <button onClick={() => navigate('/admin/users')} className="text-amber-500 text-xs hover:underline">
                  Voir tous →
                </button>
              )}
            </div>
            {!stats?.topClients?.length ? (
              <div className="flex flex-col items-center justify-center h-32 text-gray-600">
                <span className="text-3xl mb-2">👥</span>
                <p className="text-sm">Pas encore de données</p>
              </div>
            ) : (
              <div className="space-y-2">
                {stats.topClients.map((c, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl">
                    <span className="text-xl w-8 text-center flex-shrink-0">
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="text-white font-medium text-sm truncate">{c.user.nom}</p>
                        {c.client.statut === 'FIDEL' && <span className="text-amber-400 text-xs">⭐</span>}
                      </div>
                      <p className="text-gray-500 text-xs truncate">{c.user.email}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-amber-500 font-bold text-sm">{c.count} loc.</p>
                      <p className="text-gray-500 text-xs">{c.depense?.toLocaleString()} MAD</p>
                    </div>
                    <div className="w-14 bg-gray-700 rounded-full h-1.5 flex-shrink-0">
                      <div className="bg-green-500 h-1.5 rounded-full"
                        style={{ width: `${(c.count / stats.topClients[0].count) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Accès rapides ── */}
        <div className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
          <h3 className="text-white font-bold mb-4">⚡ Accès rapides</h3>
          <div className={`grid gap-3 ${isAdmin ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-3'}`}>
            <button onClick={() => navigate('/vehicules')}
              className="bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-xl p-4 text-center hover:bg-amber-500/20 transition group">
              <p className="text-3xl mb-2 group-hover:scale-110 transition-transform">🚗</p>
              <p className="text-sm font-bold">Véhicules</p>
              <p className="text-xs text-gray-500 mt-1">{stats?.vehicules.total} au total</p>
            </button>

            <button onClick={() => navigate('/reservations-agent')}
              className="bg-blue-500/10 border border-blue-500/30 text-blue-400 rounded-xl p-4 text-center hover:bg-blue-500/20 transition group">
              <p className="text-3xl mb-2 group-hover:scale-110 transition-transform">📋</p>
              <p className="text-sm font-bold">Réservations</p>
              <p className="text-xs text-gray-500 mt-1">{stats?.reservations.enCours} en cours</p>
            </button>

            <button onClick={() => navigate('/retours')}
              className={`${alertes.length > 0
                ? 'bg-orange-500/20 border-orange-500/50'
                : 'bg-orange-500/10 border-orange-500/30'
              } text-orange-400 border rounded-xl p-4 text-center hover:bg-orange-500/30 transition group`}>
              <p className="text-3xl mb-2 group-hover:scale-110 transition-transform">🔄</p>
              <p className="text-sm font-bold">Retours</p>
              <p className="text-xs mt-1">
                {alertes.length > 0
                  ? <span className="text-orange-400">⚠️ {alertes.length} alerte(s)</span>
                  : <span className="text-gray-500">Gérer</span>
                }
              </p>
            </button>

            {isAdmin && (
              <button onClick={() => navigate('/admin/users')}
                className="bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded-xl p-4 text-center hover:bg-purple-500/20 transition group">
                <p className="text-3xl mb-2 group-hover:scale-110 transition-transform">👥</p>
                <p className="text-sm font-bold">Utilisateurs</p>
                <p className="text-xs text-gray-500 mt-1">{stats?.clients.total} clients</p>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}