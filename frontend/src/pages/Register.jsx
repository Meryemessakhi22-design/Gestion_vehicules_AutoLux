import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const steps = ['Informations', 'Sécurité', 'Détails'];


const InputField = ({ label, type = 'text', field, placeholder, icon, value, onChange, showPass }) => (
  <div>
    <label style={{
      display: 'block', fontSize: 12, fontWeight: 500,
      color: 'var(--text3)', marginBottom: 6
    }}>{label}</label>
    <div style={{ position: 'relative' }}>
      {icon && (
        <span style={{
          position: 'absolute', left: 12, top: '50%',
          transform: 'translateY(-50%)', fontSize: 14, color: 'var(--text4)',
          pointerEvents: 'none'
        }}>{icon}</span>
      )}
      <input
        type={field === 'mot_de_passe' || field === 'confirm'
          ? (showPass ? 'text' : 'password')
          : type}
        value={value}
        onChange={e => onChange(field, e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        style={{
          width: '100%',
          padding: icon ? '11px 14px 11px 38px' : '11px 14px',
          background: 'var(--bg3)', color: 'var(--text)',
          border: '1px solid var(--border)', borderRadius: 9,
          fontSize: 14, outline: 'none', transition: 'all 0.2s',
          fontFamily: "'Inter', sans-serif",
          boxSizing: 'border-box'
        }}
        onFocus={e => {
          e.target.style.borderColor = 'var(--blue)';
          e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.12)';
        }}
        onBlur={e => {
          e.target.style.borderColor = 'var(--border)';
          e.target.style.boxShadow = 'none';
        }}
      />
    </div>
  </div>
);

export default function Register() {
  const [step, setStep]             = useState(0);
  const [form, setForm]             = useState({
    nom: '', email: '', mot_de_passe: '',
    confirm: '', telephone: '', numero_permis: ''
  });
  const [erreur, setErreur]         = useState('');
  const [chargement, setChargement] = useState(false);
  const [showPass, setShowPass]     = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  // Fonction de mise à jour du form passée en prop
  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const validerStep = () => {
    if (step === 0) {
      if (!form.nom.trim())   return 'Le nom est requis';
      if (!form.email.trim()) return "L'email est requis";
      if (!/\S+@\S+\.\S+/.test(form.email)) return 'Email invalide';
    }
    if (step === 1) {
      if (form.mot_de_passe.length < 6) return 'Minimum 6 caractères';
      if (form.mot_de_passe !== form.confirm) return 'Les mots de passe ne correspondent pas';
    }
    return null;
  };

  const nextStep = () => {
    const err = validerStep();
    if (err) { setErreur(err); return; }
    setErreur('');
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    setErreur('');
    setChargement(true);
    try {
      const res = await authService.register({
        nom:           form.nom,
        email:         form.email,
        mot_de_passe:  form.mot_de_passe,
        telephone:     form.telephone,
        numero_permis: form.numero_permis,
        role:          'CLIENT'
      });
      login(res.data.token, res.data.data);
      navigate('/client/dashboard');
    } catch (err) {
      setErreur(err.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setChargement(false);
    }
  };

  const forcePassword = form.mot_de_passe.length < 6 ? '#EF4444'
    : form.mot_de_passe.length < 10 ? '#F59E0B'
    : 'var(--green)';

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', fontFamily: "'Inter', sans-serif"
    }}>
      <div style={{ width: '100%', maxWidth: 460 }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 32 }}>
          <div style={{
            width: 36, height: 36, background: 'var(--blue)',
            borderRadius: 10, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 18
          }}></div>
          <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>AutoLux</span>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--bg2)', border: '1px solid var(--border)',
          borderRadius: 16, padding: '32px',
          animation: 'fadeUp 0.4s ease'
        }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', marginBottom: 6, letterSpacing: '-0.3px' }}>
            Créer un compte
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text4)', marginBottom: 24 }}>
            Inscrivez-vous pour réserver vos véhicules
          </p>

          {/* Steps */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
            {steps.map((s, i) => (
              <div key={i} style={{ flex: 1 }}>
                <div style={{
                  height: 3, borderRadius: 3, marginBottom: 6,
                  background: i <= step ? 'var(--blue)' : 'var(--bg4)',
                  transition: 'all 0.4s ease'
                }} />
                <div style={{
                  fontSize: 10, fontWeight: 600,
                  color: i <= step ? 'var(--blue3)' : 'var(--text4)',
                  textTransform: 'uppercase', letterSpacing: '0.5px',
                  transition: 'all 0.3s'
                }}>
                  {i + 1}. {s}
                </div>
              </div>
            ))}
          </div>

          {/* Erreur */}
          {erreur && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '11px 14px',
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 9, marginBottom: 18,
              animation: 'scaleIn 0.2s ease'
            }}>
              <span style={{ fontSize: 13 }}>⚠</span>
              <span style={{ fontSize: 12, color: '#EF4444' }}>{erreur}</span>
            </div>
          )}

          {/* ── Step 0 ── */}
          {step === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <InputField
                label="Nom complet *"
                field="nom"
                placeholder="Votre nom complet"
                icon="◉"
                value={form.nom}
                onChange={handleChange}
                showPass={showPass}
              />
              <InputField
                label="Adresse email *"
                type="email"
                field="email"
                placeholder="votre@email.com"
                icon="@"
                value={form.email}
                onChange={handleChange}
                showPass={showPass}
              />
            </div>
          )}

          {/* ── Step 1 ── */}
          {step === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <InputField
                label="Mot de passe *"
                field="mot_de_passe"
                placeholder="Minimum 6 caractères"
                icon="◈"
                value={form.mot_de_passe}
                onChange={handleChange}
                showPass={showPass}
              />
              <InputField
                label="Confirmer le mot de passe *"
                field="confirm"
                placeholder="Répétez le mot de passe"
                icon="◈"
                value={form.confirm}
                onChange={handleChange}
                showPass={showPass}
              />

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  type="checkbox" id="showPass" checked={showPass}
                  onChange={e => setShowPass(e.target.checked)}
                  style={{ accentColor: 'var(--blue)', cursor: 'pointer' }}
                />
                <label htmlFor="showPass" style={{ fontSize: 12, color: 'var(--text4)', cursor: 'pointer' }}>
                  Afficher les mots de passe
                </label>
              </div>

              {/* Indicateur de force */}
              <div>
                <div style={{ fontSize: 11, color: 'var(--text4)', marginBottom: 4 }}>
                  Force du mot de passe
                </div>
                <div style={{ height: 4, background: 'var(--bg4)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 4, transition: 'all 0.4s ease',
                    width: `${Math.min((form.mot_de_passe.length / 12) * 100, 100)}%`,
                    background: forcePassword
                  }} />
                </div>
                <div style={{ fontSize: 10, color: forcePassword, marginTop: 4 }}>
                  {form.mot_de_passe.length === 0 ? '' :
                    form.mot_de_passe.length < 6 ? 'Trop court' :
                    form.mot_de_passe.length < 10 ? 'Moyen' : 'Fort ✓'}
                </div>
              </div>
            </div>
          )}

          {/* ── Step 2 ── */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <InputField
                label="Téléphone"
                type="tel"
                field="telephone"
                placeholder="+212 6XX XXX XXX"
                icon="◷"
                value={form.telephone}
                onChange={handleChange}
                showPass={showPass}
              />
              <InputField
                label="Numéro de permis de conduire"
                field="numero_permis"
                placeholder="Numéro de permis"
                icon="◻"
                value={form.numero_permis}
                onChange={handleChange}
                showPass={showPass}
              />
              <div style={{
                padding: '12px 14px',
                background: 'rgba(37,99,235,0.06)',
                border: '1px solid rgba(37,99,235,0.15)',
                borderRadius: 9, fontSize: 12, color: 'var(--blue4)', lineHeight: 1.5
              }}>
                ℹ Ces informations sont obligatoire
              </div>
            </div>
          )}

          {/* Boutons */}
          <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
            {step > 0 && (
              <button
                type="button"
                onClick={() => { setStep(s => s - 1); setErreur(''); }}
                style={{
                  flex: 1, padding: '11px',
                  background: 'transparent', color: 'var(--text3)',
                  border: '1px solid var(--border)', borderRadius: 9,
                  fontSize: 13, fontWeight: 500, cursor: 'pointer',
                  transition: 'all 0.2s', fontFamily: "'Inter', sans-serif"
                }}
                onMouseEnter={e => { e.target.style.background = 'var(--bg3)'; e.target.style.color = 'var(--text2)'; }}
                onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--text3)'; }}>
                ← Retour
              </button>
            )}

            {step < 2 ? (
              <button
                type="button"
                onClick={nextStep}
                style={{
                  flex: 1, padding: '11px',
                  background: 'var(--blue)', color: 'white',
                  border: 'none', borderRadius: 9,
                  fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  transition: 'all 0.2s', fontFamily: "'Inter', sans-serif",
                  boxShadow: '0 4px 14px rgba(37,99,235,0.3)'
                }}
                onMouseEnter={e => e.target.style.background = '#1D4ED8'}
                onMouseLeave={e => e.target.style.background = 'var(--blue)'}>
                Continuer →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={chargement}
                style={{
                  flex: 1, padding: '11px',
                  background: 'var(--blue)', color: 'white',
                  border: 'none', borderRadius: 9,
                  fontSize: 13, fontWeight: 600,
                  cursor: chargement ? 'not-allowed' : 'pointer',
                  opacity: chargement ? 0.8 : 1,
                  transition: 'all 0.2s', fontFamily: "'Inter', sans-serif",
                  boxShadow: '0 4px 14px rgba(37,99,235,0.3)'
                }}>
                {chargement ? '⟳ Inscription...' : '✓ Créer mon compte'}
              </button>
            )}
          </div>
        </div>

        {/* Lien login */}
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--text4)' }}>
          Déjà un compte ?{' '}
          <Link to="/login" style={{ color: 'var(--blue3)', textDecoration: 'none', fontWeight: 500 }}>
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}