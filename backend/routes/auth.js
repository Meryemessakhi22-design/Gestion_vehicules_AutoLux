const express = require('express');
const router = express.Router();
const { register, login, moi } = require('../controllers/authController');
const { proteger, autoriser } = require('../middleware/auth');
const Utilisateur = require('../models/Utilisateur');
const Agent = require('../models/Agent');

router.post('/register', register);
router.post('/login', login);
router.get('/me', proteger, moi);

router.post('/creer-agent', proteger, autoriser('ADMIN'), async (req, res) => {
  const { nom, email, mot_de_passe, agence } = req.body;
  try {
    if (await Utilisateur.findOne({ email })) {
      return res.status(400).json({ success: false, message: 'Email déjà utilisé' });
    }
    const utilisateur = await Utilisateur.create({
      nom, email, mot_de_passe, role: 'AGENT'
    });
    await Agent.create({ utilisateur_id: utilisateur._id, agence });
    res.status(201).json({
      success: true,
      message: 'Agent créé avec succès',
      data: { id: utilisateur._id, nom, email, role: 'AGENT' }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;