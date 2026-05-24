import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reservationService } from '../services/reservationService';
import Sidebar from '../components/Sidebar';

const STATUTS = {
  CONFIRMEE: { label: 'En cours',  bg: 'rgba(37,99,235,0.1)',   color: 'var(--blue3)', border: 'rgba(37,99,235,0.2)' },
  ANNULEE:   { label: 'Annulée',   bg: 'rgba(239,68,68,0.1)',   color: 'var(--red)',   border: 'rgba(239,68,68,0.2)' },
  TERMINEE:  { label: 'Terminée',  bg: 'rgba(107,130,168,0.1)', color: 'var(--text3)', border: 'var(--border)' },
};

export default function MesReservations() {
  const [reservations, setReservations] = useState([]);
  const [chargement, setChargement]     = useState(true);
  const [filtre, setFiltre]             = useState('TOUS');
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

  const filtrees = filtre === 'TOUS'
    ? reservations
    : reservations.filter(r => r.statut === filtre);

  const counts = {
    TOUS:      reservations.length,
    CONFIRMEE: reservations.filter(r => r.statut === 'CONFIRMEE').length,
    TERMINEE:  reservations.filter(r => r.statut === 'TERMINEE').length,
    ANNULEE:   reservations.filter(r => r.statut === 'ANNULEE').length,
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
          padding: '13px 24px',
          borderBottom: '1px solid var(--border)',
          background: 'rgba(6,9,18,0.9)',
          backdropFilter: 'blur(12px)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0, animation: 'slideDown 0.4s ease'
        }}>
          <div>
            <h1 style={{ fontSize: 17, fontWeight: 600, color: 'var(--text)' }}>
              Mes réservations
            </h1>
            <p style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>
              {reservations.length} réservation(s) au total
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
            + Nouvelle réservation
          </button>
        </div>

        {/* Contenu */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

          {/* Filtres */}
          <div style={{
            display: 'flex', gap: 6, marginBottom: 20,
            background: 'var(--bg2)', border: '1px solid var(--border)',
            borderRadius: 10, padding: 4, width: 'fit-content'
          }}>
            {[
              { key: 'TOUS',      label: 'Toutes' },
              { key: 'CONFIRMEE', label: 'En cours' },
              { key: 'TERMINEE',  label: 'Terminées' },
              { key: 'ANNULEE',   label: 'Annulées' },
            ].map(f => (
              <button key={f.key} onClick={() => setFiltre(f.key)}
                style={{
                  padding: '6px 14px', borderRadius: 7,
                  fontSize: 12, fontWeight: 500, cursor: 'pointer',
                  transition: 'all 0.2s', border: 'none',
                  fontFamily: "'Inter', sans-serif",
                  background: filtre === f.key ? 'var(--blue)' : 'transparent',
                  color: filtre === f.key ? 'white' : 'var(--text3)',
                  boxShadow: filtre === f.key ? '0 2px 8px rgba(37,99,235,0.3)' : 'none'
                }}>
                {f.label}
                <span style={{
                  marginLeft: 6, padding: '1px 6px', borderRadius: 20,
                  fontSize: 10, fontWeight: 700,
                  background: filtre === f.key ? 'rgba(255,255,255,0.2)' : 'var(--bg3)',
                  color: filtre === f.key ? 'white' : 'var(--text4)'
                }}>
                  {counts[f.key]}
                </span>
              </button>
            ))}
          </div>

          {/* Liste */}
          {chargement ? (
            <div style={{ textAlign: 'center', color: 'var(--text4)', paddingTop: 60, fontSize: 13 }}>
              Chargement...
            </div>
          ) : filtrees.length === 0 ? (
            <div style={{
              textAlign: 'center', paddingTop: 60,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12
            }}>
              <div style={{ fontSize: 36, color: 'var(--text4)' }}>◷</div>
              <div style={{ fontSize: 14, color: 'var(--text4)' }}>Aucune réservation</div>
              <button
                onClick={() => navigate('/vehicules')}
                style={{
                  padding: '8px 20px', borderRadius: 8,
                  background: 'var(--blue)', color: 'white',
                  border: 'none', fontSize: 12, fontWeight: 600,
                  cursor: 'pointer', fontFamily: "'Inter', sans-serif"
                }}>
                Réserver un véhicule →
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtrees.map((r, i) => {
                const statut = STATUTS[r.statut];
                const jours  = Math.ceil((new Date(r.date_fin) - new Date(r.date_debut)) / (1000 * 60 * 60 * 24));
                return (
                  <div key={r._id} style={{
                    background: 'var(--bg2)',
                    border: '1px solid var(--border)',
                    borderRadius: 12, overflow: 'hidden',
                    transition: 'all 0.25s ease',
                    animation: `fadeUp 0.4s ease ${i * 0.04}s forwards`, opacity: 0
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}>

                    {/* Barre colorée en haut */}
                    <div style={{
                      height: 3,
                      background: r.statut === 'CONFIRMEE' ? 'var(--blue)'
                        : r.statut === 'TERMINEE' ? 'var(--green)'
                        : 'var(--red)',
                      opacity: 0.6
                    }} />

                    <div style={{ padding: '16px 18px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>

                        {/* Infos voiture */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{
                            width: 42, height: 42, borderRadius: 10,
                            background: 'var(--bg3)', border: '1px solid var(--border)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 20, flexShrink: 0
                          }}>
                            🚗
                          </div>
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
                              {r.vehicule_id?.marque} {r.vehicule_id?.modele}
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>
                              {r.vehicule_id?.immatriculation}
                            </div>
                          </div>
                        </div>

                        {/* Badge statut */}
                        <span style={{
                          padding: '4px 10px', borderRadius: 20,
                          background: statut.bg, color: statut.color,
                          border: `1px solid ${statut.border}`,
                          fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap'
                        }}>
                          {statut.label}
                        </span>
                      </div>

                      {/* Détails */}
                      <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: 12, padding: '12px 14px',
                        background: 'var(--bg3)', borderRadius: 9,
                        border: '1px solid var(--border)', marginBottom: 12
                      }}>
                        {[
                          { label: 'Date début', val: new Date(r.date_debut).toLocaleDateString('fr-FR') },
                          { label: 'Date fin',   val: new Date(r.date_fin).toLocaleDateString('fr-FR') },
                          { label: 'Durée',      val: `${jours} jour${jours > 1 ? 's' : ''}` },
                          { label: 'Prix total', val: `${r.prix_total} MAD`, highlight: true },
                        ].map((d, j) => (
                          <div key={j}>
                            <div style={{ fontSize: 10, color: 'var(--text4)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                              {d.label}
                            </div>
                            <div style={{
                              fontSize: 13, fontWeight: 600,
                              color: d.highlight ? 'var(--blue3)' : 'var(--text2)'
                            }}>
                              {d.val}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Action annuler */}
                      {r.statut === 'CONFIRMEE' && (
                        <button
                          onClick={() => annuler(r._id)}
                          style={{
                            padding: '7px 14px', borderRadius: 7,
                            background: 'rgba(239,68,68,0.08)',
                            color: 'var(--red)',
                            border: '1px solid rgba(239,68,68,0.2)',
                            fontSize: 11, fontWeight: 500, cursor: 'pointer',
                            transition: 'all 0.2s', fontFamily: "'Inter', sans-serif"
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}>
                          × Annuler cette réservation
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}