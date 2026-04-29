const jwt = require('jsonwebtoken');
const Utilisateur = require('../models/Utilisateur');
const Client = require('../models/Client');
const Agent = require('../models/Agent');

const genererToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

// REGISTER
exports.register = async (req, res) => {
  const { nom, email, mot_de_passe, telephone, numero_permis } = req.body;
  try {
    if (await Utilisateur.findOne({ email })) {
      return res.status(400).json({ success: false, message: 'Email déjà utilisé' });
    }

    // Toujours CLIENT depuis l'inscription publique
    const utilisateur = await Utilisateur.create({
      nom,
      email,
      mot_de_passe,
      role: 'CLIENT'
    });

    await Client.create({
      utilisateur_id: utilisateur._id,
      telephone: telephone || '',
      numero_permis: numero_permis || ''
    });

    const token = genererToken(utilisateur._id);
    res.status(201).json({
      success: true,
      token,
      data: { id: utilisateur._id, nom, email, role: 'CLIENT' }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// LOGIN
exports.login = async (req, res) => {
  const { email, mot_de_passe } = req.body;
  try {
    if (!email || !mot_de_passe) {
      return res.status(400).json({ success: false, message: 'Email et mot de passe requis' });
    }
    const utilisateur = await Utilisateur.findOne({ email }).select('+mot_de_passe');
    if (!utilisateur || !(await utilisateur.comparerMotDePasse(mot_de_passe))) {
      return res.status(401).json({ success: false, message: 'Email ou mot de passe incorrect' });
    }
    const token = genererToken(utilisateur._id);
    res.status(200).json({
      success: true,
      token,
      data: { id: utilisateur._id, nom: utilisateur.nom, email, role: utilisateur.role }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// MOI (profil connecté)
exports.moi = async (req, res) => {
  res.status(200).json({ success: true, data: req.utilisateur });
};