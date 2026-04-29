const mongoose = require('mongoose');

const vehiculeSchema = new mongoose.Schema({
  marque:          { type: String, required: [true, 'La marque est obligatoire'], trim: true },
  modele:          { type: String, required: [true, 'Le modèle est obligatoire'], trim: true },
  immatriculation: { type: String, required: [true, "L'immatriculation est obligatoire"], unique: true, trim: true },
  prix_par_jour:   { type: Number, required: [true, 'Le prix par jour est obligatoire'], min: 0 },
  etat:            { type: String, enum: ['DISPONIBLE', 'LOUE', 'EN_MAINTENANCE'], default: 'DISPONIBLE' },
  kilometrage:     { type: Number, default: 0, min: 0 },
  carburant:       { type: String, enum: ['ESSENCE', 'DIESEL', 'ELECTRIQUE', 'HYBRIDE'], default: 'ESSENCE' },
  transmission:    { type: String, enum: ['MANUELLE', 'AUTOMATIQUE'], default: 'MANUELLE' },
  nombre_places:   { type: Number, default: 5 },
  climatisation:   { type: Boolean, default: true },
  description:     { type: String, trim: true },
  image_url:       { type: String, default: '' },
  date_ajout:      { type: Date, default: Date.now },
  prix_original:   { type: Number },
  ajustement_saisonnier:  { type: Number, default: 0 } 
});

module.exports = mongoose.model('Vehicule', vehiculeSchema);