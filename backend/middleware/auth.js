const jwt = require('jsonwebtoken');
const Utilisateur = require('../models/Utilisateur');

exports.proteger = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return res.status(401).json({ success: false, message: 'Non autorisé' });
  }
  try {
    console.log('TOKEN RECU:', token);
    console.log('JWT_SECRET:', process.env.JWT_SECRET);
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('DECODED:', decoded);
    req.utilisateur = await Utilisateur.findById(decoded.id);
    console.log('UTILISATEUR:', req.utilisateur);
    next();
  } catch(err) {
    console.log('ERREUR JWT:', err.message);
    return res.status(401).json({ success: false, message: 'Token invalide' });
  }
};

exports.autoriser = (...roles) => (req, res, next) => {
  if (!roles.includes(req.utilisateur.role)) {
    return res.status(403).json({ success: false, message: 'Accès refusé' });
  }
  next();
};