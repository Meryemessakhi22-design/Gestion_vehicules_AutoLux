const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  client_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  vehicule_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicule', required: true },
  date_debut:  { type: Date, required: true },
  date_fin:    { type: Date, required: true },
  statut:      { type: String, enum: ['CONFIRMEE', 'ANNULEE', 'TERMINEE'], default: 'CONFIRMEE' },
  prix_total:  { type: Number, required: true },
  date_creation: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Reservation', reservationSchema);