import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const ETATS = {
  DISPONIBLE:     { label: 'Disponible',   bg: 'rgba(16,185,129,0.1)',  color: '#34D399', border: 'rgba(16,185,129,0.2)' },
  LOUE:           { label: 'Loué',         bg: 'rgba(37,99,235,0.1)',   color: 'var(--blue3)', border: 'rgba(37,99,235,0.2)' },
  EN_MAINTENANCE: { label: 'Maintenance',  bg: 'rgba(239,68,68,0.1)',   color: 'var(--red)', border: 'rgba(239,68,68,0.2)' },
};

const inputStyle = {
  background: '#111B35', color: '#C5D5F5',
  border: '1px solid #1A2240', borderRadius: 8,
  padding: '6px 10px', fontSize: 12, outline: 'none',
  transition: 'all 0.2s', fontFamily: "'Inter', sans-serif"
};

export default function Home() {
  const [vehicules, setVehicules]           = useState([]);
  const [chargement, setChargement]         = useState(true);
  const [recherche, setRecherche]           = useState('');
  const [filtres, setFiltres]               = useState({
    etat: '', carburant: '', transmission: '', prix_max: '', places: ''
  });
  const [vehiculeDetail, setVehiculeDetail] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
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

  const focusStyle = e => { e.target.style.borderColor = '#2563EB'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; };
  const blurStyle  = e => { e.target.style.borderColor = '#1A2240'; e.target.style.boxShadow = 'none'; };

  return (
    <div style={{ minHeight: '100vh', background: '#060912', fontFamily: "'Inter', sans-serif" }}>

      {/* ── Navbar ── */}
      <nav style={{
        background: 'rgba(6,9,18,0.92)', borderBottom: '1px solid #1A2240',
        padding: '14px 28px', position: 'sticky', top: 0, zIndex: 40,
        backdropFilter: 'blur(12px)', animation: 'slideDown 0.4s ease'
      }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
           <img
          src="src/assets/logo.png"
          alt="AutoLux Logo"
          style={{
            width: '50px',
            height: '50px',
            objectFit: 'cover',
            borderRadius: '14px',
            boxShadow: '0 4px 10px rgba(0,0,0,0.15)'
          }}
        />
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#F1F5FF', letterSpacing: '-0.2px' }}>AutoLux</div>
              <div style={{ fontSize: 9, color: '#4B6090', marginTop: -1 }}>Location de véhicules</div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={() => navigate('/login')}
              style={{
                padding: '7px 16px', borderRadius: 8, fontSize: 12, fontWeight: 500,
                background: 'transparent', color: '#6B82A8',
                border: '1px solid #1A2240', cursor: 'pointer',
                transition: 'all 0.2s', fontFamily: "'Inter', sans-serif"
              }}
              onMouseEnter={e => { e.target.style.borderColor = '#2563EB'; e.target.style.color = '#93B4FF'; }}
              onMouseLeave={e => { e.target.style.borderColor = '#1A2240'; e.target.style.color = '#6B82A8'; }}>
              Se connecter
            </button>
            <button onClick={() => navigate('/register')}
              style={{
                padding: '7px 16px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                background: '#2563EB', color: 'white', border: 'none',
                cursor: 'pointer', transition: 'all 0.2s',
                fontFamily: "'Inter', sans-serif",
                boxShadow: '0 4px 14px rgba(37,99,235,0.3)'
              }}
              onMouseEnter={e => { e.target.style.background = '#1D4ED8'; e.target.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.target.style.background = '#2563EB'; e.target.style.transform = 'translateY(0)'; }}>
              S'inscrire gratuitement
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <div style={{
        background: 'linear-gradient(180deg, #0C1120 0%, #060912 100%)',
        borderBottom: '1px solid #1A2240',
        padding: '52px 28px 40px', textAlign: 'center',
        position: 'relative', overflow: 'hidden'
      }}>
        {/* Cercle décoratif */}
        <div style={{
          position: 'absolute', top: -100, left: '50%', transform: 'translateX(-50%)',
          width: 500, height: 500, borderRadius: '50%',
          background: 'rgba(37,99,235,0.04)', pointerEvents: 'none'
        }} />

        <div style={{ position: 'relative' }}>
          <div style={{
            display: 'inline-block', padding: '4px 14px', borderRadius: 20,
            background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.2)',
            fontSize: 11, fontWeight: 600, color: '#60A5FA',
            letterSpacing: '0.5px', marginBottom: 16,
            animation: 'fadeUp 0.5s ease'
          }}>
            ◈ Plateforme de location professionnelle
          </div>

          <h2 style={{
            fontSize: 38, fontWeight: 700, color: '#F1F5FF',
            lineHeight: 1.2, marginBottom: 14, letterSpacing: '-0.5px',
            animation: 'fadeUp 0.5s ease 0.05s forwards', opacity: 0
          }}>
            Trouvez le véhicule<br />
            <span style={{ color: '#60A5FA' }}>parfait pour vous</span>
          </h2>

          <p style={{
            fontSize: 14, color: '#4B6090', marginBottom: 28, lineHeight: 1.6,
            animation: 'fadeUp 0.5s ease 0.1s forwards', opacity: 0
          }}>
            Parcourez notre flotte · Inscrivez-vous · Réservez en quelques clics
          </p>

          {/* Barre recherche */}
          <div style={{
            maxWidth: 560, margin: '0 auto',
            position: 'relative',
            animation: 'fadeUp 0.5s ease 0.15s forwards', opacity: 0
          }}>
            <span style={{
              position: 'absolute', left: 16, top: '50%',
              transform: 'translateY(-50%)', color: '#4B6090', fontSize: 15
            }}>◈</span>
            <input
              type="text"
              placeholder="Rechercher par marque, modèle, carburant..."
              value={recherche}
              onChange={e => setRecherche(e.target.value)}
              style={{
                width: '100%', padding: '14px 20px 14px 46px',
                background: '#0C1120', color: '#F1F5FF',
                border: '1px solid #1A2240', borderRadius: 12,
                fontSize: 13, outline: 'none', transition: 'all 0.2s',
                fontFamily: "'Inter', sans-serif",
                boxSizing: 'border-box'
              }}
              onFocus={e => { e.target.style.borderColor = '#2563EB'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.12)'; }}
              onBlur={e => { e.target.style.borderColor = '#1A2240'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          {/* Stats rapides */}
          <div style={{
            display: 'flex', justifyContent: 'center', gap: 32,
            marginTop: 28,
            animation: 'fadeUp 0.5s ease 0.2s forwards', opacity: 0
          }}>
            {[
              { val: vehicules.length, label: 'Véhicules disponibles' },
              { val: vehicules.filter(v => v.etat === 'DISPONIBLE').length, label: 'Prêts à louer' },
              { val: '24h', label: 'Réponse rapide' },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#60A5FA' }}>{s.val}</div>
                <div style={{ fontSize: 10, color: '#4B6090', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Barre de filtres horizontale ── */}
      <div style={{
        background: '#060912',
        borderBottom: '1px solid #1A2240',
        padding: '14px 28px'
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{
            fontSize: 10, color: '#4B6090',
            textTransform: 'uppercase', letterSpacing: '0.8px',
            fontWeight: 500, marginBottom: 8
          }}>
            Affiner les résultats
          </div>

          <div style={{
            background: '#0C1120',
            border: '1px solid #1A2240',
            borderRadius: 16,
            padding: '12px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Ligne lumineuse décorative en haut */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 1,
              background: 'linear-gradient(90deg, transparent, rgba(37,99,235,0.5), transparent)',
              pointerEvents: 'none'
            }} />

            {/* Label Filtres */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              paddingRight: 14, borderRight: '1px solid #1A2240', marginRight: 4,
              fontSize: 11, fontWeight: 600, color: '#4B6090',
              textTransform: 'uppercase', letterSpacing: '1px', whiteSpace: 'nowrap'
            }}>
              <div style={{
                width: 6, height: 6, borderRadius: '50%',
                background: '#2563EB',
                boxShadow: '0 0 6px rgba(37,99,235,0.8)'
              }} />
              Filtres
            </div>

            {/* Selects */}
            {[
              { label: 'Disponibilité', field: 'etat',         options: [['', 'Tous'], ['DISPONIBLE', 'Disponible'], ['LOUE', 'Loué'], ['EN_MAINTENANCE', 'Maintenance']] },
              { label: 'Carburant',     field: 'carburant',    options: [['', 'Tous'], ['ESSENCE', 'Essence'], ['DIESEL', 'Diesel'], ['ELECTRIQUE', 'Électrique'], ['HYBRIDE', 'Hybride']] },
              { label: 'Transmission',  field: 'transmission', options: [['', 'Toutes'], ['MANUELLE', 'Manuelle'], ['AUTOMATIQUE', 'Automatique']] },
            ].map((f, idx) => (
              <div key={f.field} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {idx > 0 && (
                  <div style={{ width: 1, height: 28, background: '#1A2240', flexShrink: 0 }} />
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 10, color: '#4B6090', whiteSpace: 'nowrap' }}>{f.label}</span>
                  <select
                    value={filtres[f.field]}
                    onChange={e => setFiltres({ ...filtres, [f.field]: e.target.value })}
                    style={inputStyle}
                    onFocus={focusStyle}
                    onBlur={blurStyle}
                  >
                    {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              </div>
            ))}

            {/* Séparateur */}
            <div style={{ width: 1, height: 28, background: '#1A2240', flexShrink: 0 }} />

            {/* Prix max */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 10, color: '#4B6090', whiteSpace: 'nowrap' }}>Prix max (MAD/j)</span>
              <input
                type="number"
                value={filtres.prix_max}
                placeholder="500"
                onChange={e => setFiltres({ ...filtres, prix_max: e.target.value })}
                style={{ ...inputStyle, width: 80 }}
                onFocus={focusStyle}
                onBlur={blurStyle}
              />
            </div>

            {/* Séparateur */}
            <div style={{ width: 1, height: 28, background: '#1A2240', flexShrink: 0 }} />

            {/* Places min */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 10, color: '#4B6090', whiteSpace: 'nowrap' }}>Places min.</span>
              <input
                type="number"
                value={filtres.places}
                placeholder="5"
                onChange={e => setFiltres({ ...filtres, places: e.target.value })}
                style={{ ...inputStyle, width: 70 }}
                onFocus={focusStyle}
                onBlur={blurStyle}
              />
            </div>

            {/* Badge résultats */}
            <div style={{
              marginLeft: 'auto',
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 14px',
              background: 'rgba(37,99,235,0.08)',
              border: '1px solid rgba(37,99,235,0.2)',
              borderRadius: 8,
              fontSize: 12, color: '#60A5FA', fontWeight: 600,
              whiteSpace: 'nowrap'
            }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#60A5FA' }} />
              {vehiculesFiltres.length} résultat{vehiculesFiltres.length !== 1 ? 's' : ''}
            </div>

            {/* Bouton reset */}
            <button
              onClick={resetFiltres}
              style={{
                background: 'none', border: '1px solid #1A2240',
                color: '#4B6090', borderRadius: 8,
                padding: '6px 12px', fontSize: 11, cursor: 'pointer',
                fontFamily: "'Inter', sans-serif", whiteSpace: 'nowrap',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#2563EB'; e.currentTarget.style.color = '#60A5FA'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1A2240'; e.currentTarget.style.color = '#4B6090'; }}
            >
              ✕ Réinitialiser
            </button>
          </div>
        </div>
      </div>

      {/* ── Grille véhicules ── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '24px 28px 48px' }}>
        {chargement ? (
          <div style={{ textAlign: 'center', color: '#4B6090', paddingTop: 60 }}>
            <div style={{ fontSize: 32, marginBottom: 12, animation: 'pulse 2s infinite' }}>🚗</div>
            Chargement...
          </div>
        ) : vehiculesFiltres.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#4B6090', paddingTop: 60 }}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>◻</div>
            Aucun véhicule trouvé
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: 14
          }}>
            {vehiculesFiltres.map((v, i) => {
              const etat = ETATS[v.etat];
              return (
                <div
                  key={v._id}
                  onClick={() => setVehiculeDetail(v)}
                  style={{
                    background: '#0C1120', border: '1px solid #1A2240',
                    borderRadius: 12, overflow: 'hidden', cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    animation: `fadeUp 0.4s ease ${Math.min(i * 0.04, 0.3)}s forwards`,
                    opacity: 0
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = '#2563EB';
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(37,99,235,0.12)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = '#1A2240';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* Image */}
                  <div style={{ position: 'relative', height: 155, background: '#111B35' }}>
                    {v.image_url ? (
                      <img
                        src={`http://localhost:5000${v.image_url}`}
                        alt={`${v.marque} ${v.modele}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{
                        width: '100%', height: '100%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 44
                      }}>🚗</div>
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

                  {/* Infos */}
                  <div style={{ padding: '13px 15px' }}>
                    <div style={{
                      display: 'flex', justifyContent: 'space-between',
                      alignItems: 'flex-start', marginBottom: 3
                    }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#F1F5FF' }}>
                        {v.marque} {v.modele}
                      </div>
                      <div style={{
                        fontSize: 13, fontWeight: 700, color: '#60A5FA',
                        whiteSpace: 'nowrap', marginLeft: 8
                      }}>
                        {v.prix_par_jour} MAD/j
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: '#4B6090', marginBottom: 10 }}>
                      {v.immatriculation}
                    </div>

                    <div style={{
                      display: 'grid', gridTemplateColumns: '1fr 1fr',
                      gap: '3px 6px', marginBottom: 12
                    }}>
                      {[
                        ['⛽', v.carburant],
                        ['⚙', v.transmission],
                        ['◉', `${v.nombre_places} places`],
                        ['◈', `${v.kilometrage?.toLocaleString() || 0} km`],
                      ].map(([icon, val], j) => (
                        <div key={j} style={{
                          fontSize: 11, color: '#6B82A8',
                          display: 'flex', alignItems: 'center', gap: 4
                        }}>
                          <span style={{ color: '#4B6090' }}>{icon}</span>{val}
                        </div>
                      ))}
                    </div>

                    {v.etat === 'DISPONIBLE' ? (
                      <button
                        onClick={e => { e.stopPropagation(); navigate('/register'); }}
                        style={{
                          width: '100%', padding: '9px',
                          background: '#2563EB', color: 'white',
                          border: 'none', borderRadius: 8,
                          fontSize: 12, fontWeight: 600, cursor: 'pointer',
                          transition: 'all 0.2s', fontFamily: "'Inter', sans-serif"
                        }}
                        onMouseEnter={e => e.target.style.background = '#1D4ED8'}
                        onMouseLeave={e => e.target.style.background = '#2563EB'}
                      >
                        Réserver — S'inscrire →
                      </button>
                    ) : (
                      <div style={{
                        width: '100%', padding: '9px',
                        background: '#111B35', color: '#4B6090',
                        border: '1px solid #1A2240', borderRadius: 8,
                        fontSize: 12, textAlign: 'center', boxSizing: 'border-box'
                      }}>
                        Non disponible
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Modal détail ── */}
      {vehiculeDetail && (
        <div
          onClick={() => setVehiculeDetail(null)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.78)',
            backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 50, padding: 16
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: '#0C1120', border: '1px solid #1E3060',
              borderRadius: 14, width: '100%', maxWidth: 480,
              overflow: 'hidden', animation: 'scaleIn 0.25s ease'
            }}
          >
            {/* Image */}
            <div style={{ height: 200, background: '#111B35', position: 'relative' }}>
              {vehiculeDetail.image_url ? (
                <img
                  src={`http://localhost:5000${vehiculeDetail.image_url}`}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{
                  width: '100%', height: '100%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 56
                }}>🚗</div>
              )}
              <button
                onClick={() => setVehiculeDetail(null)}
                style={{
                  position: 'absolute', top: 10, right: 10,
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'rgba(0,0,0,0.5)', color: 'white',
                  border: 'none', cursor: 'pointer', fontSize: 13,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >✕</button>
              <div style={{
                position: 'absolute', bottom: 10, left: 12,
                padding: '4px 10px', borderRadius: 20,
                background: ETATS[vehiculeDetail.etat].bg,
                color: ETATS[vehiculeDetail.etat].color,
                border: `1px solid ${ETATS[vehiculeDetail.etat].border}`,
                fontSize: 11, fontWeight: 600
              }}>
                {ETATS[vehiculeDetail.etat].label}
              </div>
            </div>

            <div style={{ padding: '18px 20px' }}>
              {/* En-tête */}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'flex-start', marginBottom: 16
              }}>
                <div>
                  <div style={{
                    fontSize: 19, fontWeight: 700, color: '#F1F5FF', letterSpacing: '-0.2px'
                  }}>
                    {vehiculeDetail.marque} {vehiculeDetail.modele}
                  </div>
                  <div style={{ fontSize: 12, color: '#4B6090', marginTop: 2 }}>
                    {vehiculeDetail.immatriculation}
                  </div>
                </div>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#60A5FA' }}>
                  {vehiculeDetail.prix_par_jour}{' '}
                  <span style={{ fontSize: 12, color: '#4B6090' }}>MAD/j</span>
                </div>
              </div>

              {/* Specs grid */}
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr',
                gap: 8, marginBottom: 16
              }}>
                {[
                  { label: 'Carburant',     val: vehiculeDetail.carburant,                              icon: '⛽' },
                  { label: 'Transmission',  val: vehiculeDetail.transmission,                           icon: '⚙' },
                  { label: 'Places',        val: `${vehiculeDetail.nombre_places} places`,               icon: '◉' },
                  { label: 'Kilométrage',   val: `${vehiculeDetail.kilometrage?.toLocaleString()} km`,   icon: '◈' },
                  { label: 'Climatisation', val: vehiculeDetail.climatisation ? 'Oui' : 'Non',          icon: '❄' },
                  { label: 'Prix/jour',     val: `${vehiculeDetail.prix_par_jour} MAD`,                 icon: '◷' },
                ].map((s, i) => (
                  <div key={i} style={{
                    background: '#111B35', borderRadius: 9,
                    padding: '10px 12px', border: '1px solid #1A2240'
                  }}>
                    <div style={{
                      fontSize: 10, color: '#4B6090', marginBottom: 4,
                      textTransform: 'uppercase', letterSpacing: '0.4px'
                    }}>
                      {s.label}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#C5D5F5' }}>
                      {s.icon} {s.val}
                    </div>
                  </div>
                ))}
              </div>

              {vehiculeDetail.description && (
                <div style={{
                  fontSize: 12, color: '#6B82A8', lineHeight: 1.6,
                  marginBottom: 16, padding: '10px 12px',
                  background: '#0A0F1E', borderRadius: 8, border: '1px solid #1A2240'
                }}>
                  {vehiculeDetail.description}
                </div>
              )}

              {/* Boutons */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => setVehiculeDetail(null)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 8,
                    background: 'transparent', color: '#6B82A8',
                    border: '1px solid #1A2240', fontSize: 13,
                    cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => { e.target.style.background = '#111B35'; e.target.style.color = '#C5D5F5'; }}
                  onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = '#6B82A8'; }}
                >
                  Fermer
                </button>
                {vehiculeDetail.etat === 'DISPONIBLE' && (
                  <button
                    onClick={() => navigate('/register')}
                    style={{
                      flex: 1, padding: '10px', borderRadius: 8,
                      background: '#2563EB', color: 'white',
                      border: 'none', fontSize: 13, fontWeight: 600,
                      cursor: 'pointer', fontFamily: "'Inter', sans-serif",
                      boxShadow: '0 4px 14px rgba(37,99,235,0.3)',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => e.target.style.background = '#1D4ED8'}
                    onMouseLeave={e => e.target.style.background = '#2563EB'}
                  >
                    Réserver maintenant →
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