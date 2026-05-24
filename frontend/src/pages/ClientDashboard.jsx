import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Sidebar from '../components/Sidebar';

export default function ClientDashboard() {
  const { utilisateur } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading]           = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/reservations/mes-reservations')
      .then(res => setReservations(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const enCours   = reservations.filter(r => r.statut === 'CONFIRMEE');
  const terminees = reservations.filter(r => r.statut === 'TERMINEE');

  const S = {
    card: {
      background: 'var(--bg2)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      padding: '18px 20px',
    },
  };

  return (
    <div style={{
      display: 'flex', height: '100vh', overflow: 'hidden',
      fontFamily: "'Inter', sans-serif", background: 'var(--bg)'
    }}>
      <Sidebar />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Topbar */}
        <div style={{
          padding: '14px 24px',
          borderBottom: '1px solid var(--border)',
          background: 'rgba(6,9,18,0.9)',
          backdropFilter: 'blur(12px)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0, animation: 'slideDown 0.4s ease'
        }}>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)' }}>
              Mon espace client
            </h1>
            <p style={{ fontSize: 12, color: 'var(--text4)', marginTop: 2 }}>
              {new Date().toLocaleDateString('fr-FR', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
              })}
            </p>
          </div>
          <button
            onClick={() => navigate('/vehicules')}
            style={{
              padding: '8px 16px', borderRadius: 8,
              background: 'var(--blue)', color: 'white',
              border: 'none', fontSize: 12, fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.2s',
              fontFamily: "'Inter', sans-serif",
              boxShadow: '0 4px 14px rgba(37,99,235,0.3)'
            }}
            onMouseEnter={e => { e.target.style.background = '#1D4ED8'; e.target.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.target.style.background = 'var(--blue)'; e.target.style.transform = 'translateY(0)'; }}>
            + Réserver un véhicule
          </button>
        </div>

        {/* Contenu scrollable */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

          {/* Bienvenue */}
          <div style={{
            ...S.card,
            background: 'linear-gradient(135deg, rgba(37,99,235,0.08) 0%, rgba(6,9,18,0) 60%)',
            border: '1px solid rgba(37,99,235,0.2)',
            display: 'flex', alignItems: 'center', gap: 18,
            marginBottom: 20,
            animation: 'fadeUp 0.5s ease forwards', opacity: 0
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16,
              background: 'var(--blue)',
              display: 'flex', alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24, flexShrink: 0,
              boxShadow: '0 4px 20px rgba(37,99,235,0.35)'
            }}>
              👤
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.3px' }}>
                Bonjour, {utilisateur?.nom} 
              </div>
              <div style={{ fontSize: 13, color: 'var(--text4)', marginTop: 3 }}>
                {utilisateur?.email}
              </div>
            </div>
            <div style={{
              padding: '5px 14px', borderRadius: 20,
              background: 'rgba(37,99,235,0.12)',
              border: '1px solid rgba(37,99,235,0.2)',
              fontSize: 11, fontWeight: 700,
              color: 'var(--blue4)',
              letterSpacing: '0.5px', textTransform: 'uppercase'
            }}>
              Client
            </div>
          </div>

          {/* KPIs */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 12, marginBottom: 20
          }}>
            {[
              {
                label: 'Réservations totales',
                value: loading ? '—' : reservations.length,
                icon: '◷',
                bg: 'rgba(37,99,235,0.1)',
                color: 'var(--blue3)',
                delay: '0.1s'
              },
              {
                label: 'En cours',
                value: loading ? '—' : enCours.length,
                icon: '◈',
                bg: 'rgba(16,185,129,0.1)',
                color: 'var(--green)',
                delay: '0.15s'
              },
              {
                label: 'Terminées',
                value: loading ? '—' : terminees.length,
                icon: '◻',
                bg: 'rgba(107,130,168,0.1)',
                color: 'var(--text3)',
                delay: '0.2s'
              },
            ].map((k, i) => (
              <div key={i} style={{
                ...S.card,
                animation: `fadeUp 0.5s ease ${k.delay} forwards`,
                opacity: 0, transition: 'all 0.3s'
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{
                    fontSize: 11, fontWeight: 500, color: 'var(--text4)',
                    textTransform: 'uppercase', letterSpacing: '0.5px'
                  }}>
                    {k.label}
                  </div>
                  <div style={{
                    width: 30, height: 30, borderRadius: 8,
                    background: k.bg,
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 14, color: k.color
                  }}>
                    {k.icon}
                  </div>
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.5px' }}>
                  {k.value}
                </div>
              </div>
            ))}
          </div>

          {/* Actions rapides */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr',
            gap: 12, marginBottom: 20
          }}>
            {[
              {
                icon: '',
                title: 'Parcourir les véhicules',
                desc: 'Trouvez et réservez le véhicule idéal parmi notre flotte',
                path: '/vehicules',
                primary: true,
                delay: '0.25s'
              },
              {
                icon: '',
                title: 'Mes réservations',
                desc: 'Consultez l\'historique et le statut de vos locations',
                path: '/mes-reservations',
                primary: false,
                delay: '0.3s'
              },
            ].map((btn, i) => (
              <div key={i}
                onClick={() => navigate(btn.path)}
                style={{
                  ...S.card,
                  cursor: 'pointer',
                  background: btn.primary ? 'rgba(37,99,235,0.08)' : 'var(--bg2)',
                  border: `1px solid ${btn.primary ? 'rgba(37,99,235,0.2)' : 'var(--border)'}`,
                  padding: '20px 22px',
                  transition: 'all 0.25s ease',
                  animation: `fadeUp 0.5s ease ${btn.delay} forwards`,
                  opacity: 0
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--blue)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,0.15)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = btn.primary ? 'rgba(37,99,235,0.2)' : 'var(--border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: btn.primary ? 'rgba(37,99,235,0.15)' : 'var(--bg3)',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: 22,
                  marginBottom: 14
                }}>
                  {btn.icon}
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>
                  {btn.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text4)', lineHeight: 1.5 }}>
                  {btn.desc}
                </div>
                <div style={{
                  marginTop: 16, fontSize: 12, fontWeight: 600,
                  color: btn.primary ? 'var(--blue3)' : 'var(--text3)',
                  display: 'flex', alignItems: 'center', gap: 4
                }}>
                  Accéder <span style={{ transition: 'transform 0.2s' }}>→</span>
                </div>
              </div>
            ))}
          </div>

          {/* Dernières réservations */}
          <div style={{
            ...S.card,
            animation: 'fadeUp 0.5s ease 0.35s forwards', opacity: 0
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: 16
            }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>
                  Mes dernières réservations
                </div>
                <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 3 }}>
                  Aperçu de votre activité récente
                </div>
              </div>
              <button
                onClick={() => navigate('/mes-reservations')}
                style={{
                  fontSize: 11, color: 'var(--blue3)',
                  background: 'none', border: 'none',
                  cursor: 'pointer', fontFamily: "'Inter', sans-serif"
                }}>
                Voir tout →
              </button>
            </div>

            {loading ? (
              <div style={{
                height: 80, display: 'flex', alignItems: 'center',
                justifyContent: 'center', color: 'var(--text4)', fontSize: 13
              }}>
                Chargement...
              </div>
            ) : reservations.length === 0 ? (
              <div style={{
                height: 100, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                color: 'var(--text4)'
              }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>◷</div>
                <div style={{ fontSize: 13 }}>Aucune réservation pour le moment</div>
                <button
                  onClick={() => navigate('/vehicules')}
                  style={{
                    marginTop: 12, padding: '7px 16px', borderRadius: 8,
                    background: 'var(--blue)', color: 'white', border: 'none',
                    fontSize: 12, fontWeight: 600, cursor: 'pointer',
                    fontFamily: "'Inter', sans-serif"
                  }}>
                  Réserver maintenant →
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {reservations.slice(0, 4).map((r, i) => {
                  const statutConfig = {
                    CONFIRMEE: { label: 'En cours',  bg: '#0D1929', color: 'var(--blue2)', border: '#1E3B6B' },
                    TERMINEE:  { label: 'Terminée',  bg: '#0A1F14', color: 'var(--green)',  border: '#0F3320' },
                    ANNULEE:   { label: 'Annulée',   bg: '#1A0A0A', color: 'var(--red)',    border: '#3B1010' },
                  }[r.statut] || { label: r.statut, bg: 'var(--bg3)', color: 'var(--text3)', border: 'var(--border)' };

                  return (
                    <div key={i}
                      onClick={() => navigate('/mes-reservations')}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 14,
                        padding: '10px 12px',
                        background: 'var(--bg3)', borderRadius: 9,
                        cursor: 'pointer', transition: 'all 0.15s',
                        border: '1px solid transparent'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg4)'; e.currentTarget.style.borderColor = 'var(--border2)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg3)'; e.currentTarget.style.borderColor = 'transparent'; }}>

                      <div style={{
                        width: 36, height: 36, borderRadius: 9,
                        background: 'var(--bg4)',
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: 18, flexShrink: 0
                      }}>
                        🚗
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: 13, fontWeight: 600, color: 'var(--text)',
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                        }}>
                          {r.vehicule_id?.marque} {r.vehicule_id?.modele}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>
                          {new Date(r.date_debut).toLocaleDateString('fr-FR')}
                          {' → '}
                          {new Date(r.date_fin).toLocaleDateString('fr-FR')}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--blue3)', marginBottom: 4 }}>
                          {r.prix_total} MAD
                        </div>
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 8px', borderRadius: 20,
                          background: statutConfig.bg,
                          color: statutConfig.color,
                          border: `1px solid ${statutConfig.border}`,
                          fontSize: 10, fontWeight: 600
                        }}>
                          {statutConfig.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}