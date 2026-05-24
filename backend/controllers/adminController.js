const Utilisateur        = require('../models/Utilisateur');
const Client             = require('../models/Client');
const Agent              = require('../models/Agent');
const Reservation        = require('../models/Reservation');
const HistoriqueLocation = require('../models/HistoriqueLocation');

// GET tous les utilisateurs
exports.getTousUtilisateurs = async (req, res) => {
  try {
    const utilisateurs = await Utilisateur.find().sort({ date_creation: -1 });
    res.json({ success: true, count: utilisateurs.length, data: utilisateurs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }1
};

// GET tous les clients avec détails
exports.getTousClients = async (req, res) => {
  try {
    const clients = await Client.find()
      .populate('utilisateur_id', 'nom email date_creation actif')
      .sort({ date_inscription: -1 });
    res.json({ success: true, count: clients.length, data: clients });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET un client + ses réservations + historique
exports.getClientDetail = async (req, res) => {
  try {
    const client = await Client.findById(req.params.id)
      .populate('utilisateur_id', 'nom email date_creation');

    if (!client) {
      return res.status(404).json({ success: false, message: 'Client introuvable' });
    }

    // Réservations en cours
    const reservations = await Reservation.find({ client_id: client._id })
      .populate('vehicule_id', 'marque modele immatriculation prix_par_jour')
      .sort({ date_creation: -1 });

    // Historique complet
    const historique = await HistoriqueLocation.find({ client_id: client._id })
      .populate('vehicule_id', 'marque modele immatriculation')
      .sort({ date_creation: -1 });

    res.json({
      success: true,
      data: {
        client,
        reservations,
        historique,
        stats: {
          total_reservations:   reservations.length,
          reservations_terminees: historique.length,
          est_fidel:            client.statut === 'FIDEL',
          nombre_locations:     client.nombre_locations
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH activer/désactiver un utilisateur

exports.toggleActif = async (req, res) => {
  try {
    const utilisateur = await Utilisateur.findById(req.params.id);
    if (!utilisateur) {
      return res.status(404).json({ success: false, message: 'Utilisateur introuvable' });
    }

    
    if (utilisateur.role === 'ADMIN') {
      return res.status(400).json({ success: false, message: 'Impossible de désactiver un admin' });
    }

    // Inverser le statut
    utilisateur.actif = !utilisateur.actif;
    await utilisateur.save();

    res.json({
      success: true,
      message: utilisateur.actif ? 'Compte activé' : 'Compte désactivé',
      data: { id: utilisateur._id, actif: utilisateur.actif }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};