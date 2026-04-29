require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const Utilisateur = require('../models/Utilisateur');

const creerAdmin = async () => {
  await mongoose.connect(process.env.MONGODB_URI);

  const existant = await Utilisateur.findOne({ email: 'admin@autolux.com' });
  if (existant) {
    console.log('❌ Admin existe déjà');
    process.exit();
  }

  await Utilisateur.create({
    nom: 'Administrateur',
    email: 'admin@autolux.com',
    mot_de_passe: 'admin123',
    role: 'ADMIN'
  });

  console.log('✅ Admin créé avec succès');
  console.log('📧 Email : admin@autolux.com');
  console.log('🔑 Mot de passe : admin123');
  process.exit();
};

creerAdmin();