import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm]           = useState({ email: '', mot_de_passe: '' });
  const [erreur, setErreur]       = useState('');
  const [chargement, setChargement] = useState(false);
  const [showPass, setShowPass]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);
    try {
      const res  = await authService.login(form);
      const role = res.data.data.role;
      login(res.data.token, res.data.data);
      if (role === 'ADMIN')  navigate('/admin/dashboard');
      if (role === 'AGENT')  navigate('/agent/dashboard');
      if (role === 'CLIENT') navigate('/client/dashboard');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally {
      setChargement(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      fontFamily: "'Inter', sans-serif"
    }}>

      {/* ── Panneau gauche — décoratif ── */}
      <div style={{
        width: '45%',
        background: 'var(--bg2)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '40px',
        position: 'relative',
        overflow: 'hidden'
      }}>

        {/* Cercles décoratifs */}
        <div style={{
          position: 'absolute', top: -100, right: -100,
          width: 400, height: 400, borderRadius: '50%',
          background: 'rgba(37,99,235,0.06)', pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute', bottom: -80, left: -80,
          width: 300, height: 300, borderRadius: '50%',
          background: 'rgba(37,99,235,0.04)', pointerEvents: 'none'
        }} />

       {/* Logo */}
   <div
  className="sidebar-logo"
  style={{
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '18px 16px',
    borderBottom: '1px solid var(--border)'
  }}
>
  <img
    src="src/assets/logo.png"
    alt="AutoLux Logo"
    style={{
      width: '70px',
      height: '70px',
      objectFit: 'cover',
      borderRadius: '14px',
      boxShadow: '0 4px 10px rgba(0,0,0,0.15)'
    }}
  />

  <div style={{ display: 'flex', flexDirection: 'column' }}>
    <div
      style={{
        fontSize: '20px',
        fontWeight: '700',
        color: 'var(--text1)'
      }}
    >
      AutoLux
    </div>

    
  </div>
</div>

        {/* Contenu central */}
        <div style={{ position: 'relative' }}>
          <div style={{
            fontSize: 11, fontWeight: 600, color: 'var(--blue2)',
            textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: 16
          }}>
            Plateforme professionnelle
          </div>
          <h2 style={{
            fontSize: 32, fontWeight: 700, color: 'var(--text)',
            lineHeight: 1.2, marginBottom: 16, letterSpacing: '-0.5px'
          }}>
            Gérez votre flotte<br />
            <span style={{ color: 'var(--blue3)' }}>en toute simplicité</span>
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text3)', lineHeight: 1.7, marginBottom: 32 }}>
            Réservations, retours, maintenance et reporting —
            tout ce qu'il faut pour piloter votre activité.
          </p>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 24 }}>
            {[
              { val: '100%', label: 'Sécurisé' },
              { val: '3',    label: 'Rôles utilisateur' },
              { val: '24/7', label: 'Disponible' },
            ].map((s, i) => (
              <div key={i}>
                <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--blue3)' }}>{s.val}</div>
                <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, position: 'relative' }}>
          {[
            { icon: '◈', text: 'Dashboard temps réel avec statistiques' },
            { icon: '◻', text: 'Gestion complète des véhicules et du parc' },
            { icon: '◷', text: 'Suivi des réservations et des retours' },
          ].map((f, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 14px',
              background: 'var(--bg3)',
              borderRadius: 8,
              border: '1px solid var(--border)',
              animation: `fadeUp 0.5s ease ${0.1 * i}s forwards`,
              opacity: 0
            }}>
              <span style={{ fontSize: 16, color: 'var(--blue3)' }}>{f.icon}</span>
              <span style={{ fontSize: 12, color: 'var(--text3)' }}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Panneau droit — formulaire ── */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 60px',
        animation: 'fadeUp 0.5s ease'
      }}>
        <div style={{ width: '100%', maxWidth: 400 }}>

          {/* Header formulaire */}
          <div style={{ marginBottom: 32 }}>
            <h1 style={{
              fontSize: 26, fontWeight: 700,
              color: 'var(--text)', marginBottom: 8, letterSpacing: '-0.3px'
            }}>
              Bon retour 👋
            </h1>
            <p style={{ fontSize: 14, color: 'var(--text4)' }}>
              Connectez-vous à votre espace AutoLux
            </p>
          </div>

          {/* Erreur */}
          {erreur && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '12px 14px',
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: 10, marginBottom: 20,
              animation: 'scaleIn 0.2s ease'
            }}>
              <span style={{ fontSize: 14 }}>⚠</span>
              <span style={{ fontSize: 13, color: '#EF4444' }}>{erreur}</span>
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Email */}
              <div>
                <label style={{
                  display: 'block', fontSize: 12, fontWeight: 500,
                  color: 'var(--text3)', marginBottom: 6
                }}>
                  Adresse email
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  required
                  placeholder="votre@email.com"
                  style={{
                    width: '100%', padding: '11px 14px',
                    background: 'var(--bg3)', color: 'var(--text)',
                    border: '1px solid var(--border)', borderRadius: 9,
                    fontSize: 14, outline: 'none', transition: 'all 0.2s',
                    fontFamily: "'Inter', sans-serif"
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

              {/* Mot de passe */}
              <div>
                <label style={{
                  display: 'block', fontSize: 12, fontWeight: 500,
                  color: 'var(--text3)', marginBottom: 6
                }}>
                  Mot de passe
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.mot_de_passe}
                    onChange={e => setForm({...form, mot_de_passe: e.target.value})}
                    required
                    placeholder="••••••••"
                    style={{
                      width: '100%', padding: '11px 44px 11px 14px',
                      background: 'var(--bg3)', color: 'var(--text)',
                      border: '1px solid var(--border)', borderRadius: 9,
                      fontSize: 14, outline: 'none', transition: 'all 0.2s',
                      fontFamily: "'Inter', sans-serif"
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
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{
                      position: 'absolute', right: 12, top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none', border: 'none',
                      cursor: 'pointer', fontSize: 16, color: 'var(--text4)',
                      padding: 4, transition: 'color 0.2s'
                    }}
                    onMouseEnter={e => e.target.style.color = 'var(--text2)'}
                    onMouseLeave={e => e.target.style.color = 'var(--text4)'}
                  >
                    {showPass ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              {/* Bouton */}
              <button
                type="submit"
                disabled={chargement}
                style={{
                  width: '100%', padding: '12px',
                  background: chargement ? '#1D4ED8' : 'var(--blue)',
                  color: 'white', border: 'none', borderRadius: 9,
                  fontSize: 14, fontWeight: 600, cursor: chargement ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s', marginTop: 4,
                  fontFamily: "'Inter', sans-serif",
                  opacity: chargement ? 0.8 : 1,
                  boxShadow: '0 4px 16px rgba(37,99,235,0.3)'
                }}
                onMouseEnter={e => { if (!chargement) e.target.style.background = '#1D4ED8'; }}
                onMouseLeave={e => { if (!chargement) e.target.style.background = 'var(--blue)'; }}
              >
                {chargement ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
                    Connexion en cours...
                  </span>
                ) : 'Se connecter →'}
              </button>
            </div>
          </form>

          {/* Séparateur */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            margin: '24px 0'
          }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontSize: 12, color: 'var(--text4)' }}>ou</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          {/* Lien register */}
          <p style={{ fontSize: 13, color: 'var(--text4)', textAlign: 'center' }}>
            Pas encore de compte ?{' '}
            <Link to="/register" style={{
              color: 'var(--blue3)', textDecoration: 'none', fontWeight: 500
            }}>
              Créer un compte client
            </Link>
          </p>

          {/* Lien home */}
          <p style={{ fontSize: 12, color: 'var(--text4)', textAlign: 'center', marginTop: 12 }}>
            <Link to="/" style={{ color: 'var(--text4)', textDecoration: 'none' }}>
              ← Retour à l'accueil
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}