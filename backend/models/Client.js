const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  utilisateur_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur', required: true },
  telephone:      { type: String },
  numero_permis:  { type: String },
  statut:         { type: String, enum: ['NORMAL','FIDEL'], default: 'NORMAL' },
  nombre_locations:{ type: Number, default: 0 },
  date_inscription:{ type: Date, default: Date.now }
});

module.exports = mongoose.model('Client', clientSchema);