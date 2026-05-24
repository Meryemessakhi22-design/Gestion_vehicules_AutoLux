import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Sidebar from '../components/Sidebar';

const MOIS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];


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
    <div style={{
      background: fait ? 'var(--bg3)' : 'rgba(239,68,68,0.05)',
      border: `1px solid ${fait ? 'var(--border)' : 'rgba(239,68,68,0.2)'}`,
      borderRadius: 10, padding: '12px 14px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: 12, opacity: fait ? 0.6 : 1,
      transition: 'all 0.3s'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: fait ? 'var(--bg4)' : 'rgba(239,68,68,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16
        }}>
          {fait ? '🔧' : '⚠'}
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
            {vehicule.marque} {vehicule.modele}
          </div>
          <div style={{ fontSize: 11, color: 'var(--red)', fontWeight: 600, marginTop: 1 }}>
            {vehicule.immatriculation}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text4)' }}>
            {vehicule.kilometrage?.toLocaleString()} km
          </div>
        </div>
      </div>
      {!fait ? (
        <button
          onClick={mettreEnMaintenance}
          disabled={loading}
          style={{
            padding: '6px 12px', borderRadius: 7,
            background: 'rgba(239,68,68,0.12)',
            color: 'var(--red)',
            border: '1px solid rgba(239,68,68,0.25)',
            fontSize: 11, fontWeight: 600, cursor: 'pointer',
            whiteSpace: 'nowrap', transition: 'all 0.2s',
            fontFamily: "'Inter', sans-serif",
            opacity: loading ? 0.5 : 1
          }}>
          {loading ? '...' : '→ Maintenance'}
        </button>
      ) : (
        <span style={{
          padding: '4px 10px', borderRadius: 20,
          background: 'var(--bg4)', color: 'var(--text3)',
          fontSize: 10, fontWeight: 600, whiteSpace: 'nowrap'
        }}>
          En maintenance ✓
        </span>
      )}
    </div>
  );
}

// ── KPI Card ─────────────────────────────
function KPICard({ label, value, sub, trend, trendUp, icon, iconBg, delay, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--bg2)', border: '1px solid var(--border)',
        borderRadius: 12, padding: '16px 18px',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden',
        animation: `fadeUp 0.5s ease ${delay}s forwards`, opacity: 0
      }}
      onMouseEnter={e => {
        if (onClick) {
          e.currentTarget.style.borderColor = 'var(--blue)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          {label}
        </div>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: iconBg, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 15
        }}>
          {icon}
        </div>
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.5px', marginBottom: 8 }}>
        {value}
      </div>
      {(trend || sub) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {trend && (
            <span style={{
              fontSize: 11, fontWeight: 600,
              padding: '2px 7px', borderRadius: 20,
              background: trendUp ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
              color: trendUp ? 'var(--green)' : 'var(--red)'
            }}>
              {trendUp ? '↑' : '↓'} {trend}
            </span>
          )}
          {sub && <span style={{ fontSize: 11, color: 'var(--text4)' }}>{sub}</span>}
        </div>
      )}
    </div>
  );
}

// ── Dashboard ────────────────────────────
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
    api.get('/vehicules/public').then(res => {
      const v = res.data.data.find(v => v.ajustement_saisonnier > 0);
      if (v) setAjustementActif(v.ajustement_saisonnier);
    }).catch(() => {});
  }, []);

  const handleAjusterPrix = async () => {
  if (!pourcentage || Number(pourcentage) <= 0) {
    setMsgPrix({ type: 'erreur', text: 'Entrez un pourcentage valide' });
    return;
  }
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
    setMsgPrix({
      type: 'erreur',
      text: err.response?.data?.message || 'Erreur'
    });
  } finally {
    setLoadingPrix(false);
  }
};
  const handleReinitialiser = async () => {
    if (!confirm('Réinitialiser tous les prix ?')) return;
    setLoadingPrix(true);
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
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Inter', sans-serif"
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16, animation: 'pulse 2s infinite' }}>🚗</div>
        <div style={{ fontSize: 15, color: 'var(--text2)' }}>Chargement du dashboard...</div>
      </div>
    </div>
  );

  const maxRevenu = stats?.revenuParMois?.length
    ? Math.max(...stats.revenuParMois.map(r => r.revenu), 1) : 1;

  const tauxColor = stats?.tauxOccupation >= 75 ? 'var(--green)'
    : stats?.tauxOccupation >= 50 ? 'var(--blue3)' : 'var(--red)';
  const tauxBg = stats?.tauxOccupation >= 75 ? 'var(--green)'
    : stats?.tauxOccupation >= 50 ? 'var(--blue)' : 'var(--red)';

  const S = {
    section: { marginBottom: 6, fontSize: 12, fontWeight: 600, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.8px' },
    card: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '18px 20px' },
    cardTitle: { fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 4 },
    cardSub: { fontSize: 11, color: 'var(--text4)' },
    sep: { height: 1, background: 'var(--border)', margin: '16px 0' },
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: "'Inter', sans-serif", background: 'var(--bg)' }}>
      <Sidebar reservationsEnCours={stats?.reservations.enCours || 0} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Topbar */}
        <div style={{
          padding: '14px 24px', borderBottom: '1px solid var(--border)',
          background: 'rgba(6,9,18,0.9)', backdropFilter: 'blur(12px)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0, animation: 'slideDown 0.4s ease'
        }}>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)' }}>
              {isAdmin ? 'Dashboard Administrateur' : 'Dashboard Agent'}
            </h1>
            <p style={{ fontSize: 12, color: 'var(--text4)', marginTop: 2 }}>
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={charger}
              style={{
                padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 500,
                background: 'transparent', color: 'var(--text3)',
                border: '1px solid var(--border)', cursor: 'pointer',
                transition: 'all 0.2s', fontFamily: "'Inter', sans-serif"
              }}
              onMouseEnter={e => { e.target.style.borderColor = 'var(--blue)'; e.target.style.color = 'var(--blue4)'; }}
              onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text3)'; }}>
              ↻ Actualiser
            </button>
            <button
              onClick={() => navigate('/vehicules')}
              style={{
                padding: '7px 16px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                background: 'var(--blue)', color: 'white', border: 'none',
                cursor: 'pointer', transition: 'all 0.2s', fontFamily: "'Inter', sans-serif",
                boxShadow: '0 4px 14px rgba(37,99,235,0.3)'
              }}
              onMouseEnter={e => { e.target.style.background = '#1D4ED8'; e.target.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.target.style.background = 'var(--blue)'; e.target.style.transform = 'translateY(0)'; }}>
              + Nouveau véhicule
            </button>
          </div>
        </div>

        {/* Contenu scrollable */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

          {/* ── Alertes maintenance ── */}
          {alertes.length > 0 && (
            <div style={{
              ...S.card, marginBottom: 20,
              background: 'rgba(239,68,68,0.04)',
              border: '1px solid rgba(239,68,68,0.18)',
              animation: 'scaleIn 0.3s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div style={{ fontSize: 14 }}>⚠</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--red)' }}>
                  Alertes Maintenance
                </div>
                <span style={{
                  marginLeft: 4, padding: '1px 8px', borderRadius: 20,
                  background: 'var(--red)', color: 'white',
                  fontSize: 10, fontWeight: 700
                }}>
                  {alertes.length}
                </span>
                <div style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text4)' }}>
                  Ces véhicules dépassent 10 000 km
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
                {alertes.map(v => (
                  <AlerteCard key={v._id} vehicule={v} onMaintenance={charger} />
                ))}
              </div>
            </div>
          )}

          {/* ── Ajustement prix — ADMIN seulement ── */}
          {isAdmin && (
            <div style={{
              ...S.card, marginBottom: 20,
              border: '1px solid rgba(37,99,235,0.2)',
              background: 'rgba(37,99,235,0.03)',
              animation: 'fadeUp 0.4s ease'
            }}>
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>
                    Ajustement Prix Saisonnier
                  </div>
                  {ajustementActif > 0 && (
                    <span style={{
                      padding: '2px 10px', borderRadius: 20,
                      background: 'rgba(37,99,235,0.15)', color: 'var(--blue4)',
                      border: '1px solid rgba(37,99,235,0.2)',
                      fontSize: 11, fontWeight: 600
                    }}>
                      +{ajustementActif}% actif
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text4)' }}>
                  Appliquer une majoration sur tous les véhicules existants
                </div>
              </div>

              {msgPrix && (
                <div style={{
                  padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: 12,
                  background: msgPrix.type === 'succes' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                  border: `1px solid ${msgPrix.type === 'succes' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                  color: msgPrix.type === 'succes' ? 'var(--green)' : 'var(--red)'
                }}>
                  {msgPrix.text}
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <label style={{ display: 'block', fontSize: 11, color: 'var(--text4)', marginBottom: 6, fontWeight: 500 }}>
                    Pourcentage de majoration
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="number"
                      value={pourcentage}
                      onChange={e => setPourcentage(e.target.value)}
                      min="1" max="200"
                      placeholder="ex: 20"
                      style={{
                        width: '100%', padding: '10px 40px 10px 14px',
                        background: 'var(--bg3)', color: 'var(--text)',
                        border: '1px solid var(--border)', borderRadius: 9,
                        fontSize: 16, fontWeight: 700, outline: 'none',
                        fontFamily: "'Inter', sans-serif", transition: 'all 0.2s'
                      }}
                      onFocus={e => { e.target.style.borderColor = 'var(--blue)'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; }}
                      onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                    />
                    <span style={{
                      position: 'absolute', right: 14, top: '50%',
                      transform: 'translateY(-50%)',
                      fontSize: 14, fontWeight: 700, color: 'var(--blue3)'
                    }}>%</span>
                  </div>
                  {pourcentage && Number(pourcentage) > 0 && (
                    <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 5 }}>
                      Exemple : 300 MAD →{' '}
                      <strong style={{ color: 'var(--blue3)' }}>
                        {Math.round(300 * (1 + Number(pourcentage) / 100))} MAD
                      </strong>
                    </div>
                  )}
                </div>

                <button
                  onClick={handleAjusterPrix}
                  disabled={loadingPrix || !pourcentage || Number(pourcentage) <= 0}
                  style={{
                    padding: '10px 18px', borderRadius: 9,
                    background: 'var(--blue)', color: 'white',
                    border: 'none', fontSize: 13, fontWeight: 600,
                    cursor: loadingPrix || !pourcentage ? 'not-allowed' : 'pointer',
                    opacity: loadingPrix || !pourcentage ? 0.5 : 1,
                    transition: 'all 0.2s', whiteSpace: 'nowrap',
                    fontFamily: "'Inter', sans-serif",
                    boxShadow: '0 4px 14px rgba(37,99,235,0.3)'
                  }}>
                  {loadingPrix ? '...' : '✓ Appliquer'}
                </button>

                {ajustementActif > 0 && (
                  <button
                    onClick={handleReinitialiser}
                    disabled={loadingPrix}
                    style={{
                      padding: '10px 18px', borderRadius: 9,
                      background: 'transparent', color: 'var(--text3)',
                      border: '1px solid var(--border)', fontSize: 13, fontWeight: 600,
                      cursor: loadingPrix ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s', whiteSpace: 'nowrap',
                      fontFamily: "'Inter', sans-serif"
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--red)'; e.currentTarget.style.color = 'var(--red)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text3)'; }}>
                    ↺ Réinitialiser
                  </button>
                )}
              </div>

              {ajustementActif > 0 && (
                <div style={{
                  marginTop: 12, padding: '9px 12px', borderRadius: 8,
                  background: 'rgba(37,99,235,0.06)',
                  border: '1px solid rgba(37,99,235,0.12)',
                  fontSize: 11, color: 'var(--blue4)'
                }}>
                  ℹ +{ajustementActif}% appliqué sur tous les véhicules · Cliquez "Réinitialiser" pour revenir aux prix d'origine
                </div>
              )}
            </div>
          )}

          {/* ── KPIs ligne 1 ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>

            {/* Taux occupation */}
            <div style={{
              ...S.card, gridColumn: 'span 1',
              animation: 'fadeUp 0.5s ease 0.05s forwards', opacity: 0
            }}>
              <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
                Taux d'occupation
              </div>
              <div style={{ fontSize: 32, fontWeight: 700, color: tauxColor, letterSpacing: '-0.5px', marginBottom: 10 }}>
                {stats?.tauxOccupation}%
              </div>
              <div style={{ height: 4, background: 'var(--bg4)', borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
                <div style={{ height: '100%', borderRadius: 4, background: tauxBg, width: `${stats?.tauxOccupation}%`, transition: 'width 1s ease' }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--text4)' }}>
                {stats?.vehicules.loues} loués / {stats?.vehicules.total} véhicules
              </div>
            </div>

            <KPICard
              label="Revenus ce mois"
              value={`${stats?.revenus.ce_mois?.toLocaleString()} MAD`}
              sub={`Total : ${stats?.revenus.total?.toLocaleString()} MAD`}
              icon="◈" iconBg="rgba(6,182,212,0.12)"
              delay={0.1}
            />
            <KPICard
              label="Clients inscrits"
              value={stats?.clients.total}
              sub={`⭐ ${stats?.clients.fideles} fidèles`}
              icon="◉" iconBg="rgba(16,185,129,0.12)"
              delay={0.15}
            />
            <KPICard
              label="Réservations"
              value={stats?.reservations.total}
              sub={`${stats?.reservations.enCours} en cours · ${stats?.reservations.terminees} terminées`}
              icon="◷" iconBg="rgba(139,92,246,0.12)"
              delay={0.2}
            />
          </div>

          {/* ── KPIs véhicules ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Total', value: stats?.vehicules.total,        icon: '◻', bg: 'rgba(37,99,235,0.1)',  link: '/vehicules' },
              { label: 'Disponibles', value: stats?.vehicules.disponibles, icon: '◈', bg: 'rgba(16,185,129,0.1)', link: '/vehicules' },
              { label: 'Loués',       value: stats?.vehicules.loues,       icon: '◷', bg: 'rgba(37,99,235,0.1)',  link: '/reservations-agent' },
              { label: 'Maintenance', value: stats?.vehicules.maintenance,  icon: '⚙', bg: 'rgba(239,68,68,0.1)' },
            ].map((item, i) => (
              <div key={i}
                onClick={() => item.link && navigate(item.link)}
                style={{
                  ...S.card, display: 'flex', alignItems: 'center', gap: 14,
                  cursor: item.link ? 'pointer' : 'default',
                  transition: 'all 0.2s',
                  animation: `fadeUp 0.5s ease ${0.05 * i + 0.25}s forwards`, opacity: 0
                }}
                onMouseEnter={e => { if (item.link) { e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                <div style={{ width: 38, height: 38, borderRadius: 9, background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, flexShrink: 0 }}>
                  {item.icon}
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text4)', marginBottom: 3 }}>{item.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)' }}>{item.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Graphiques ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16, marginBottom: 20 }}>

            {/* Revenus par mois */}
            <div style={{ ...S.card, animation: 'fadeUp 0.5s ease 0.3s forwards', opacity: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                <div>
                  <div style={S.cardTitle}>Revenus mensuels</div>
                  <div style={S.cardSub}>6 derniers mois · survolez pour détail</div>
                </div>
                <span style={{
                  fontSize: 11, padding: '3px 10px', borderRadius: 20,
                  background: 'var(--bg3)', color: 'var(--text3)',
                  border: '1px solid var(--border)'
                }}>
                  {stats?.revenus.total?.toLocaleString()} MAD
                </span>
              </div>

              {!stats?.revenuParMois?.length ? (
                <div style={{ height: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text4)' }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>📊</div>
                  <div style={{ fontSize: 12 }}>Pas encore de données</div>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 120, marginBottom: 8 }}>
                    {stats.revenuParMois.map((r, i) => {
                      const h = Math.max((r.revenu / maxRevenu) * 110, 4);
                      return (
                        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, position: 'relative' }}
                          onMouseEnter={e => {
                            const tip = e.currentTarget.querySelector('.tip');
                            if (tip) tip.style.display = 'block';
                          }}
                          onMouseLeave={e => {
                            const tip = e.currentTarget.querySelector('.tip');
                            if (tip) tip.style.display = 'none';
                          }}>
                          <div className="tip" style={{
                            display: 'none', position: 'absolute', bottom: '100%',
                            left: '50%', transform: 'translateX(-50%)',
                            background: 'var(--bg3)', border: '1px solid var(--border2)',
                            borderRadius: 8, padding: '8px 10px', marginBottom: 6,
                            whiteSpace: 'nowrap', zIndex: 10, fontSize: 11,
                            boxShadow: '0 4px 16px rgba(0,0,0,0.4)'
                          }}>
                            <div style={{ fontWeight: 700, color: 'var(--blue3)', marginBottom: 2 }}>
                              {r.revenu?.toLocaleString()} MAD
                            </div>
                            <div style={{ color: 'var(--text4)' }}>{r.count} location(s)</div>
                            <div style={{ color: 'var(--text4)' }}>{MOIS[r._id.mois - 1]} {r._id.annee}</div>
                          </div>
                          <div style={{
                            width: '100%', height: `${h}px`,
                            background: i === stats.revenuParMois.length - 1
                              ? 'var(--blue2)' : 'var(--blue)',
                            borderRadius: '5px 5px 0 0',
                            opacity: 0.6 + (i / stats.revenuParMois.length) * 0.4,
                            cursor: 'pointer', transition: 'all 0.2s'
                          }}
                            onMouseEnter={e => { e.target.style.opacity = 1; e.target.style.background = 'var(--blue3)'; }}
                            onMouseLeave={e => { e.target.style.opacity = 0.6 + (i / stats.revenuParMois.length) * 0.4; e.target.style.background = i === stats.revenuParMois.length - 1 ? 'var(--blue2)' : 'var(--blue)'; }}
                          />
                          <div style={{ fontSize: 9, color: 'var(--text4)' }}>{MOIS[r._id.mois - 1]}</div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              <div style={S.sep} />

              {/* Progress bars */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { label: 'Disponibles', value: stats?.vehicules.disponibles, bg: 'var(--blue)' },
                  { label: 'Loués',       value: stats?.vehicules.loues,       bg: 'var(--green)' },
                  { label: 'Maintenance', value: stats?.vehicules.maintenance,  bg: 'var(--red)' },
                ].map(item => {
                  const pct = stats?.vehicules.total > 0 ? Math.round((item.value / stats.vehicules.total) * 100) : 0;
                  return (
                    <div key={item.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 5 }}>
                        <span style={{ color: 'var(--text4)' }}>{item.label}</span>
                        <span style={{ color: 'var(--text2)', fontWeight: 500 }}>{item.value} · {pct}%</span>
                      </div>
                      <div style={{ height: 4, background: 'var(--bg4)', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: item.bg, borderRadius: 4, transition: 'width 1s ease' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Parc + Stats */}
            <div style={{ ...S.card, animation: 'fadeUp 0.5s ease 0.35s forwards', opacity: 0 }}>
              <div style={{ ...S.cardTitle, marginBottom: 16 }}>Parc automobile</div>

              {/* Donut SVG */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
                <svg width="100" height="100" viewBox="0 0 100 100" style={{ flexShrink: 0 }}>
                  <circle cx="50" cy="50" r="38" fill="none" stroke="var(--bg4)" strokeWidth="14"/>
                  {(() => {
                    const total = stats?.vehicules.total || 1;
                    const dispo = stats?.vehicules.disponibles || 0;
                    const loues = stats?.vehicules.loues || 0;
                    const maint = stats?.vehicules.maintenance || 0;
                    const circ  = 2 * Math.PI * 38;
                    let offset  = 0;
                    return [
                      { v: dispo, color: 'var(--blue)' },
                      { v: loues, color: 'var(--green)' },
                      { v: maint, color: 'var(--red)' },
                    ].map((seg, i) => {
                      const dash = (seg.v / total) * circ;
                      const el = (
                        <circle key={i} cx="50" cy="50" r="38" fill="none"
                          stroke={seg.color} strokeWidth="14"
                          strokeDasharray={`${dash} ${circ - dash}`}
                          strokeDashoffset={-offset + circ / 4}
                          style={{ transition: 'all 1s ease' }}
                        />
                      );
                      offset += dash;
                      return el;
                    });
                  })()}
                  <text x="50" y="46" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--text)" fontFamily="Inter">
                    {stats?.vehicules.total}
                  </text>
                  <text x="50" y="59" textAnchor="middle" fontSize="8" fill="var(--text4)" fontFamily="Inter">
                    véhicules
                  </text>
                </svg>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  {[
                    { label: 'Disponibles', val: stats?.vehicules.disponibles, color: 'var(--blue)' },
                    { label: 'Loués',       val: stats?.vehicules.loues,       color: 'var(--green)' },
                    { label: 'Maintenance', val: stats?.vehicules.maintenance,  color: 'var(--red)' },
                  ].map(l => (
                    <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: l.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: 'var(--text3)', flex: 1 }}>{l.label}</span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)' }}>{l.val}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={S.sep} />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  { label: 'Moy./location', val: stats?.revenus.total > 0 && stats?.reservations.terminees > 0 ? Math.round(stats.revenus.total / stats.reservations.terminees) + ' MAD' : '—' },
                  { label: 'Terminées', val: stats?.reservations.terminees },
                  { label: 'Clients fidèles', val: `⭐ ${stats?.clients.fideles}` },
                  { label: 'En retard', val: '—' },
                ].map((s, i) => (
                  <div key={i} style={{
                    background: 'var(--bg3)', borderRadius: 8,
                    padding: '10px 12px', textAlign: 'center'
                  }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>{s.val}</div>
                    <div style={{ fontSize: 10, color: 'var(--text4)', marginTop: 3 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Top véhicules + Top clients ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            {[
              { title: 'Top véhicules', data: stats?.topVehicules, link: '/vehicules',
                render: (v, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 12px', background: 'var(--bg3)', borderRadius: 9,
                    transition: 'all 0.2s', cursor: 'pointer'
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg4)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--bg3)'}>
                    <span style={{ fontSize: 16, width: 22, textAlign: 'center', flexShrink: 0 }}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}.`}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {v.vehicule.marque} {v.vehicule.modele}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text4)' }}>{v.vehicule.immatriculation}</div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--blue3)' }}>{v.count} loc.</div>
                      <div style={{ fontSize: 10, color: 'var(--text4)' }}>{v.revenu?.toLocaleString()} MAD</div>
                    </div>
                    <div style={{ width: 40, height: 3, background: 'var(--bg4)', borderRadius: 3, overflow: 'hidden', flexShrink: 0 }}>
                      <div style={{ height: '100%', background: 'var(--blue)', borderRadius: 3, width: `${(v.count / stats.topVehicules[0].count) * 100}%` }} />
                    </div>
                  </div>
                )
              },
              { title: 'Top clients', data: stats?.topClients, link: isAdmin ? '/admin/users' : null,
                render: (c, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 12px', background: 'var(--bg3)', borderRadius: 9,
                    transition: 'all 0.2s', cursor: 'pointer'
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg4)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--bg3)'}>
                    <span style={{ fontSize: 16, width: 22, textAlign: 'center', flexShrink: 0 }}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}.`}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.user.nom}
                        </div>
                        {c.client.statut === 'FIDEL' && <span style={{ fontSize: 10 }}>⭐</span>}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.user.email}</div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--blue3)' }}>{c.count} loc.</div>
                      <div style={{ fontSize: 10, color: 'var(--text4)' }}>{c.depense?.toLocaleString()} MAD</div>
                    </div>
                    <div style={{ width: 40, height: 3, background: 'var(--bg4)', borderRadius: 3, overflow: 'hidden', flexShrink: 0 }}>
                      <div style={{ height: '100%', background: 'var(--green)', borderRadius: 3, width: `${(c.count / stats.topClients[0].count) * 100}%` }} />
                    </div>
                  </div>
                )
              }
            ].map((section, si) => (
              <div key={si} style={{ ...S.card, animation: `fadeUp 0.5s ease ${0.4 + si * 0.05}s forwards`, opacity: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div style={S.cardTitle}>{section.title}</div>
                  {section.link && (
                    <button
                      onClick={() => navigate(section.link)}
                      style={{ fontSize: 11, color: 'var(--blue3)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'Inter', sans-serif" }}>
                      Voir tous →
                    </button>
                  )}
                </div>
                {!section.data?.length ? (
                  <div style={{ height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: 'var(--text4)' }}>
                    Pas encore de données
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {section.data.map((item, i) => section.render(item, i))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* ── Accès rapides ── */}
          <div style={{ ...S.card, animation: 'fadeUp 0.5s ease 0.5s forwards', opacity: 0 }}>
            <div style={{ ...S.cardTitle, marginBottom: 14 }}>Accès rapides</div>
            <div style={{ display: 'grid', gridTemplateColumns: isAdmin ? 'repeat(4,1fr)' : 'repeat(3,1fr)', gap: 10 }}>
              {[
                { icon: '◻', label: 'Véhicules', sub: `${stats?.vehicules.total} au total`, path: '/vehicules', color: 'rgba(37,99,235,0.08)', border: 'rgba(37,99,235,0.15)', text: 'var(--blue4)' },
                { icon: '◷', label: 'Réservations', sub: `${stats?.reservations.enCours} en cours`, path: '/reservations-agent', color: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.15)', text: '#34D399' },
                { icon: '↩', label: 'Retours', sub: alertes.length > 0 ? `⚠ ${alertes.length} alerte(s)` : 'Gérer', path: '/retours', color: alertes.length > 0 ? 'rgba(239,68,68,0.08)' : 'rgba(37,99,235,0.05)', border: alertes.length > 0 ? 'rgba(239,68,68,0.2)' : 'rgba(37,99,235,0.1)', text: alertes.length > 0 ? 'var(--red)' : 'var(--text3)' },
                ...(isAdmin ? [{ icon: '◉', label: 'Utilisateurs', sub: `${stats?.clients.total} clients`, path: '/admin/users', color: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.15)', text: '#A78BFA' }] : [])
              ].map((btn, i) => (
                <div key={i}
                  onClick={() => navigate(btn.path)}
                  style={{
                    padding: '14px 16px', borderRadius: 10, cursor: 'pointer',
                    background: btn.color, border: `1px solid ${btn.border}`,
                    textAlign: 'center', transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.2)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
                  <div style={{ fontSize: 22, color: btn.text, marginBottom: 8 }}>{btn.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text2)', marginBottom: 3 }}>{btn.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text4)' }}>{btn.sub}</div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}