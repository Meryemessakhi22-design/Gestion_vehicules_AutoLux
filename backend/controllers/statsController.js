const Vehicule           = require('../models/Vehicule');
const Reservation        = require('../models/Reservation');
const Client             = require('../models/Client');
const HistoriqueLocation = require('../models/HistoriqueLocation');

exports.getStats = async (req, res) => {
  try {
    const [
      totalVehicules,
      vehiculesDisponibles,
      vehiculesLoues,
      vehiculesMaintenance,
      totalClients,
      clientsFideles,
      totalReservations,
      reservationsEnCours,
      historique
    ] = await Promise.all([
      Vehicule.countDocuments(),
      Vehicule.countDocuments({ etat: 'DISPONIBLE' }),
      Vehicule.countDocuments({ etat: 'LOUE' }),
      Vehicule.countDocuments({ etat: 'EN_MAINTENANCE' }),
      Client.countDocuments(),
      Client.countDocuments({ statut: 'FIDEL' }),
      Reservation.countDocuments(),
      Reservation.countDocuments({ statut: 'CONFIRMEE' }),
      HistoriqueLocation.find()
    ]);

    // Revenus totaux
    const revenuTotal = historique.reduce((sum, h) => sum + h.prix_total + (h.penalite || 0), 0);

    // Revenus ce mois
    const debutMois = new Date();
    debutMois.setDate(1); debutMois.setHours(0,0,0,0);
    const revenuMois = historique
      .filter(h => new Date(h.date_creation) >= debutMois)
      .reduce((sum, h) => sum + h.prix_total + (h.penalite || 0), 0);

    // Taux occupation
    const tauxOccupation = totalVehicules > 0
      ? Math.round((vehiculesLoues / totalVehicules) * 100)
      : 0;

    // Top 5 véhicules les plus loués
    const topVehicules = await HistoriqueLocation.aggregate([
      { $group: { _id: '$vehicule_id', count: { $sum: 1 }, revenu: { $sum: '$prix_total' } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'vehicules', localField: '_id', foreignField: '_id', as: 'vehicule' } },
      { $unwind: '$vehicule' },
      { $project: { count: 1, revenu: 1, 'vehicule.marque': 1, 'vehicule.modele': 1, 'vehicule.immatriculation': 1 } }
    ]);

    // Top 5 clients
    const topClients = await HistoriqueLocation.aggregate([
      { $group: { _id: '$client_id', count: { $sum: 1 }, depense: { $sum: '$prix_total' } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'clients', localField: '_id', foreignField: '_id', as: 'client' } },
      { $unwind: '$client' },
      { $lookup: { from: 'utilisateurs', localField: 'client.utilisateur_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { count: 1, depense: 1, 'user.nom': 1, 'user.email': 1, 'client.statut': 1 } }
    ]);

    // Revenus par mois (6 derniers mois)
    const revenuParMois = await HistoriqueLocation.aggregate([
      { $group: {
        _id: { mois: { $month: '$date_creation' }, annee: { $year: '$date_creation' } },
        revenu: { $sum: { $add: ['$prix_total', { $ifNull: ['$penalite', 0] }] } },
        count:  { $sum: 1 }
      }},
      { $sort: { '_id.annee': -1, '_id.mois': -1 } },
      { $limit: 6 }
    ]);

    res.json({
      success: true,
      data: {
        vehicules: { total: totalVehicules, disponibles: vehiculesDisponibles, loues: vehiculesLoues, maintenance: vehiculesMaintenance },
        clients:   { total: totalClients, fideles: clientsFideles },
        reservations: { total: totalReservations, enCours: reservationsEnCours, terminees: historique.length },
        revenus:   { total: Math.round(revenuTotal), ce_mois: Math.round(revenuMois) },
        tauxOccupation,
        topVehicules,
        topClients,
        revenuParMois: revenuParMois.reverse()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};