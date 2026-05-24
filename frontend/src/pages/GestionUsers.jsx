import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import ExportButtons from '../components/ExportButtons';

const ROLES = {
  ADMIN:  { bg: 'rgba(139,92,246,0.1)', color: '#A78BFA', border: 'rgba(139,92,246,0.2)', label: 'Admin' },
  AGENT:  { bg: 'rgba(37,99,235,0.1)',  color: 'var(--blue3)', border: 'rgba(37,99,235,0.2)', label: 'Agent' },
  CLIENT: { bg: 'rgba(16,185,129,0.1)', color: 'var(--green)', border: 'rgba(16,185,129,0.2)', label: 'Client' },
};

const inputStyle = {
  background: 'var(--bg3)', color: 'var(--text)',
  border: '1px solid var(--border)', borderRadius: 8,
  padding: '9px 14px', fontSize: 13, outline: 'none',
  transition: 'all 0.2s', fontFamily: "'Inter', sans-serif", width: '100%'
};

export default function GestionUsers() {
  const [utilisateurs, setUtilisateurs]     = useState([]);
  const [clients, setClients]               = useState([]);
  const [onglet, setOnglet]                 = useState('TOUS');
  const [chargement, setChargement]         = useState(true);
  const [recherche, setRecherche]           = useState('');
  const [clientDetail, setClientDetail]     = useState(null);
  const [loadingDetail, setLoadingDetail]   = useState(false);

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

  const focusStyle = e => { e.target.style.borderColor = 'var(--blue)'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; };
  const blurStyle  = e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: "'Inter', sans-serif", background: 'var(--bg)' }}>
      <Sidebar />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* ── Topbar ── */}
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
              Gestion des utilisateurs
            </h1>
            <p style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>
              {utilisateurs.length} utilisateur(s) · {clients.length} client(s)
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ExportButtons type="clients" />
          </div>
        </div>

        {/* ── Contenu ── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

          {/* Onglets + recherche */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>

            {/* Onglets */}
            <div style={{ display: 'flex', gap: 6, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: 4 }}>
              {[
                { key: 'TOUS',    label: `Tous les utilisateurs`, count: utilisateurs.length },
                { key: 'CLIENTS', label: `Clients`,               count: clients.length },
              ].map(o => (
                <button key={o.key} onClick={() => setOnglet(o.key)}
                  style={{
                    padding: '7px 14px', borderRadius: 7,
                    fontSize: 12, fontWeight: 500, cursor: 'pointer',
                    transition: 'all 0.2s', border: 'none',
                    fontFamily: "'Inter', sans-serif",
                    background: onglet === o.key ? 'var(--blue)' : 'transparent',
                    color: onglet === o.key ? 'white' : 'var(--text3)',
                    boxShadow: onglet === o.key ? '0 2px 8px rgba(37,99,235,0.3)' : 'none'
                  }}>
                  {o.label}
                  <span style={{
                    marginLeft: 6, padding: '1px 7px', borderRadius: 20,
                    fontSize: 10, fontWeight: 700,
                    background: onglet === o.key ? 'rgba(255,255,255,0.2)' : 'var(--bg3)',
                    color: onglet === o.key ? 'white' : 'var(--text4)'
                  }}>
                    {o.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Recherche */}
            <input
              type="text"
              placeholder="Rechercher par nom ou email..."
              value={recherche}
              onChange={e => setRecherche(e.target.value)}
              style={{ ...inputStyle, flex: 1, minWidth: 200 }}
              onFocus={focusStyle} onBlur={blurStyle}
            />
          </div>

          {/* ── Contenu onglet ── */}
          {chargement ? (
            <div style={{ textAlign: 'center', color: 'var(--text4)', paddingTop: 60, fontSize: 13 }}>
              Chargement...
            </div>
          ) : onglet === 'TOUS' ? (

            /* ── Tous les utilisateurs ── */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {utilisateursFiltres.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text4)', paddingTop: 40, fontSize: 13 }}>
                  Aucun utilisateur trouvé
                </div>
              ) : utilisateursFiltres.map((u, i) => {
                const role = ROLES[u.role];
                return (
                  <div key={u._id} style={{
                    background: 'var(--bg2)',
                    border: '1px solid var(--border)',
                    borderRadius: 10, padding: '14px 16px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    gap: 14, transition: 'all 0.2s',
                    animation: `fadeUp 0.4s ease ${i * 0.03}s forwards`, opacity: 0
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.background = 'var(--bg3)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg2)'; }}>

                    {/* Avatar + infos */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 38, height: 38, borderRadius: '50%',
                        background: role?.bg || 'var(--bg4)',
                        border: `1px solid ${role?.border || 'var(--border)'}`,
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: 15, flexShrink: 0,
                        color: role?.color
                      }}>
                        {u.role === 'ADMIN' ? '◈' : u.role === 'AGENT' ? '◉' : '◻'}
                      </div>

                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                            {u.nom}
                          </span>
                          <span style={{
                            padding: '2px 8px', borderRadius: 20,
                            background: role?.bg, color: role?.color,
                            border: `1px solid ${role?.border}`,
                            fontSize: 10, fontWeight: 600
                          }}>
                            {role?.label}
                          </span>
                          {!u.actif && (
                            <span style={{
                              padding: '2px 8px', borderRadius: 20,
                              background: 'rgba(239,68,68,0.1)', color: 'var(--red)',
                              border: '1px solid rgba(239,68,68,0.2)',
                              fontSize: 10, fontWeight: 600
                            }}>
                              Désactivé
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>{u.email}</div>
                        <div style={{ fontSize: 10, color: 'var(--text4)', marginTop: 1 }}>
                          Inscrit le {new Date(u.date_creation).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                    </div>

                    {/* Action */}
                    {u.role !== 'ADMIN' && (
                      <button onClick={() => toggleActif(u._id)}
                        style={{
                          padding: '7px 14px', borderRadius: 7, fontSize: 11,
                          fontWeight: 500, cursor: 'pointer',
                          transition: 'all 0.2s', whiteSpace: 'nowrap',
                          fontFamily: "'Inter', sans-serif",
                          background: u.actif ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)',
                          color: u.actif ? 'var(--red)' : 'var(--green)',
                          border: `1px solid ${u.actif ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`
                        }}
                        onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
                        onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
                        {u.actif ? '× Désactiver' : '✓ Activer'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

          ) : (

            /* ── Clients ── */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {clientsFiltres.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text4)', paddingTop: 40, fontSize: 13 }}>
                  Aucun client trouvé
                </div>
              ) : clientsFiltres.map((c, i) => (
                <div key={c._id} style={{
                  background: 'var(--bg2)',
                  border: '1px solid var(--border)',
                  borderRadius: 10, padding: '14px 16px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  gap: 14, transition: 'all 0.2s',
                  animation: `fadeUp 0.4s ease ${i * 0.03}s forwards`, opacity: 0
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.background = 'var(--bg3)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg2)'; }}>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>

                    {/* Avatar */}
                    <div style={{
                      width: 38, height: 38, borderRadius: '50%',
                      background: c.statut === 'FIDEL' ? 'rgba(245,158,11,0.1)' : 'var(--bg4)',
                      border: `1px solid ${c.statut === 'FIDEL' ? 'rgba(245,158,11,0.2)' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 16, flexShrink: 0,
                      color: c.statut === 'FIDEL' ? '#F59E0B' : 'var(--text3)'
                    }}>
                      {c.statut === 'FIDEL' ? '⭐' : '◻'}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>
                          {c.utilisateur_id?.nom}
                        </span>
                        {c.statut === 'FIDEL' && (
                          <span style={{
                            padding: '2px 8px', borderRadius: 20,
                            background: 'rgba(245,158,11,0.1)', color: '#F59E0B',
                            border: '1px solid rgba(245,158,11,0.2)',
                            fontSize: 10, fontWeight: 600
                          }}>
                            Fidèle ⭐
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>
                        {c.utilisateur_id?.email}
                      </div>
                      <div style={{ display: 'flex', gap: 12, marginTop: 4, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 11, color: 'var(--text4)' }}>
                          ◷ {c.nombre_locations} location(s)
                        </span>
                        {c.telephone && (
                          <span style={{ fontSize: 11, color: 'var(--text4)' }}>
                            ◉ {c.telephone}
                          </span>
                        )}
                        {c.numero_permis && (
                          <span style={{ fontSize: 11, color: 'var(--text4)' }}>
                            ◈ {c.numero_permis}
                          </span>
                        )}
                      </div>

                      {/* Barre fidélité */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                        <div style={{ width: 100, height: 3, background: 'var(--bg4)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{
                            height: '100%', borderRadius: 3,
                            background: c.statut === 'FIDEL' ? '#F59E0B' : 'var(--blue)',
                            width: `${Math.min((c.nombre_locations / 5) * 100, 100)}%`,
                            transition: 'width 0.8s ease'
                          }} />
                        </div>
                        <span style={{ fontSize: 10, color: 'var(--text4)' }}>
                          {c.nombre_locations}/5
                          {c.statut !== 'FIDEL' ? ' pour être fidèle' : ' ✓'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => voirDetailClient(c._id)}
                    disabled={loadingDetail}
                    style={{
                      padding: '7px 14px', borderRadius: 7, fontSize: 11,
                      fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap',
                      background: 'rgba(37,99,235,0.08)', color: 'var(--blue3)',
                      border: '1px solid rgba(37,99,235,0.2)',
                      transition: 'all 0.2s', fontFamily: "'Inter', sans-serif"
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,99,235,0.15)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(37,99,235,0.08)'}>
                    Voir détails →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Modal détail client ── */}
      {clientDetail && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 50, padding: 16
        }}>
          <div style={{
            background: 'var(--bg2)',
            border: '1px solid var(--border2)',
            borderRadius: 14, width: '100%', maxWidth: 560,
            maxHeight: '88vh', overflowY: 'auto',
            animation: 'scaleIn 0.25s ease'
          }}>
            <div style={{ padding: '22px 24px' }}>

              {/* Header modal */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%',
                    background: clientDetail.client.statut === 'FIDEL' ? 'rgba(245,158,11,0.12)' : 'var(--bg4)',
                    border: `1px solid ${clientDetail.client.statut === 'FIDEL' ? 'rgba(245,158,11,0.25)' : 'var(--border)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
                  }}>
                    {clientDetail.client.statut === 'FIDEL' ? '⭐' : '◻'}
                  </div>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)' }}>
                      {clientDetail.client.utilisateur_id?.nom}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text4)', marginTop: 2 }}>
                      {clientDetail.client.utilisateur_id?.email}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {clientDetail.client.statut === 'FIDEL' && (
                    <span style={{
                      padding: '4px 12px', borderRadius: 20,
                      background: 'rgba(245,158,11,0.1)', color: '#F59E0B',
                      border: '1px solid rgba(245,158,11,0.2)',
                      fontSize: 11, fontWeight: 600
                    }}>
                      Client Fidèle ⭐
                    </span>
                  )}
                  <button onClick={() => setClientDetail(null)}
                    style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: 'var(--bg3)', border: '1px solid var(--border)',
                      cursor: 'pointer', color: 'var(--text3)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13
                    }}>✕</button>
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 18 }}>
                {[
                  { val: clientDetail.stats.nombre_locations, label: 'Total locations', color: 'var(--blue3)' },
                  { val: clientDetail.reservations.filter(r => r.statut === 'CONFIRMEE').length, label: 'En cours', color: 'var(--green)' },
                  { val: clientDetail.historique.length, label: 'Terminées', color: 'var(--text2)' },
                ].map((s, i) => (
                  <div key={i} style={{
                    background: 'var(--bg3)', borderRadius: 10,
                    padding: '12px 14px', textAlign: 'center',
                    border: '1px solid var(--border)'
                  }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.val}</div>
                    <div style={{ fontSize: 10, color: 'var(--text4)', marginTop: 3 }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Infos */}
              <div style={{
                background: 'var(--bg3)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '14px 16px', marginBottom: 16
              }}>
                {[
                  clientDetail.client.telephone && ['Téléphone', clientDetail.client.telephone],
                  clientDetail.client.numero_permis && ['N° Permis', clientDetail.client.numero_permis],
                  ['Inscrit le', new Date(clientDetail.client.date_inscription).toLocaleDateString('fr-FR')],
                  ['Progression fidélité', `${clientDetail.stats.nombre_locations}/5 locations`],
                ].filter(Boolean).map(([label, val], i, arr) => (
                  <div key={i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '6px 0',
                    borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none'
                  }}>
                    <span style={{ fontSize: 12, color: 'var(--text4)' }}>{label}</span>
                    <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text2)' }}>{val}</span>
                  </div>
                ))}

                {/* Barre fidélité */}
                <div style={{ marginTop: 10 }}>
                  <div style={{ height: 4, background: 'var(--bg4)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 4,
                      background: clientDetail.client.statut === 'FIDEL' ? '#F59E0B' : 'var(--blue)',
                      width: `${Math.min((clientDetail.stats.nombre_locations / 5) * 100, 100)}%`,
                      transition: 'width 0.8s ease'
                    }} />
                  </div>
                </div>
              </div>

              {/* Réservation en cours */}
              {clientDetail.reservations.filter(r => r.statut === 'CONFIRMEE').length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
                    Réservation en cours
                  </div>
                  {clientDetail.reservations.filter(r => r.statut === 'CONFIRMEE').map(r => (
                    <div key={r._id} style={{
                      background: 'rgba(37,99,235,0.06)',
                      border: '1px solid rgba(37,99,235,0.15)',
                      borderRadius: 9, padding: '11px 14px'
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
                        {r.vehicule_id?.marque} {r.vehicule_id?.modele}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text4)' }}>
                        <span>
                          {new Date(r.date_debut).toLocaleDateString('fr-FR')}
                          {' → '}
                          {new Date(r.date_fin).toLocaleDateString('fr-FR')}
                        </span>
                        <span style={{ color: 'var(--blue3)', fontWeight: 600 }}>{r.prix_total} MAD</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Historique */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
                  Historique des locations ({clientDetail.historique.length})
                </div>
                {clientDetail.historique.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--text4)', textAlign: 'center', padding: '20px 0' }}>
                    Aucune location terminée
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                    {clientDetail.historique.map((h, i) => (
                      <div key={h._id} style={{
                        background: 'var(--bg3)', borderRadius: 9,
                        padding: '10px 14px', border: '1px solid var(--border)',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                      }}>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>
                            {h.vehicule_id?.marque} {h.vehicule_id?.modele}
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--text4)', marginTop: 2 }}>
                            {new Date(h.date_debut).toLocaleDateString('fr-FR')}
                            {' → '}
                            {new Date(h.date_retour_reelle).toLocaleDateString('fr-FR')}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--blue3)' }}>
                            {h.prix_total} MAD
                          </div>
                          {h.penalite > 0 && (
                            <div style={{ fontSize: 10, color: 'var(--red)', marginTop: 2 }}>
                              +{h.penalite} MAD pénalité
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
        </div>
      )}
    </div>
  );
}