import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { vehiculeService } from '../services/vehiculeService';
import { reservationService } from '../services/reservationService';

export default function Reserver() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicule, setVehicule]   = useState(null);
  const [form, setForm]           = useState({ date_debut: '', date_fin: '' });
  const [prix, setPrix]           = useState(null);
  const [erreur, setErreur]       = useState('');
  const [succes, setSucces]       = useState('');
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    vehiculeService.getUn(id).then(res => setVehicule(res.data.data));
  }, [id]);

  useEffect(() => {
    if (form.date_debut && form.date_fin && vehicule) {
      const jours = Math.ceil(
        (new Date(form.date_fin) - new Date(form.date_debut)) / (1000 * 60 * 60 * 24)
      );
      if (jours > 0) setPrix(jours * vehicule.prix_par_jour);
      else setPrix(null);
    }
  }, [form, vehicule]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);
    try {
      await reservationService.creer({ vehicule_id: id, ...form });
      setSucces('Réservation confirmée avec succès !');
      setTimeout(() => navigate('/mes-reservations'), 2000);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors de la réservation');
    } finally {
      setChargement(false);
    }
  };

  const focusStyle = e => { e.target.style.borderColor = 'var(--blue)'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; };
  const blurStyle  = e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; };

  const jours = form.date_debut && form.date_fin
    ? Math.ceil((new Date(form.date_fin) - new Date(form.date_debut)) / (1000 * 60 * 60 * 24))
    : 0;

  if (!vehicule) return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Inter', sans-serif", color: 'var(--text4)', fontSize: 14
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12, animation: 'pulse 2s infinite' }}>🚗</div>
        Chargement...
      </div>
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '32px 16px', fontFamily: "'Inter', sans-serif"
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>

        {/* Retour */}
        <button onClick={() => navigate('/vehicules')}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            fontSize: 13, color: 'var(--text4)', background: 'none',
            border: 'none', cursor: 'pointer', marginBottom: 20,
            fontFamily: "'Inter', sans-serif', transition: 'color 0.2s"
          }}
          onMouseEnter={e => e.target.style.color = 'var(--text2)'}
          onMouseLeave={e => e.target.style.color = 'var(--text4)'}>
          ← Retour aux véhicules
        </button>

        {/* Card */}
        <div style={{
          background: 'var(--bg2)', border: '1px solid var(--border)',
          borderRadius: 14, overflow: 'hidden',
          animation: 'fadeUp 0.4s ease'
        }}>

          {/* Image */}
          <div style={{ height: 180, background: 'var(--bg3)', position: 'relative' }}>
            {vehicule.image_url ? (
              <img src={`http://localhost:5000${vehicule.image_url}`} alt=""
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52 }}>🚗</div>
            )}
            {/* Badge prix */}
            <div style={{
              position: 'absolute', bottom: 12, right: 12,
              padding: '5px 12px', borderRadius: 20,
              background: 'rgba(6,9,18,0.85)', backdropFilter: 'blur(8px)',
              border: '1px solid var(--border2)',
              fontSize: 13, fontWeight: 700, color: 'var(--blue3)'
            }}>
              {vehicule.prix_par_jour} MAD/j
            </div>
          </div>

          <div style={{ padding: '20px 22px' }}>

            {/* Titre */}
            <div style={{ fontSize: 19, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
              {vehicule.marque} {vehicule.modele}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text4)', marginBottom: 18 }}>
              {vehicule.immatriculation} · {vehicule.carburant} · {vehicule.transmission}
            </div>

            {/* Messages */}
            {succes && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 14px', borderRadius: 9, marginBottom: 14,
                background: 'rgba(16,185,129,0.08)',
                border: '1px solid rgba(16,185,129,0.2)',
                fontSize: 13, color: 'var(--green)',
                animation: 'scaleIn 0.2s ease'
              }}>
                ✓ {succes}
              </div>
            )}
            {erreur && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 14px', borderRadius: 9, marginBottom: 14,
                background: 'rgba(239,68,68,0.08)',
                border: '1px solid rgba(239,68,68,0.2)',
                fontSize: 13, color: 'var(--red)',
                animation: 'scaleIn 0.2s ease'
              }}>
                ⚠ {erreur}
              </div>
            )}

            {/* Formulaire */}
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: 'var(--text4)', marginBottom: 5 }}>
                    Date de début
                  </label>
                  <input
                    type="date"
                    value={form.date_debut}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={e => setForm({...form, date_debut: e.target.value})}
                    required
                    style={{
                      width: '100%', padding: '10px 14px',
                      background: 'var(--bg3)', color: 'var(--text)',
                      border: '1px solid var(--border)', borderRadius: 8,
                      fontSize: 13, outline: 'none', transition: 'all 0.2s',
                      fontFamily: "'Inter', sans-serif", boxSizing: 'border-box'
                    }}
                    onFocus={focusStyle} onBlur={blurStyle}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: 'var(--text4)', marginBottom: 5 }}>
                    Date de fin
                  </label>
                  <input
                    type="date"
                    value={form.date_fin}
                    min={form.date_debut || new Date().toISOString().split('T')[0]}
                    onChange={e => setForm({...form, date_fin: e.target.value})}
                    required
                    style={{
                      width: '100%', padding: '10px 14px',
                      background: 'var(--bg3)', color: 'var(--text)',
                      border: '1px solid var(--border)', borderRadius: 8,
                      fontSize: 13, outline: 'none', transition: 'all 0.2s',
                      fontFamily: "'Inter', sans-serif", boxSizing: 'border-box'
                    }}
                    onFocus={focusStyle} onBlur={blurStyle}
                  />
                </div>

                {/* Estimation prix */}
                {prix && jours > 0 && (
                  <div style={{
                    background: 'rgba(37,99,235,0.05)',
                    border: '1px solid rgba(37,99,235,0.15)',
                    borderRadius: 10, padding: '14px 16px',
                    animation: 'scaleIn 0.2s ease'
                  }}>
                    <div style={{ fontSize: 11, color: 'var(--text4)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 500 }}>
                      Estimation du prix
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                        <span style={{ color: 'var(--text4)' }}>Durée</span>
                        <span style={{ color: 'var(--text2)', fontWeight: 500 }}>{jours} jour(s)</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                        <span style={{ color: 'var(--text4)' }}>Prix/jour</span>
                        <span style={{ color: 'var(--text2)', fontWeight: 500 }}>{vehicule.prix_par_jour} MAD</span>
                      </div>
                      <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>Total estimé</span>
                        <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--blue3)' }}>{prix} MAD</span>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={chargement}
                  style={{
                    width: '100%', padding: '12px',
                    background: chargement ? '#1D4ED8' : 'var(--blue)',
                    color: 'white', border: 'none', borderRadius: 9,
                    fontSize: 13, fontWeight: 600,
                    cursor: chargement ? 'not-allowed' : 'pointer',
                    opacity: chargement ? 0.8 : 1,
                    transition: 'all 0.2s', fontFamily: "'Inter', sans-serif",
                    boxShadow: '0 4px 16px rgba(37,99,235,0.3)',
                    marginTop: 4
                  }}
                  onMouseEnter={e => { if (!chargement) e.target.style.background = '#1D4ED8'; }}
                  onMouseLeave={e => { if (!chargement) e.target.style.background = 'var(--blue)'; }}>
                  {chargement ? '⟳ Réservation en cours...' : 'Confirmer la réservation →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}