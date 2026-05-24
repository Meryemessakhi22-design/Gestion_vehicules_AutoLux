import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menus = {
  ADMIN: [
    { section: 'Principal' },
    { path: '/admin/dashboard',    icon: '◈', label: 'Dashboard' },
    { path: '/vehicules',          icon: '◻', label: 'Véhicules' },
    { path: '/reservations-agent', icon: '◷', label: 'Réservations', badge: true },
    { section: 'Gestion' },
    { path: '/retours',            icon: '↩', label: 'Retours' },
    { path: '/admin/users',        icon: '◉', label: 'Clients' },
  ],
  AGENT: [
    { section: 'Principal' },
    { path: '/agent/dashboard',    icon: '◈', label: 'Dashboard' },
    { path: '/vehicules',          icon: '◻', label: 'Véhicules' },
    { path: '/reservations-agent', icon: '◷', label: 'Réservations', badge: true },
    { section: 'Gestion' },
    { path: '/retours',            icon: '↩', label: 'Retours' },
  ],
  CLIENT: [
    { section: 'Mon espace' },
    { path: '/client/dashboard',  icon: '◈', label: 'Accueil' },
    { path: '/vehicules',         icon: '◻', label: 'Véhicules' },
    { path: '/mes-reservations',  icon: '◷', label: 'Mes réservations' },
  ],
};

// ── Logo Component ────────────────────────
function Logo({ size = 'sidebar' }) {
  const large = size === 'large';
  return (
    <svg
      viewBox="0 0 200 56"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: large ? 260 : '100%', height: large ? 72 : 54, overflow: 'visible' }}>
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1D4ED8"/>
          <stop offset="100%" stopColor="#3B82F6"/>
        </linearGradient>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF"/>
          <stop offset="100%" stopColor="#BAD1FF"/>
        </linearGradient>
        <linearGradient id="grad3" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3B82F6"/>
          <stop offset="100%" stopColor="#93B4FF"/>
        </linearGradient>
        <filter id="glowF">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="glowS">
          <feGaussianBlur stdDeviation="1" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* ── Carré bleu gauche ── */}
      <rect x="0" y="4" width="46" height="46" rx="12" fill="url(#grad1)" filter="url(#glowF)" opacity="0.95"/>

      {/* Shine subtil */}
      <rect x="0" y="4" width="46" height="22" rx="12" fill="white" opacity="0.06"/>

      {/* Lettre A stylisée */}
      <text
        x="23" y="36"
        fontFamily="'Helvetica Neue',Arial,sans-serif"
        fontSize="26" fontWeight="900"
        fill="white"
        textAnchor="middle"
        letterSpacing="-1"
        opacity="0.97">
        A
      </text>

      {/* Trait sous le A */}
      <rect x="10" y="40" width="26" height="2" rx="1" fill="white" opacity="0.25"/>

      {/* ── Texte principal AUTO ── */}
      <text
        x="56" y="29"
        fontFamily="'Helvetica Neue',Arial,sans-serif"
        fontSize="21" fontWeight="900"
        fill="url(#grad2)"
        letterSpacing="-0.5">
        AUTO
      </text>

      {/* ── Texte LUX ── */}
      <text
        x="57" y="46"
        fontFamily="'Helvetica Neue',Arial,sans-serif"
        fontSize="13" fontWeight="200"
        fill="url(#grad3)"
        letterSpacing="7.5">
        LUX
      </text>

      {/* Ligne décorative entre les deux textes */}
      <rect x="56" y="32" width="88" height="0.8" rx="0.4" fill="url(#grad3)" opacity="0.3"/>

      {/* ── Séparateur vertical ── */}
      <line x1="154" y1="12" x2="154" y2="48" stroke="#1E3060" strokeWidth="0.8"/>

      {/* ── Tagline droite ── */}
      <text
        x="162" y="27"
        fontFamily="'Helvetica Neue',Arial,sans-serif"
        fontSize="6.5" fontWeight="600"
        fill="#4B6090"
        letterSpacing="2">
        LOCATION
      </text>
      <text
        x="162" y="38"
        fontFamily="'Helvetica Neue',Arial,sans-serif"
        fontSize="6.5" fontWeight="400"
        fill="#3A4F72"
        letterSpacing="1">
        DE VÉHICULES
      </text>
      <text
        x="162" y="48"
        fontFamily="'Helvetica Neue',Arial,sans-serif"
        fontSize="6.5" fontWeight="400"
        fill="#2D3F60"
        letterSpacing="2">
        PREMIUM
      </text>

      {/* Points décoratifs */}
      <circle cx="196" cy="26" r="2.2" fill="url(#grad1)" opacity="0.7" filter="url(#glowS)"/>
      <circle cx="196" cy="34" r="1.4" fill="#3B82F6" opacity="0.4"/>
      <circle cx="196" cy="41" r="0.9" fill="#60A5FA" opacity="0.3"/>
    </svg>
  );
}

export default function Sidebar({ reservationsEnCours = 0 }) {
  const { utilisateur, deconnecter } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const nav = menus[utilisateur?.role] || menus.CLIENT;

  return (
    <div className="sidebar">

      {/* ── Logo ── */}
      <div style={{
        padding: '16px 16px 14px',
        borderBottom: '1px solid var(--border)',
      }}>
        <Logo size="sidebar" />
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, padding: '12px 0', overflowY: 'auto' }}>
        {nav.map((item, i) => {
          if (item.section) return (
            <div key={i} className="nav-section">{item.section}</div>
          );
          const active = location.pathname === item.path;
          return (
            <div key={i}
              className={`nav-item ${active ? 'active' : ''}`}
              onClick={() => navigate(item.path)}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {item.badge && reservationsEnCours > 0 && (
                <span className="nav-badge">{reservationsEnCours}</span>
              )}
            </div>
          );
        })}
      </nav>

      {/* ── User card ── */}
      <div style={{ padding: '12px', borderTop: '1px solid var(--border)' }}>
        <div
          onClick={() => { deconnecter(); navigate('/login'); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', background: 'var(--bg3)',
            borderRadius: 8, cursor: 'pointer', transition: 'all 0.2s',
            border: '1px solid transparent'
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border2)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}>
          <div className="avatar" style={{ width: 30, height: 30, fontSize: 12 }}>
            {utilisateur?.nom?.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontSize: 12, fontWeight: 500, color: 'var(--text2)',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
            }}>
              {utilisateur?.nom}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text4)' }}>
              {utilisateur?.role} · Déconnexion ↩
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Export du Logo pour Login et Home ──
export { Logo };