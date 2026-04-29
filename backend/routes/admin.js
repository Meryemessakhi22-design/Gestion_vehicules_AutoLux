const express    = require('express');
const router     = express.Router();
const { proteger, autoriser } = require('../middleware/auth');
const {
  getTousUtilisateurs,
  getTousClients,
  getClientDetail,
  toggleActif
} = require('../controllers/adminController');

// Toutes les routes — ADMIN seulement
router.use(proteger, autoriser('ADMIN'));

router.get('/utilisateurs',      getTousUtilisateurs);
router.get('/clients',           getTousClients);
router.get('/clients/:id',       getClientDetail);
router.patch('/users/:id/toggle', toggleActif);

module.exports = router;