const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const utilisateurSchema = new mongoose.Schema({
  nom:          { type: String, required: true },
  email:        { type: String, required: true, unique: true },
  mot_de_passe: { type: String, required: true, select: false },
  role:         { type: String, enum: ['ADMIN','AGENT','CLIENT'], default: 'CLIENT' },
  date_creation:{ type: Date, default: Date.now }
});

// Hash le mot de passe avant sauvegarde
utilisateurSchema.pre('save', async function(next) {
  if (!this.isModified('mot_de_passe')) return next();
  this.mot_de_passe = await bcrypt.hash(this.mot_de_passe, 12);
  next();
});

// Méthode pour vérifier le mot de passe
utilisateurSchema.methods.comparerMotDePasse = async function(mdp) {
  return await bcrypt.compare(mdp, this.mot_de_passe);
};

module.exports = mongoose.model('Utilisateur', utilisateurSchema);