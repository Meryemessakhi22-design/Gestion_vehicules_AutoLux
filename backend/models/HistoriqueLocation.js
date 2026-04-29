const mongoose = require('mongoose');

const historiqueSchema = new mongoose.Schema({
  client_id:          { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
  vehicule_id:        { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicule' },
  reservation_id:     { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation' },
  date_debut:         { type: Date },
  date_fin_prevue:    { type: Date },
  date_retour_reelle: { type: Date },
  prix_base:          { type: Number },
  majoration_saison:  { type: Number, default: 0 },
  reduction_fidelite: { type: Number, default: 0 },
  prix_total:         { type: Number },
  penalite:           { type: Number, default: 0 },
  etat_vehicule:      { type: String, enum: ['BON', 'ENDOMMAGE'] },
  date_creation:      { type: Date, default: Date.now }
});

module.exports = mongoose.model('HistoriqueLocation', historiqueSchema);