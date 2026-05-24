import { useState, useEffect } from 'react';
import api from '../services/api';
import Sidebar from '../components/Sidebar';
import ExportButtons from '../components/ExportButtons';

export default function ReservationsAgent() {
  const [onglet, setOnglet]         = useState('EN COURS');
  const [enCours, setEnCours]       = useState([]);
  const [historique, setHistorique] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [recherche, setRecherche]   = useState('');
  const [filtreDate, setFiltreDate] = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [reservationChoisie, setReservationChoisie] = useState(null);
  const [form, setForm]             = useState({ etat_vehicule: 'BON', commentaire: '' });
  const [resultat, setResultat]     = useState(null);
  const [nouveauKm, setNouveauKm]   = useState('');
  const [erreurKm, setErreurKm]     = useState('');
  const [alerteKm, setAlerteKm]     = useState(false);

  const charger = async () => {
    setChargement(true);
    try {
      const [resEnCours, resHistorique] = await Promise.all([
        api.get('/reservations'),
        api.get('/reservations/historique')
      ]);
      setEnCours(resEnCours.data.data.filter(r => r.statut === 'CONFIRMEE'));
      setHistorique(resHistorique.data.data);
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => { charger(); }, []);

  // calcule de retar
  const joursRetard = (date_fin) =>
    Math.ceil((new Date() - new Date(date_fin)) / (1000 * 60 * 60 * 24));

  // les filtres des des reservations en cours 

  const filtrer = (liste) => liste.filter(r => {
    const vehicule = `${r.vehicule_id?.marque} ${r.vehicule_id?.modele} ${r.vehicule_id?.immatriculation}`.toLowerCase();
    const client   = `${r.client_id?.utilisateur_id?.nom} ${r.client_id?.utilisateur_id?.email}`.toLowerCase();
    const q        = recherche.toLowerCase();
    if (recherche && !vehicule.includes(q) && !client.includes(q)) return false;
    if (filtreDate) {
      const dateDebut = new Date(r.date_debut).toISOString().split('T')[0];
      if (dateDebut < filtreDate) return false;
    }
    return true;
  });

  const enCoursFiltres    = filtrer(enCours);
  const historiqueFiltres = filtrer(historique);

//le reservation choisis par admin ou agnet pour faire la gestion de retours
  const ouvrirRetour = (r) => {
    setReservationChoisie(r);
    setForm({ etat_vehicule: 'BON', commentaire: '' });
    setNouveauKm(String(r.vehicule_id?.kilometrage || 0));
    setResultat(null);
    setAlerteKm(false);
    setErreurKm('');
    setShowModal(true);
  };

  // la methode pour expliquer gsetion de retours
  const handleRetour = async (e) => {
    e.preventDefault();
    setErreurKm('');
    const kmActuel  = reservationChoisie.vehicule_id?.kilometrage || 0;
    const kmNouveau = Number(nouveauKm);
    if (!nouveauKm || isNaN(kmNouveau)) { setErreurKm('Veuillez entrer le nouveau kilométrage'); return; }
    if (kmNouveau < kmActuel) { setErreurKm(`Ne peut pas être inférieur à ${kmActuel.toLocaleString()} km`); return; }
    try {
      let alerteFinal = false;
      const vehiculeId = reservationChoisie.vehicule_id?._id || reservationChoisie.vehicule_id;
      //changement de kilo apres validation 
      const resKm = await api.patch(`/vehicules/${vehiculeId}/kilometrage`, { kilometrage: kmNouveau });
      if (resKm.data.alerte_maintenance) { alerteFinal = true; setAlerteKm(true); }
      // calcul de penalité
      const res = await api.post(`/reservations/${reservationChoisie._id}/retour`, form);
      setResultat({ ...res.data, alerte_km: alerteFinal, km_nouveau: kmNouveau });
      charger();
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur');
    }
  };

  const exporterPDF = async (id) => {
    try {
      const res = await api.get(`/export/pdf/retour/${id}`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `retour-${id}.pdf`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch { alert("Erreur lors de l'export PDF"); }
  };

  const focusStyle = e => { e.target.style.borderColor = 'var(--blue)'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)'; };
  const blurStyle  = e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; };
  const S = {
    card:  { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: '16px 18px' },
    input: { background: 'var(--bg3)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: 8, padding: '9px 14px', fontSize: 13, outline: 'none', transition: 'all 0.2s', fontFamily: "'Inter', sans-serif", width: '100%' },
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', fontFamily: "'Inter', sans-serif", background: 'var(--bg)' }}>
      <Sidebar reservationsEnCours={enCours.length} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Topbar */}
        <div style={{
          padding: '13px 24px', borderBottom: '1px solid var(--border)',
          background: 'rgba(6,9,18,0.9)', backdropFilter: 'blur(12px)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0, animation: 'slideDown 0.4s ease'
        }}>
          <div>
            <h1 style={{ fontSize: 17, fontWeight: 600, color: 'var(--text)' }}>Réservations</h1>
            <p style={{ fontSize: 11, color: 'var(--text4)', marginTop: 2 }}>
              {enCours.length} en cours · {historique.length} dans l'historique
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ExportButtons type={onglet === 'EN COURS' ? 'reservations' : 'historique'} />
          </div>
        </div>

        {/* Contenu */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>

          {/* Onglets + filtres */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>

            {/* Onglets */}
            <div style={{ display: 'flex', gap: 4, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: 4 }}>
              {[
                { key: 'EN COURS',   label: 'En cours',   count: enCoursFiltres.length },
                { key: 'HISTORIQUE', label: 'Historique', count: historiqueFiltres.length },
              ].map(o => (
                <button key={o.key} onClick={() => setOnglet(o.key)}
                  style={{
                    padding: '7px 14px', borderRadius: 7, fontSize: 12, fontWeight: 500,
                    cursor: 'pointer', transition: 'all 0.2s', border: 'none',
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
              type="text" placeholder="Rechercher client ou véhicule..."
              value={recherche} onChange={e => setRecherche(e.target.value)}
              style={{ ...S.input, flex: 1, minWidth: 180 }}
              onFocus={focusStyle} onBlur={blurStyle}
            />

            {/* Date */}
            <input
              type="date" value={filtreDate}
              onChange={e => setFiltreDate(e.target.value)}
              style={{ ...S.input, width: 'auto' }}
              onFocus={focusStyle} onBlur={blurStyle}
            />

            {/* Reset */}
            <button
              onClick={() => { setRecherche(''); setFiltreDate(''); }}
              style={{
                padding: '9px 14px', borderRadius: 8, fontSize: 12, fontWeight: 500,
                background: 'transparent', color: 'var(--text3)',
                border: '1px solid var(--border)', cursor: 'pointer',
                transition: 'all 0.2s', fontFamily: "'Inter', sans-serif", whiteSpace: 'nowrap'
              }}
              onMouseEnter={e => { e.target.style.borderColor = 'var(--blue)'; e.target.style.color = 'var(--blue4)'; }}
              onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text3)'; }}>
              ↺ Reset
            </button>
          </div>

          {chargement ? (
            <div style={{ textAlign: 'center', color: 'var(--text4)', paddingTop: 80, fontSize: 13 }}>
              <div style={{ fontSize: 32, marginBottom: 12, animation: 'pulse 2s infinite' }}>◷</div>
              Chargement...
            </div>

          ) : onglet === 'EN COURS' ? (

            enCoursFiltres.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text4)', paddingTop: 60, fontSize: 13 }}>
                Aucune réservation en cours
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {enCoursFiltres.map((r, i) => {
                  const retard   = joursRetard(r.date_fin);
                  const enRetard = retard > 0;
                  return (
                    <div key={r._id} style={{
                      ...S.card,
                      borderLeft: `3px solid ${enRetard ? 'var(--red)' : 'var(--blue)'}`,
                      transition: 'all 0.2s',
                      animation: `fadeUp 0.4s ease ${i * 0.04}s forwards`, opacity: 0
                    }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = enRetard ? 'rgba(239,68,68,0.4)' : 'var(--blue)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; }}>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                        <div style={{ flex: 1 }}>

                          {/* Badges */}
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                            <span style={{ padding: '2px 9px', borderRadius: 20, fontSize: 10, fontWeight: 600, background: 'rgba(37,99,235,0.1)', color: 'var(--blue3)', border: '1px solid rgba(37,99,235,0.2)' }}>
                              En cours
                            </span>
                            {enRetard && (
                              <span style={{ padding: '2px 9px', borderRadius: 20, fontSize: 10, fontWeight: 600, background: 'rgba(239,68,68,0.1)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.2)' }}>
                                ⚠ Retard {retard} jour(s)
                              </span>
                            )}
                            {r.client_id?.statut === 'FIDEL' && (
                              <span style={{ padding: '2px 9px', borderRadius: 20, fontSize: 10, fontWeight: 600, background: 'rgba(245,158,11,0.1)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.2)' }}>
                                ⭐ Fidèle
                              </span>
                            )}
                          </div>

                          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
                            {r.vehicule_id?.marque} {r.vehicule_id?.modele}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--text4)', marginBottom: 12 }}>
                            {r.vehicule_id?.immatriculation}
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                            {[
                              { label: 'Client',      val: r.client_id?.utilisateur_id?.nom || 'N/A', sub: r.client_id?.utilisateur_id?.email },
                              { label: 'Date début',  val: new Date(r.date_debut).toLocaleDateString('fr-FR') },
                              { label: 'Date fin',    val: new Date(r.date_fin).toLocaleDateString('fr-FR'), red: enRetard },
                              { label: 'Prix initial',val: `${r.prix_total} MAD`, blue: true,
                                extra: enRetard ? `+${Math.round(retard * r.vehicule_id?.prix_par_jour * 1.5)} MAD pénalité` : null },
                            ].map((d, j) => (
                              <div key={j}>
                                <div style={{ fontSize: 10, color: 'var(--text4)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{d.label}</div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: d.blue ? 'var(--blue3)' : d.red ? 'var(--red)' : 'var(--text2)' }}>{d.val}</div>
                                {d.sub && <div style={{ fontSize: 10, color: 'var(--text4)', marginTop: 1 }}>{d.sub}</div>}
                                {d.extra && <div style={{ fontSize: 10, color: 'var(--red)', marginTop: 2 }}>{d.extra}</div>}
                              </div>
                            ))}
                          </div>
                        </div>

                        <button onClick={() => ouvrirRetour(r)}
                          style={{
                            padding: '9px 16px', borderRadius: 8, fontSize: 12, fontWeight: 600,
                            background: 'var(--blue)', color: 'white', border: 'none',
                            cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap',
                            flexShrink: 0, fontFamily: "'Inter', sans-serif",
                            boxShadow: '0 4px 14px rgba(37,99,235,0.3)'
                          }}
                          onMouseEnter={e => { e.target.style.background = '#1D4ED8'; e.target.style.transform = 'translateY(-1px)'; }}
                          onMouseLeave={e => { e.target.style.background = 'var(--blue)'; e.target.style.transform = 'translateY(0)'; }}>
                          Valider retour →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )

          ) : (

            historiqueFiltres.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text4)', paddingTop: 60, fontSize: 13 }}>
                Aucun historique
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {historiqueFiltres.map((h, i) => (
                  <div key={h._id} style={{
                    ...S.card,
                    borderLeft: '3px solid var(--border2)',
                    transition: 'all 0.2s',
                    animation: `fadeUp 0.4s ease ${i * 0.04}s forwards`, opacity: 0
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border2)'; e.currentTarget.style.background = 'var(--bg3)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg2)'; }}>

                    {/* Badges */}
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                      <span style={{ padding: '2px 9px', borderRadius: 20, fontSize: 10, fontWeight: 600, background: 'rgba(107,130,168,0.1)', color: 'var(--text3)', border: '1px solid var(--border)' }}>
                        Terminée
                      </span>
                      {h.etat_vehicule === 'ENDOMMAGE' && (
                        <span style={{ padding: '2px 9px', borderRadius: 20, fontSize: 10, fontWeight: 600, background: 'rgba(239,68,68,0.08)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.15)' }}>
                          ⚙ Endommagé
                        </span>
                      )}
                      {h.penalite > 0 && (
                        <span style={{ padding: '2px 9px', borderRadius: 20, fontSize: 10, fontWeight: 600, background: 'rgba(239,68,68,0.08)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.15)' }}>
                          ⚠ Pénalité {h.penalite} MAD
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 2 }}>
                      {h.vehicule_id?.marque} {h.vehicule_id?.modele}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text4)', marginBottom: 12 }}>
                      {h.vehicule_id?.immatriculation}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 12 }}>
                      {[
                        { label: 'Client',      val: h.client_id?.utilisateur_id?.nom || 'N/A' },
                        { label: 'Début',       val: new Date(h.date_debut).toLocaleDateString('fr-FR') },
                        { label: 'Fin prévue',  val: new Date(h.date_fin_prevue).toLocaleDateString('fr-FR') },
                        { label: 'Retour réel', val: new Date(h.date_retour_reelle).toLocaleDateString('fr-FR') },
                        { label: 'Prix final',  val: `${h.prix_total} MAD`, blue: true,
                          extra: h.penalite > 0 ? `+${h.penalite} MAD pénalité` : null,
                          total: `Total : ${h.prix_total + (h.penalite || 0)} MAD` },
                      ].map((d, j) => (
                        <div key={j}>
                          <div style={{ fontSize: 10, color: 'var(--text4)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{d.label}</div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: d.blue ? 'var(--blue3)' : 'var(--text2)' }}>{d.val}</div>
                          {d.extra && <div style={{ fontSize: 10, color: 'var(--red)', marginTop: 2 }}>{d.extra}</div>}
                          {d.total && <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--green)', marginTop: 4, paddingTop: 4, borderTop: '1px solid var(--border)' }}>{d.total}</div>}
                        </div>
                      ))}
                    </div>

                    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
                      <button onClick={() => exporterPDF(h._id)}
                        style={{
                          padding: '6px 14px', borderRadius: 7, fontSize: 11, fontWeight: 500,
                          background: 'rgba(37,99,235,0.08)', color: 'var(--blue3)',
                          border: '1px solid rgba(37,99,235,0.2)',
                          cursor: 'pointer', transition: 'all 0.2s', fontFamily: "'Inter', sans-serif"
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,99,235,0.15)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(37,99,235,0.08)'}>
                        ↓ Exporter PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      {/* ── Modal retour ── */}
      {showModal && reservationChoisie && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
          backdropFilter: 'blur(4px)', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          zIndex: 50, padding: 16
        }}>
          <div style={{
            background: 'var(--bg2)', border: '1px solid var(--border2)',
            borderRadius: 14, width: '100%', maxWidth: 460,
            maxHeight: '92vh', overflowY: 'auto',
            animation: 'scaleIn 0.25s ease'
          }}>
            <div style={{ padding: '22px 24px' }}>
              {!resultat ? (
                <>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>
                    Valider le retour
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text4)', marginBottom: 16 }}>
                    {reservationChoisie.vehicule_id?.marque} {reservationChoisie.vehicule_id?.modele}
                    {' — '}{reservationChoisie.client_id?.utilisateur_id?.nom}
                  </div>

                  {/* Résumé */}
                  <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { label: 'Prix initial',       val: `${reservationChoisie.prix_total} MAD`,              color: 'var(--text2)' },
                      { label: 'Fin prévue',         val: new Date(reservationChoisie.date_fin).toLocaleDateString('fr-FR'), color: 'var(--text2)' },
                      { label: "Retour aujourd'hui", val: new Date().toLocaleDateString('fr-FR'),               color: 'var(--blue3)' },
                    ].map((row, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                        <span style={{ color: 'var(--text4)' }}>{row.label}</span>
                        <span style={{ fontWeight: 600, color: row.color }}>{row.val}</span>
                      </div>
                    ))}
                    {joursRetard(reservationChoisie.date_fin) > 0 && (
                      <>
                        <div style={{ height: 1, background: 'var(--border)', margin: '2px 0' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                          <span style={{ color: 'var(--red)' }}>⚠ Retard</span>
                          <span style={{ fontWeight: 600, color: 'var(--red)' }}>{joursRetard(reservationChoisie.date_fin)} jour(s)</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                          <span style={{ color: 'var(--red)' }}>Pénalité estimée</span>
                          <span style={{ fontWeight: 600, color: 'var(--red)' }}>
                            +{Math.round(joursRetard(reservationChoisie.date_fin) * reservationChoisie.vehicule_id?.prix_par_jour * 1.5)} MAD
                          </span>
                        </div>
                        <div style={{ height: 1, background: 'var(--border)', margin: '2px 0' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                          <span style={{ fontWeight: 600, color: 'var(--text)' }}>Prix final estimé</span>
                          <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--blue3)' }}>
                            {reservationChoisie.prix_total + Math.round(joursRetard(reservationChoisie.date_fin) * reservationChoisie.vehicule_id?.prix_par_jour * 1.5)} MAD
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  <form onSubmit={handleRetour}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

                      {/* Kilométrage */}
                      <div style={{ background: 'rgba(37,99,235,0.05)', border: '1px solid rgba(37,99,235,0.2)', borderRadius: 10, padding: 14 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue4)', marginBottom: 10 }}>
                          ◈ Kilométrage au retour (obligatoire)
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', background: 'var(--bg3)', borderRadius: 7, padding: '8px 12px', marginBottom: 8, fontSize: 12 }}>
                          <span style={{ color: 'var(--text4)' }}>Kilométrage actuel</span>
                          <span style={{ fontWeight: 700, color: 'var(--text)' }}>
                            {Number(reservationChoisie.vehicule_id?.kilometrage || 0).toLocaleString()} km
                          </span>
                        </div>
                        <input
                          type="number" value={nouveauKm}
                          onChange={e => { setNouveauKm(e.target.value); setErreurKm(''); }}
                          min={reservationChoisie.vehicule_id?.kilometrage || 0}
                          required
                          placeholder={`Min: ${Number(reservationChoisie.vehicule_id?.kilometrage || 0).toLocaleString()} km`}
                          style={{ ...S.input, fontSize: 16, fontWeight: 700, marginBottom: 6 }}
                          onFocus={focusStyle} onBlur={blurStyle}
                        />
                        {erreurKm && <div style={{ fontSize: 11, color: 'var(--red)', marginBottom: 6 }}>⚠ {erreurKm}</div>}
                        {nouveauKm && Number(nouveauKm) > (reservationChoisie.vehicule_id?.kilometrage || 0) && (
                          <div style={{ fontSize: 11, color: 'var(--green)' }}>
                            ✓ Distance parcourue : <strong>{(Number(nouveauKm) - (reservationChoisie.vehicule_id?.kilometrage || 0)).toLocaleString()} km</strong>
                          </div>
                        )}
                        {Number(nouveauKm) >= 10000 && (
                          <div style={{ marginTop: 8, padding: '8px 10px', borderRadius: 7, background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)' }}>
                            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--red)' }}>⚠ Kilométrage ≥ 10 000 km</div>
                            <div style={{ fontSize: 10, color: 'var(--text4)', marginTop: 2 }}>Ce véhicule sera signalé pour maintenance</div>
                          </div>
                        )}
                      </div>

                      {/* État */}
                      <div>
                        <label style={{ display: 'block', fontSize: 11, color: 'var(--text4)', marginBottom: 5, fontWeight: 500 }}>État du véhicule au retour</label>
                        <select value={form.etat_vehicule} onChange={e => setForm({...form, etat_vehicule: e.target.value})}
                          style={S.input} onFocus={focusStyle} onBlur={blurStyle}>
                          <option value="BON">✓ Bon état → Véhicule disponible</option>
                          <option value="ENDOMMAGE">⚠ Endommagé → Mise en maintenance</option>
                        </select>
                      </div>

                      {/* Commentaire */}
                      <div>
                        <label style={{ display: 'block', fontSize: 11, color: 'var(--text4)', marginBottom: 5, fontWeight: 500 }}>Commentaire (optionnel)</label>
                        <textarea value={form.commentaire} onChange={e => setForm({...form, commentaire: e.target.value})}
                          rows={2} placeholder="Remarques sur l'état du véhicule..."
                          style={{ ...S.input, resize: 'none', height: 68 }}
                          onFocus={focusStyle} onBlur={blurStyle} />
                      </div>

                      <div style={{ display: 'flex', gap: 8 }}>
                        <button type="button" onClick={() => setShowModal(false)}
                          style={{ flex: 1, padding: '10px', borderRadius: 8, background: 'transparent', color: 'var(--text3)', border: '1px solid var(--border)', fontSize: 13, cursor: 'pointer', fontFamily: "'Inter', sans-serif", transition: 'all 0.2s' }}
                          onMouseEnter={e => { e.target.style.background = 'var(--bg3)'; }}
                          onMouseLeave={e => { e.target.style.background = 'transparent'; }}>
                          Annuler
                        </button>
                        <button type="submit"
                          style={{ flex: 1, padding: '10px', borderRadius: 8, background: 'var(--blue)', color: 'white', border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif", boxShadow: '0 4px 14px rgba(37,99,235,0.3)', transition: 'all 0.2s' }}
                          onMouseEnter={e => e.target.style.background = '#1D4ED8'}
                          onMouseLeave={e => e.target.style.background = 'var(--blue)'}>
                          ✓ Confirmer le retour
                        </button>
                      </div>
                    </div>
                  </form>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '10px 0' }}>
                  <div style={{ width: 52, height: 52, borderRadius: '50%', background: resultat.data?.penalite > 0 ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', border: `1px solid ${resultat.data?.penalite > 0 ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, margin: '0 auto 14px' }}>
                    {resultat.data?.penalite > 0 ? '⚠' : '✓'}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>Retour validé !</div>
                  <div style={{ fontSize: 12, color: 'var(--text4)', marginBottom: 18 }}>{resultat.message}</div>

                  {(resultat.alerte_km || alerteKm) && (
                    <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.18)', borderRadius: 10, padding: '12px 14px', marginBottom: 12, textAlign: 'left' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--red)', marginBottom: 4 }}>⚙ Alerte Maintenance</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{reservationChoisie?.vehicule_id?.marque} {reservationChoisie?.vehicule_id?.modele}</div>
                      <div style={{ fontSize: 11, color: 'var(--red)' }}>{reservationChoisie?.vehicule_id?.immatriculation}</div>
                      <div style={{ fontSize: 11, color: 'var(--text4)', marginTop: 3 }}>{Number(resultat.km_nouveau).toLocaleString()} km ≥ 10 000 km</div>
                    </div>
                  )}

                  {resultat.data?.penalite > 0 && (
                    <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.18)', borderRadius: 10, padding: '12px 14px', marginBottom: 12 }}>
                      <div style={{ fontSize: 11, color: 'var(--text4)', marginBottom: 4 }}>Pénalité de retard</div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--red)' }}>{resultat.data.penalite} MAD</div>
                      <div style={{ fontSize: 10, color: 'var(--text4)', marginTop: 3 }}>{resultat.data.jours_retard} jour(s) × prix/jour × 1.5</div>
                    </div>
                  )}

                  <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px', marginBottom: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ color: 'var(--text4)' }}>Nouveau statut</span>
                      <span style={{ fontWeight: 600, color: resultat.data?.nouvel_etat_vehicule === 'DISPONIBLE' ? 'var(--green)' : 'var(--red)' }}>
                        {resultat.data?.nouvel_etat_vehicule}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ color: 'var(--text4)' }}>Kilométrage enregistré</span>
                      <span style={{ fontWeight: 600, color: 'var(--text2)' }}>{Number(resultat.km_nouveau).toLocaleString()} km</span>
                    </div>
                  </div>

                  <button onClick={() => setShowModal(false)}
                    style={{ width: '100%', padding: '11px', background: 'var(--blue)', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Inter', sans-serif", boxShadow: '0 4px 14px rgba(37,99,235,0.3)' }}>
                    Fermer
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}