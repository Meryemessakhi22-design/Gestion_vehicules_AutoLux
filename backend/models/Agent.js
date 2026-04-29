const mongoose = require('mongoose');

const agentSchema = new mongoose.Schema({
  utilisateur_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur', required: true },
  agence:         { type: String }
});

module.exports = mongoose.model('Agent', agentSchema);