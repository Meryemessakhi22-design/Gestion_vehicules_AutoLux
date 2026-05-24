import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehiculeService } from '../services/vehiculeService';
import { reservationService } from '../services/reservationService';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import ExportButtons from '../components/ExportButtons';

const ETATS = {
  DISPONIBLE:     { label: 'Disponible',     bg: 'rgba(16,185,129,0.1)',  color: '#34D399', border: 'rgba(16,185,129,0.2)' },
  LOUE:           { label: 'Loué',           bg: 'rgba(37,99,235,0.1)',   color: 'var(--blue3)', border: 'rgba(37,99,235,0.2)' },
  EN_MAINTENANCE: { label: 'Maintenance',    bg: 'rgba(239,68,68,0.1)',   color: 'var(--red)', border: 'rgba(239,68,68,0.2)' },
};

const formVide = {
  marque: '', modele: '', immatriculation: '', prix_par_jour: '',
  kilometrage: '', carburant: 'ESSENCE', transmission: 'MANUELLE',
  nombre_places: 5, climatisation: true, description: ''
};

// ── Input helper ─────────────────────────
const Field = ({ label, children }) => (
  <div>
    <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: 'var(--text4)', marginBottom: 5 }}>
      {label}
    </label>
    {children}
  </div>
);

const inputStyle = {
  width: '100%', padding: '9px 12px',
  background: 'var(--bg3)', color: 'var(--text)',
  border: '1px solid var(--border)', borderRadius: 8,
  fontSize: 13, outline: 'none', transition: 'all 0.2s',
  fontFamily: "'Inter', sans-serif"
};

export default function Vehicules() {
  const { utilisateur } = useAuth();
  const navigate = useNavigate();

  const [vehicules, setVehicules]         = useState([]);
  const [chargement, setChargement]       = useState(true);
  const [showModal, setShowModal]         = useState(false);
  const [showReserver, setShowReserver]   = useState(false);
  const [vehiculeEdit, setVehiculeEdit]   = useState(null);
  const [vehiculeChoisi, setVehiculeChoisi] = useState(null);
  const [form, setForm]                   = useState(formVide);
  const [formRes, setFormRes]             = useState({ date_debut: '', date_fin: '' });
  const [prixEstime, setPrixEstime]       = useState(null);
  const [erreur, setErreur]               = useState('');
  const [erreurRes, setErreurRes]         = useState('');
  const [succes, setSucces]               = useState('');
  const [recherche, setRecherche]         = useState('');
  const [filtres, setFiltres]             = useState({
    etat: '', carburant: '', transmission: '', prix_max: '', places: ''
  });

  const peutGerer = ['ADMIN', 'AGENT'].includes(utilisateur?.role);

 const chargerVehicules = async () => {
  try {
    setChargement(true);
    const res = await vehiculeService.getTous({});
    
    console.log('Prix des véhicules reçus:');
    res.data.data.forEach(v => 
      console.log(`${v.marque} ${v.modele}: ${v.prix_par_jour} MAD`)
    );
    
    setVehicules(res.data.data);
  } finally {
    setChargement(false);
  }
};

 
useEffect(() => {
  chargerVehicules();

  const handleFocus = () => chargerVehicules();
  window.addEventListener('focus', handleFocus);
  return () => window.removeEventListener('focus', handleFocus);
}, []);

  useEffect(() => {
    const estimer = async () => {
      if (formRes.date_debut && formRes.date_fin && vehiculeChoisi) {
        try {
          const res = await api.get('/reservations/estimer', {
            params: { vehicule_id: vehiculeChoisi._id, date_debut: formRes.date_debut, date_fin: formRes.date_fin }
          });
          setPrixEstime(res.data.calcul);
        } catch { setPrixEstime(null); }
      } else { setPrixEstime(null); }
    };
    estimer();
  }, [formRes, vehiculeChoisi]);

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
      setSucces('Réservation confirmée !');
      setTimeout(() => { setShowReserver(false); chargerVehicules(); navigate('/mes-reservations'); }, 1500);
    } catch (err) {
      setErreurRes(err.response?.data?.message || 'Erreur');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    try {
      if (vehiculeEdit) await vehiculeService.modifier(vehiculeEdit._id, form);
      else await vehiculeService.ajouter(form);
      setShowModal(false);
      chargerVehicules();
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur');
    }
  };

  const handleStatut = async (id, etat) => {
    try { await vehiculeService.changerStatut(id, etat); chargerVehicules(); }
    catch (err) { alert(err.response?.data?.message || 'Erreur'); }
  };

  const handleSupprimer = async (id) => {
    if (!confirm('Confirmer la suppression ?')) return;
    try { await vehiculeService.supprimer(id); chargerVehicules(); }
    catch (err) { alert(err.response?.data?.message || 'Erreur'); }
  };

  const focusStyle = (e) => { e.target.style.borderColor = 'var(--blue)'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; };
  const blurStyle  = (e) => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; };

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
            <h1 style={{ fontSize: 17, fontWeight: 600, color: 'var(--text)' }}>Gestion des véhicules</h1>
            <p style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>
              {vehiculesFiltres.length} véhicule(s) affiché(s)
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="text"
              placeholder="Rechercher un véhicule..."
              value={recherche}
              onChange={e => setRecherche(e.target.value)}
              style={{
                ...inputStyle, width: 220,
                padding: '8px 14px', fontSize: 12,
              }}
              onFocus={focusStyle} onBlur={blurStyle}
            />
            {peutGerer && (
              <>
                <ExportButtons type="vehicules" />
                <button
                  onClick={() => { setVehiculeEdit(null); setForm(formVide); setShowModal(true); }}
                  style={{
                    padding: '8px 16px', borderRadius: 8,
                    background: 'var(--blue)', color: 'white',
                    border: 'none', fontSize: 12, fontWeight: 600,
                    cursor: 'pointer', transition: 'all 0.2s',
                    fontFamily: "'Inter', sans-serif",
                    boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                    whiteSpace: 'nowrap'
                  }}
                  onMouseEnter={e => { e.target.style.background = '#1D4ED8'; e.target.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { e.target.style.background = 'var(--blue)'; e.target.style.transform = 'translateY(0)'; }}>
                  + Ajouter véhicule
                </button>
              </>
            )}
          </div>
        </div>

        {/* ── Barre de filtres horizontale ── */}
        <div style={{
          background: 'var(--bg)',
          borderBottom: '1px solid var(--border)',
          padding: '12px 20px',
          flexShrink: 0
        }}>
          <div style={{
            background: 'var(--bg2)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Ligne lumineuse décorative */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 1,
              background: 'linear-gradient(90deg, transparent, rgba(37,99,235,0.5), transparent)',
              pointerEvents: 'none'
            }} />

            {/* Label Filtres */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              paddingRight: 14, borderRight: '1px solid var(--border)', marginRight: 4,
              fontSize: 11, fontWeight: 600, color: 'var(--text4)',
              textTransform: 'uppercase', letterSpacing: '1px', whiteSpace: 'nowrap'
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: 'var(--blue)',
                boxShadow: '0 0 6px rgba(37,99,235,0.8)'
              }} />
              Filtres
            </div>

            {[
              { label: 'Statut',       field: 'etat',         options: [['', 'Tous'], ['DISPONIBLE', 'Disponible'], ['LOUE', 'Loué'], ['EN_MAINTENANCE', 'Maintenance']] },
              { label: 'Carburant',    field: 'carburant',    options: [['', 'Tous'], ['ESSENCE', 'Essence'], ['DIESEL', 'Diesel'], ['ELECTRIQUE', 'Électrique'], ['HYBRIDE', 'Hybride']] },
              { label: 'Transmission', field: 'transmission', options: [['', 'Toutes'], ['MANUELLE', 'Manuelle'], ['AUTOMATIQUE', 'Automatique']] },
            ].map((f, idx) => (
              <div key={f.field} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {idx > 0 && <div style={{ width: 1, height: 26, background: 'var(--border)', flexShrink: 0 }} />}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 10, color: 'var(--text4)', whiteSpace: 'nowrap' }}>{f.label}</span>
                  <select
                    value={filtres[f.field]}
                    onChange={e => setFiltres({ ...filtres, [f.field]: e.target.value })}
                    style={{ ...inputStyle, width: 'auto', padding: '6px 10px', fontSize: 12 }}
                    onFocus={focusStyle} onBlur={blurStyle}>
                    {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              </div>
            ))}

            <div style={{ width: 1, height: 26, background: 'var(--border)', flexShrink: 0 }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 10, color: 'var(--text4)', whiteSpace: 'nowrap' }}>Prix max (MAD/j)</span>
              <input
                type="number" value={filtres.prix_max} placeholder="500"
                onChange={e => setFiltres({ ...filtres, prix_max: e.target.value })}
                style={{ ...inputStyle, width: 80, padding: '6px 10px', fontSize: 12 }}
                onFocus={focusStyle} onBlur={blurStyle}
              />
            </div>

            <div style={{ width: 1, height: 26, background: 'var(--border)', flexShrink: 0 }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 10, color: 'var(--text4)', whiteSpace: 'nowrap' }}>Places min.</span>
              <input
                type="number" value={filtres.places} placeholder="5"
                onChange={e => setFiltres({ ...filtres, places: e.target.value })}
                style={{ ...inputStyle, width: 70, padding: '6px 10px', fontSize: 12 }}
                onFocus={focusStyle} onBlur={blurStyle}
              />
            </div>

            {/* Badge résultats */}
            <div style={{
              marginLeft: 'auto',
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '5px 12px',
              background: 'rgba(37,99,235,0.08)',
              border: '1px solid rgba(37,99,235,0.2)',
              borderRadius: 8,
              fontSize: 12, color: 'var(--blue3)', fontWeight: 600,
              whiteSpace: 'nowrap'
            }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--blue3)' }} />
              {vehiculesFiltres.length} résultat{vehiculesFiltres.length !== 1 ? 's' : ''}
            </div>

            {/* Reset */}
            <button
              onClick={() => setFiltres({ etat: '', carburant: '', transmission: '', prix_max: '', places: '' })}
              style={{
                background: 'none', border: '1px solid var(--border)',
                color: 'var(--text4)', borderRadius: 8,
                padding: '5px 12px', fontSize: 11, cursor: 'pointer',
                fontFamily: "'Inter', sans-serif", whiteSpace: 'nowrap',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.color = 'var(--blue3)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text4)'; }}
            >
              ✕ Réinitialiser
            </button>
          </div>
        </div>

        {/* ── Layout principal ── */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

          {/* Grille véhicules */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
            {chargement ? (
              <div style={{ textAlign: 'center', color: 'var(--text4)', paddingTop: 80 }}>
                <div style={{ fontSize: 32, marginBottom: 12, animation: 'pulse 2s infinite' }}>🚗</div>
                Chargement...
              </div>
            ) : vehiculesFiltres.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text4)', paddingTop: 80 }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>◻</div>
                Aucun véhicule trouvé
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: 14
              }}>
                {vehiculesFiltres.map((v, idx) => {
                  const etat = ETATS[v.etat];
                  return (
                    <div key={v._id} style={{
                      background: 'var(--bg2)',
                      border: '1px solid var(--border)',
                      borderRadius: 12, overflow: 'hidden',
                      transition: 'all 0.3s ease',
                      animation: `fadeUp 0.4s ease ${Math.min(idx * 0.05, 0.3)}s forwards`,
                      opacity: 0
                    }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(37,99,235,0.1)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>

                      {/* Image */}
                      <div style={{ position: 'relative', height: 160, background: 'var(--bg3)' }}>
                        {v.image_url ? (
                          <img src={`http://localhost:5000${v.image_url}`} alt={`${v.marque} ${v.modele}`}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 }}>🚗</div>
                        )}
                        <div style={{
                          position: 'absolute', top: 10, right: 10,
                          padding: '3px 9px', borderRadius: 20,
                          background: etat.bg, color: etat.color,
                          border: `1px solid ${etat.border}`,
                          fontSize: 10, fontWeight: 600
                        }}>
                          {etat.label}
                        </div>
                      </div>

                      {/* Contenu */}
                      <div style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
                            {v.marque} {v.modele}
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--blue3)', whiteSpace: 'nowrap' }}>
                            {v.prix_par_jour} MAD/j
                          </div>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text4)', marginBottom: 12 }}>
                          {v.immatriculation}
                        </div>

                        {/* Specs */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 8px', marginBottom: 12 }}>
                          {[
                            ['⛽', v.carburant],
                            ['⚙', v.transmission],
                            ['◉', `${v.nombre_places} places`],
                            ['◈', `${v.kilometrage?.toLocaleString() || 0} km`],
                            ...(v.climatisation ? [['❄', 'Climatisé']] : []),
                          ].map(([icon, val], i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text4)' }}>
                              <span style={{ color: 'var(--text3)' }}>{icon}</span>
                              {val}
                            </div>
                          ))}
                        </div>

                        {/* CLIENT — Réserver */}
                        {utilisateur?.role === 'CLIENT' && v.etat === 'DISPONIBLE' && (
                          <button
                            onClick={() => ouvrirReservation(v)}
                            style={{
                              width: '100%', padding: '9px',
                              background: 'var(--blue)', color: 'white',
                              border: 'none', borderRadius: 8,
                              fontSize: 12, fontWeight: 600, cursor: 'pointer',
                              transition: 'all 0.2s', marginBottom: 8,
                              fontFamily: "'Inter', sans-serif"
                            }}
                            onMouseEnter={e => { e.target.style.background = '#1D4ED8'; }}
                            onMouseLeave={e => { e.target.style.background = 'var(--blue)'; }}>
                            Réserver ce véhicule →
                          </button>
                        )}

                        {/* ADMIN/AGENT — Gestion */}
                        {peutGerer && (
                          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>

                            {/* Upload image */}
                            <label style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                              padding: '7px', background: 'var(--bg3)', borderRadius: 7,
                              cursor: 'pointer', fontSize: 11, color: 'var(--text3)',
                              border: '1px solid var(--border)', transition: 'all 0.2s'
                            }}
                              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.color = 'var(--blue4)'; }}
                              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text3)'; }}>
                              ◈ Changer l'image
                              <input type="file" accept="image/*" style={{ display: 'none' }}
                                onChange={async (e) => {
                                  const formData = new FormData();
                                  formData.append('image', e.target.files[0]);
                                  await api.post(`/vehicules/${v._id}/image`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                                  chargerVehicules();
                                }} />
                            </label>

                            {/* Statut */}
                            <select
                              value={v.etat}
                              onChange={e => handleStatut(v._id, e.target.value)}
                              style={{ ...inputStyle, padding: '7px 10px', fontSize: 11 }}
                              onFocus={focusStyle} onBlur={blurStyle}>
                              <option value="DISPONIBLE">Disponible</option>
                              <option value="LOUE">Loué</option>
                              <option value="EN_MAINTENANCE">En maintenance</option>
                            </select>

                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                onClick={() => {
                                  setVehiculeEdit(v);
                                  setForm({ marque: v.marque, modele: v.modele, immatriculation: v.immatriculation, prix_par_jour: v.prix_par_jour, kilometrage: v.kilometrage, carburant: v.carburant, transmission: v.transmission, nombre_places: v.nombre_places, climatisation: v.climatisation, description: v.description || '' });
                                  setShowModal(true);
                                }}
                                style={{
                                  flex: 1, padding: '7px', borderRadius: 7,
                                  background: 'rgba(37,99,235,0.1)', color: 'var(--blue3)',
                                  border: '1px solid rgba(37,99,235,0.2)',
                                  fontSize: 11, fontWeight: 500, cursor: 'pointer',
                                  transition: 'all 0.2s', fontFamily: "'Inter', sans-serif"
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,99,235,0.2)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(37,99,235,0.1)'}>
                                ✎ Modifier
                              </button>
                              {utilisateur?.role === 'ADMIN' && (
                                <button
                                  onClick={() => handleSupprimer(v._id)}
                                  style={{
                                    flex: 1, padding: '7px', borderRadius: 7,
                                    background: 'rgba(239,68,68,0.08)', color: 'var(--red)',
                                    border: '1px solid rgba(239,68,68,0.2)',
                                    fontSize: 11, fontWeight: 500, cursor: 'pointer',
                                    transition: 'all 0.2s', fontFamily: "'Inter', sans-serif"
                                  }}
                                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
                                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}>
                                  ✕ Supprimer
                                </button>
                              )}
                            </div>
                          </div>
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

      {/* ── Modal Réservation ── */}
      {showReserver && vehiculeChoisi && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }}>
          <div style={{
            background: 'var(--bg2)', border: '1px solid var(--border2)',
            borderRadius: 14, width: '100%', maxWidth: 420,
            overflow: 'hidden', animation: 'scaleIn 0.25s ease'
          }}>
            {/* Image */}
            <div style={{ height: 150, background: 'var(--bg3)', position: 'relative' }}>
              {vehiculeChoisi.image_url ? (
                <img src={`http://localhost:5000${vehiculeChoisi.image_url}`} alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>🚗</div>
              )}
              <button
                onClick={() => setShowReserver(false)}
                style={{
                  position: 'absolute', top: 10, right: 10,
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'rgba(0,0,0,0.5)', color: 'white',
                  border: 'none', cursor: 'pointer', fontSize: 14,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>✕</button>
            </div>

            <div style={{ padding: '18px 20px' }}>
              <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
                {vehiculeChoisi.marque} {vehiculeChoisi.modele}
              </div>
              <div style={{ fontSize: 13, color: 'var(--blue3)', fontWeight: 600, marginBottom: 16 }}>
                {vehiculeChoisi.prix_par_jour} MAD / jour
              </div>

              {succes && (
                <div style={{ padding: '10px 14px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8, marginBottom: 12, fontSize: 13, color: 'var(--green)' }}>
                  ✓ {succes}
                </div>
              )}
              {erreurRes && (
                <div style={{ padding: '10px 14px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, marginBottom: 12, fontSize: 13, color: 'var(--red)' }}>
                  ⚠ {erreurRes}
                </div>
              )}

              <form onSubmit={handleReserver}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <Field label="Date de début">
                    <input type="date" value={formRes.date_debut}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={e => setFormRes({ ...formRes, date_debut: e.target.value })} required
                      style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
                  </Field>
                  <Field label="Date de fin">
                    <input type="date" value={formRes.date_fin}
                      min={formRes.date_debut || new Date().toISOString().split('T')[0]}
                      onChange={e => setFormRes({ ...formRes, date_fin: e.target.value })} required
                      style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
                  </Field>

                  {prixEstime && (
                    <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text4)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 2 }}>
                        Détail du prix
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text3)' }}>
                        <span>Prix de base ({prixEstime.jours} jours)</span>
                        <span style={{ color: 'var(--text2)', fontWeight: 500 }}>{prixEstime.prix_base} MAD</span>
                      </div>
                      {prixEstime.majoration_saison > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#F59E0B' }}>
                          <span>Haute saison (+20%)</span>
                          <span>+{prixEstime.majoration_saison} MAD</span>
                        </div>
                      )}
                      {prixEstime.reduction_fidelite > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--green)' }}>
                          <span>Fidélité (-10%)</span>
                          <span>-{prixEstime.reduction_fidelite} MAD</span>
                        </div>
                      )}
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Total estimé</span>
                        <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--blue3)' }}>{prixEstime.prix_total} MAD</span>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <button type="button" onClick={() => setShowReserver(false)}
                      style={{
                        flex: 1, padding: '10px', borderRadius: 8,
                        background: 'transparent', color: 'var(--text3)',
                        border: '1px solid var(--border)', fontSize: 13,
                        cursor: 'pointer', fontFamily: "'Inter', sans-serif"
                      }}>
                      Annuler
                    </button>
                    <button type="submit"
                      style={{
                        flex: 1, padding: '10px', borderRadius: 8,
                        background: 'var(--blue)', color: 'white',
                        border: 'none', fontSize: 13, fontWeight: 600,
                        cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                        boxShadow: '0 4px 14px rgba(37,99,235,0.3)'
                      }}>
                      Confirmer →
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Ajout/Modification ── */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }}>
          <div style={{
            background: 'var(--bg2)', border: '1px solid var(--border2)',
            borderRadius: 14, width: '100%', maxWidth: 500,
            maxHeight: '90vh', overflowY: 'auto',
            padding: '24px', animation: 'scaleIn 0.25s ease'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>
                  {vehiculeEdit ? 'Modifier le véhicule' : 'Ajouter un véhicule'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>
                  {vehiculeEdit ? 'Mettez à jour les informations' : 'Remplissez tous les champs requis'}
                </div>
              </div>
              <button onClick={() => setShowModal(false)}
                style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg3)', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--text3)', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                ✕
              </button>
            </div>

            {erreur && (
              <div style={{ padding: '10px 14px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, marginBottom: 16, fontSize: 12, color: 'var(--red)' }}>
                ⚠ {erreur}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <Field label="Marque *">
                    <input type="text" value={form.marque} onChange={e => setForm({ ...form, marque: e.target.value })} required placeholder="Toyota" style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
                  </Field>
                  <Field label="Modèle *">
                    <input type="text" value={form.modele} onChange={e => setForm({ ...form, modele: e.target.value })} required placeholder="Corolla" style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
                  </Field>
                </div>

                <Field label="Immatriculation *">
                  <input type="text" value={form.immatriculation} onChange={e => setForm({ ...form, immatriculation: e.target.value })} required placeholder="12345-A-1" style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
                </Field>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <Field label="Prix/jour (MAD) *">
                    <input type="number" value={form.prix_par_jour} onChange={e => setForm({ ...form, prix_par_jour: e.target.value })} required min="0" placeholder="300" style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
                  </Field>
                  <Field label="Kilométrage">
                    <input type="number" value={form.kilometrage} onChange={e => setForm({ ...form, kilometrage: e.target.value })} min="0" placeholder="0" style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
                  </Field>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <Field label="Carburant">
                    <select value={form.carburant} onChange={e => setForm({ ...form, carburant: e.target.value })} style={inputStyle} onFocus={focusStyle} onBlur={blurStyle}>
                      {['ESSENCE', 'DIESEL', 'ELECTRIQUE', 'HYBRIDE'].map(v => <option key={v} value={v}>{v.charAt(0) + v.slice(1).toLowerCase()}</option>)}
                    </select>
                  </Field>
                  <Field label="Transmission">
                    <select value={form.transmission} onChange={e => setForm({ ...form, transmission: e.target.value })} style={inputStyle} onFocus={focusStyle} onBlur={blurStyle}>
                      <option value="MANUELLE">Manuelle</option>
                      <option value="AUTOMATIQUE">Automatique</option>
                    </select>
                  </Field>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, alignItems: 'end' }}>
                  <Field label="Nombre de places">
                    <input type="number" value={form.nombre_places} onChange={e => setForm({ ...form, nombre_places: e.target.value })} min="1" max="9" style={inputStyle} onFocus={focusStyle} onBlur={blurStyle} />
                  </Field>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 2 }}>
                    <input type="checkbox" id="clim" checked={form.climatisation}
                      onChange={e => setForm({ ...form, climatisation: e.target.checked })}
                      style={{ accentColor: 'var(--blue)', cursor: 'pointer', width: 15, height: 15 }} />
                    <label htmlFor="clim" style={{ fontSize: 12, color: 'var(--text3)', cursor: 'pointer' }}>Climatisation</label>
                  </div>
                </div>

                <Field label="Description">
                  <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Détails supplémentaires..."
                    style={{ ...inputStyle, resize: 'none', height: 70 }} onFocus={focusStyle} onBlur={blurStyle} />
                </Field>

                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <button type="button" onClick={() => setShowModal(false)}
                    style={{
                      flex: 1, padding: '10px', borderRadius: 8,
                      background: 'transparent', color: 'var(--text3)',
                      border: '1px solid var(--border)', fontSize: 13,
                      cursor: 'pointer', fontFamily: "'Inter', sans-serif"
                    }}>
                    Annuler
                  </button>
                  <button type="submit"
                    style={{
                      flex: 1, padding: '10px', borderRadius: 8,
                      background: 'var(--blue)', color: 'white',
                      border: 'none', fontSize: 13, fontWeight: 600,
                      cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                      boxShadow: '0 4px 14px rgba(37,99,235,0.3)'
                    }}>
                    {vehiculeEdit ? 'Enregistrer' : 'Ajouter le véhicule'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
