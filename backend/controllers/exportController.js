const { Parser } = require('json2csv');
const PDFDocument = require('pdfkit');
const Client             = require('../models/Client');
const Vehicule           = require('../models/Vehicule');
const Reservation        = require('../models/Reservation');
const HistoriqueLocation = require('../models/HistoriqueLocation');
const Utilisateur        = require('../models/Utilisateur');

// ── Helper CSV ────────────────────────────
const envoyerCSV = (res, nom, fields, data) => {
  try {
    const parser = new Parser({
      fields,
      delimiter: ';'
    });

    const csv = parser.parse(data);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${nom}.csv"`
    );

    res.send('\uFEFF' + csv);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// ── Export Clients CSV ────────────────────
exports.exportClientsCSV = async (req, res) => {
  try {
    const clients = await Client.find()
      .populate('utilisateur_id', 'nom email date_creation');

    const data = clients.map(c => ({
      Nom:              c.utilisateur_id?.nom || '',
      Email:            c.utilisateur_id?.email || '',
      Telephone:        c.telephone || '',
      Permis:           c.numero_permis || '',
      Statut:           c.statut,
      Nb_Locations:     c.nombre_locations,
      Date_Inscription: new Date(c.date_inscription).toLocaleDateString('fr-FR')
    }));

    envoyerCSV(res, 'clients', Object.keys(data[0] || {}), data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Export Véhicules CSV ──────────────────
exports.exportVehiculesCSV = async (req, res) => {
  try {
    const vehicules = await Vehicule.find();
    const data = vehicules.map(v => ({
      Marque:          v.marque,
      Modele:          v.modele,
      Immatriculation: v.immatriculation,
      Prix_Jour:       v.prix_par_jour,
      Etat:            v.etat,
      Kilometrage:     v.kilometrage,
      Carburant:       v.carburant,
      Transmission:    v.transmission,
      Places:          v.nombre_places,
      Climatisation:   v.climatisation ? 'Oui' : 'Non',
      Date_Ajout:      new Date(v.date_ajout).toLocaleDateString('fr-FR')
    }));
    envoyerCSV(res, 'vehicules', Object.keys(data[0] || {}), data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Export Réservations CSV ───────────────
exports.exportReservationsCSV = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate('vehicule_id', 'marque modele immatriculation prix_par_jour')
      .populate({ path: 'client_id', populate: { path: 'utilisateur_id', select: 'nom email' } });

    const data = reservations.map(r => ({
      Client:          r.client_id?.utilisateur_id?.nom || '',
      Email:           r.client_id?.utilisateur_id?.email || '',
      Vehicule:        `${r.vehicule_id?.marque} ${r.vehicule_id?.modele}`,
      Immatriculation: r.vehicule_id?.immatriculation || '',
      Date_Debut:      new Date(r.date_debut).toLocaleDateString('fr-FR'),
      Date_Fin:        new Date(r.date_fin).toLocaleDateString('fr-FR'),
      Statut:          r.statut,
      Prix_Total:      r.prix_total
    }));
    envoyerCSV(res, 'reservations', Object.keys(data[0] || {}), data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Export Historique CSV ─────────────────
exports.exportHistoriqueCSV = async (req, res) => {
  try {
    const historique = await HistoriqueLocation.find()
      .populate('vehicule_id', 'marque modele immatriculation')
      .populate({ path: 'client_id', populate: { path: 'utilisateur_id', select: 'nom email' } });

    const data = historique.map(h => ({
      Client:           h.client_id?.utilisateur_id?.nom || '',
      Email:            h.client_id?.utilisateur_id?.email || '',
      Vehicule:         `${h.vehicule_id?.marque} ${h.vehicule_id?.modele}`,
      Immatriculation:  h.vehicule_id?.immatriculation || '',
      Date_Debut:       new Date(h.date_debut).toLocaleDateString('fr-FR'),
      Date_Fin_Prevue:  new Date(h.date_fin_prevue).toLocaleDateString('fr-FR'),
      Date_Retour:      new Date(h.date_retour_reelle).toLocaleDateString('fr-FR'),
      Prix_Initial:     h.prix_total,
      Penalite:         h.penalite || 0,
      Prix_Final:       h.prix_total + (h.penalite || 0),
      Etat_Vehicule:    h.etat_vehicule
    }));
    envoyerCSV(res, 'historique', Object.keys(data[0] || {}), data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Export PDF Retour ─────────────────────
exports.exportRetourPDF = async (req, res) => {
  try {
    const historique = await HistoriqueLocation.findById(req.params.id)
      .populate('vehicule_id')
      .populate({ path: 'client_id', populate: { path: 'utilisateur_id', select: 'nom email' } })
      .populate('reservation_id');

    if (!historique) {
      return res.status(404).json({ success: false, message: 'Historique introuvable' });
    }

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition',
      `attachment; filename="retour-${historique._id}.pdf"`
    );
    doc.pipe(res);

    const client  = historique.client_id;
    const vehicule = historique.vehicule_id;
    const penalite = historique.penalite || 0;
    const prixFinal = historique.prix_total + penalite;

    // ── En-tête ──
    doc.fontSize(22).font('Helvetica-Bold').fillColor('#C8A96E')
      .text('AutoLux', 50, 50);
    doc.fontSize(10).font('Helvetica').fillColor('#666666')
      .text('Location de véhicules', 50, 75);

    doc.moveTo(50, 95).lineTo(550, 95).strokeColor('#C8A96E').lineWidth(2).stroke();

    doc.fontSize(18).font('Helvetica-Bold').fillColor('#000000')
      .text('REÇU DE RETOUR', 50, 110);
    doc.fontSize(10).font('Helvetica').fillColor('#666666')
      .text(`Référence : ${historique._id}`, 50, 132)
      .text(`Date d'émission : ${new Date().toLocaleDateString('fr-FR')}`, 50, 147);

    // ── Infos client ──
    doc.roundedRect(50, 175, 240, 110, 5).fillColor('#f8f8f8').fill();
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#333333')
      .text('INFORMATIONS CLIENT', 65, 190);
    doc.fontSize(10).font('Helvetica').fillColor('#555555')
      .text(`Nom : ${client?.utilisateur_id?.nom || 'N/A'}`, 65, 210)
      .text(`Email : ${client?.utilisateur_id?.email || 'N/A'}`, 65, 227)
      .text(`Tél : ${client?.telephone || 'N/A'}`, 65, 244)
      .text(`Permis : ${client?.numero_permis || 'N/A'}`, 65, 261)
      .text(`Statut : ${client?.statut === 'FIDEL' ? '⭐ Client Fidèle' : 'Normal'}`, 65, 278);

    // ── Infos véhicule ──
    doc.roundedRect(310, 175, 240, 110, 5).fillColor('#f8f8f8').fill();
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#333333')
      .text('INFORMATIONS VÉHICULE', 325, 190);
    doc.fontSize(10).font('Helvetica').fillColor('#555555')
      .text(`Véhicule : ${vehicule?.marque} ${vehicule?.modele}`, 325, 210)
      .text(`Immatriculation : ${vehicule?.immatriculation}`, 325, 227)
      .text(`Carburant : ${vehicule?.carburant}`, 325, 244)
      .text(`Kilométrage retour : ${vehicule?.kilometrage?.toLocaleString()} km`, 325, 261)
      .text(`État retour : ${historique.etat_vehicule}`, 325, 278);

    // ── Dates ──
    doc.moveTo(50, 300).lineTo(550, 300).strokeColor('#eeeeee').lineWidth(1).stroke();
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#333333').text('DÉTAIL DE LA LOCATION', 50, 315);

    const dates = [
      ['Date de début',       new Date(historique.date_debut).toLocaleDateString('fr-FR')],
      ['Date de fin prévue',  new Date(historique.date_fin_prevue).toLocaleDateString('fr-FR')],
      ['Date de retour réel', new Date(historique.date_retour_reelle).toLocaleDateString('fr-FR')],
    ];

    let y = 340;
    dates.forEach(([label, val]) => {
      doc.fontSize(10).font('Helvetica').fillColor('#555555').text(label, 65, y);
      doc.fontSize(10).font('Helvetica-Bold').fillColor('#333333').text(val, 350, y);
      y += 20;
    });

    // ── Calcul prix ──
    doc.moveTo(50, y + 10).lineTo(550, y + 10).strokeColor('#eeeeee').lineWidth(1).stroke();
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#333333').text('DÉTAIL DU PRIX', 50, y + 25);
    y += 50;

    const lignesPrix = [
      ['Prix de base',         `${historique.prix_total} MAD`],
      ...(historique.majoration_saison > 0 ? [['Majoration saison (+%)', `+${historique.majoration_saison} MAD`]] : []),
      ...(historique.reduction_fidelite > 0 ? [['Réduction fidélité (-10%)', `-${historique.reduction_fidelite} MAD`]] : []),
      ...(penalite > 0 ? [['Pénalité de retard', `+${penalite} MAD`]] : []),
    ];

    lignesPrix.forEach(([label, val]) => {
      doc.fontSize(10).font('Helvetica').fillColor('#555555').text(label, 65, y);
      doc.fontSize(10).font('Helvetica').fillColor(val.startsWith('+') && label.includes('Pénalité') ? '#cc0000' : '#333333')
        .text(val, 450, y, { align: 'right', width: 100 });
      y += 22;
    });

    // Total
    doc.roundedRect(350, y + 5, 200, 40, 5).fillColor('#C8A96E').fill();
    doc.fontSize(14).font('Helvetica-Bold').fillColor('#ffffff')
      .text('TOTAL', 365, y + 15)
      .text(`${prixFinal} MAD`, 450, y + 15, { align: 'right', width: 90 });

    // ── Commentaire ──
    if (historique.commentaire) {
      y += 65;
      doc.fontSize(10).font('Helvetica-Bold').fillColor('#333333').text('Commentaire :', 50, y);
      doc.fontSize(10).font('Helvetica').fillColor('#555555').text(historique.commentaire, 50, y + 15, { width: 500 });
    }

    // ── Pied de page ──
    doc.fontSize(8).font('Helvetica').fillColor('#aaaaaa')
      .text('AutoLux — Location de véhicules | Ce document est généré automatiquement',
        50, 750, { align: 'center', width: 500 });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};