const mongoose = require('mongoose');

const retourSchema = new mongoose.Schema({
  reservation_id:     { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation', required: true, unique: true },
  date_retour_reelle: { type: Date, required: true },
  jours_retard:       { type: Number, default: 0 },
  penalite:           { type: Number, default: 0 },
  etat_vehicule:      { type: String, enum: ['BON', 'ENDOMMAGE'], required: true },
  commentaire:        { type: String },
  traite_par:         { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur' },
  date_traitement:    { type: Date, default: Date.now }
});

module.exports = mongoose.model('Retour', retourSchema);