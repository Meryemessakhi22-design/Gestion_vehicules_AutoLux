const Reservation        = require('../models/Reservation');
const Vehicule           = require('../models/Vehicule');
const Client             = require('../models/Client');
const Retour             = require('../models/Retour');
const HistoriqueLocation = require('../models/HistoriqueLocation');
const prixService        = require('../services/prixService');

// ── Vérifier chevauchement dates ──────────
const verifierDisponibilite = async (vehicule_id, date_debut, date_fin, excludeId = null) => {
  const filtre = {
    vehicule_id,
    statut: 'CONFIRMEE',
    $or: [{ date_debut: { $lte: date_fin }, date_fin: { $gte: date_debut } }]
  };
  if (excludeId) filtre._id = { $ne: excludeId };
  const conflit = await Reservation.findOne(filtre);
  return !conflit;
};

// ── POST /api/reservations — Client crée réservation ──
exports.creerReservation = async (req, res) => {
  const { vehicule_id, date_debut, date_fin } = req.body;
  try {
    const debut = new Date(date_debut);
    const fin   = new Date(date_fin);

    // Validation dates
    if (debut >= fin) {
      return res.status(400).json({ success: false, message: 'La date de début doit être avant la date de fin' });
    }
    if (debut < new Date().setHours(0,0,0,0)) {
      return res.status(400).json({ success: false, message: 'La date de début ne peut pas être dans le passé' });
    }

    // Vérifier véhicule
    const vehicule = await Vehicule.findById(vehicule_id);
    if (!vehicule) return res.status(404).json({ success: false, message: 'Véhicule introuvable' });
    if (vehicule.etat !== 'DISPONIBLE') {
      return res.status(400).json({ success: false, message: 'Véhicule non disponible actuellement' });
    }

    // Vérifier chevauchement
    const disponible = await verifierDisponibilite(vehicule_id, debut, fin);
    if (!disponible) {
      return res.status(400).json({ success: false, message: 'Véhicule déjà réservé pour ces dates' });
    }

    // Trouver client
    const client = await Client.findOne({ utilisateur_id: req.utilisateur._id });
    if (!client) return res.status(404).json({ success: false, message: 'Profil client introuvable' });

    // Vérifier pas de voiture non retournée
    const reservationEnCours = await Reservation.findOne({
      client_id: client._id,
      statut: 'CONFIRMEE'
    });
    if (reservationEnCours) {
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà une réservation en cours. Retournez le véhicule avant d\'en réserver un autre.'
      });
    }

    // Calcul prix backend
    const calcul = prixService.calculerPrix(vehicule, debut, fin, client.statut);

    // Créer réservation
    const reservation = await Reservation.create({
      client_id:  client._id,
      vehicule_id,
      date_debut: debut,
      date_fin:   fin,
      prix_total: calcul.prix_total,
      statut:     'CONFIRMEE'
    });

    // Mettre véhicule LOUE
    await Vehicule.findByIdAndUpdate(vehicule_id, { etat: 'LOUE' });

    res.status(201).json({
      success: true,
      message: `Réservation confirmée pour ${calcul.jours} jour(s)`,
      data: reservation,
      calcul: {
        jours:              calcul.jours,
        prix_base:          calcul.prix_base,
        majoration_saison:  calcul.majoration_saison,
        reduction_fidelite: calcul.reduction_fidelite,
        prix_total:         calcul.prix_total
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/reservations/estimer — Estimation prix ──
exports.estimerPrix = async (req, res) => {
  const { vehicule_id, date_debut, date_fin } = req.query;
  try {
    const vehicule = await Vehicule.findById(vehicule_id);
    if (!vehicule) return res.status(404).json({ success: false, message: 'Véhicule introuvable' });

    const client = await Client.findOne({ utilisateur_id: req.utilisateur._id });
    const statut = client ? client.statut : 'NORMAL';

    const calcul = prixService.calculerPrix(vehicule, date_debut, date_fin, statut);
    res.json({ success: true, calcul });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ── GET /api/reservations/mes-reservations ──
exports.mesReservations = async (req, res) => {
  try {
    const client = await Client.findOne({ utilisateur_id: req.utilisateur._id });
    if (!client) return res.status(404).json({ success: false, message: 'Client introuvable' });

    const reservations = await Reservation.find({ client_id: client._id })
      .populate('vehicule_id', 'marque modele immatriculation image_url prix_par_jour')
      .sort({ date_creation: -1 });

    res.json({ success: true, data: reservations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /api/reservations — Admin/Agent voit tout ──
exports.toutesReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate('vehicule_id', 'marque modele immatriculation prix_par_jour')
      .populate({ path: 'client_id', populate: { path: 'utilisateur_id', select: 'nom email' } })
      .sort({ date_creation: -1 });
    res.json({ success: true, data: reservations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── PATCH /api/reservations/:id/annuler ──
exports.annulerReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ success: false, message: 'Réservation introuvable' });
    if (reservation.statut !== 'CONFIRMEE') {
      return res.status(400).json({ success: false, message: 'Impossible d\'annuler' });
    }

    reservation.statut = 'ANNULEE';
    await reservation.save();
    await Vehicule.findByIdAndUpdate(reservation.vehicule_id, { etat: 'DISPONIBLE' });

    res.json({ success: true, message: 'Réservation annulée', data: reservation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── POST /api/reservations/:id/retour — Agent valide retour ──
exports.validerRetour = async (req, res) => {
  const { etat_vehicule, commentaire } = req.body;
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('vehicule_id')
      .populate('client_id');

    if (!reservation) return res.status(404).json({ success: false, message: 'Réservation introuvable' });
    if (reservation.statut !== 'CONFIRMEE') {
      return res.status(400).json({ success: false, message: 'Cette réservation ne peut pas être retournée' });
    }

    const date_retour_reelle = new Date();

    // Calcul pénalité
    const { jours_retard, penalite } = prixService.calculerPenalite(
      reservation.vehicule_id,
      reservation.date_fin,
      date_retour_reelle
    );

    // Créer retour
    await Retour.create({
      reservation_id:     reservation._id,
      date_retour_reelle,
      jours_retard,
      penalite,
      etat_vehicule,
      commentaire:        commentaire || '',
      traite_par:         req.utilisateur._id
    });

    // Mettre réservation TERMINEE
    reservation.statut = 'TERMINEE';
    await reservation.save();

    // Mettre véhicule selon état
    const nouvelEtat = etat_vehicule === 'BON' ? 'DISPONIBLE' : 'EN_MAINTENANCE';
    await Vehicule.findByIdAndUpdate(reservation.vehicule_id._id, { etat: nouvelEtat });

    // Mettre à jour nombre_locations client
    const client = reservation.client_id;
    client.nombre_locations += 1;
    if (client.nombre_locations > 5) client.statut = 'FIDEL';
    await client.save();

    // Sauvegarder historique
    await HistoriqueLocation.create({
      client_id:          client._id,
      vehicule_id:        reservation.vehicule_id._id,
      reservation_id:     reservation._id,
      date_debut:         reservation.date_debut,
      date_fin_prevue:    reservation.date_fin,
      date_retour_reelle,
      prix_total:         reservation.prix_total,
      penalite,
      etat_vehicule
    });

    res.json({
      success: true,
      message: jours_retard > 0
        ? `Retour validé avec ${jours_retard} jour(s) de retard. Pénalité: ${penalite} MAD`
        : 'Retour validé sans retard ✅',
      data: { jours_retard, penalite, nouvel_etat_vehicule: nouvelEtat }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/reservations/historique — Admin/Agent
exports.historiqueComplet = async (req, res) => {
  try {
    const historique = await HistoriqueLocation.find()
      .populate('vehicule_id', 'marque modele immatriculation')
      .populate({
        path: 'client_id',
        populate: { path: 'utilisateur_id', select: 'nom email' }
      })
      .sort({ date_creation: -1 });

    res.json({ success: true, count: historique.length, data: historique });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};