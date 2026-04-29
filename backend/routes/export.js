const express = require('express');
const router  = express.Router();
const { proteger, autoriser } = require('../middleware/auth');
const {
  exportVehiculesCSV,
  exportClientsCSV,
  exportReservationsCSV,
  exportHistoriqueCSV,
  exportRetourPDF
} = require('../controllers/exportController');

router.get('/csv/vehicules',     proteger, autoriser('ADMIN','AGENT'), exportVehiculesCSV);
router.get('/csv/clients',       proteger, autoriser('ADMIN','AGENT'), exportClientsCSV);
router.get('/csv/reservations',  proteger, autoriser('ADMIN','AGENT'), exportReservationsCSV);
router.get('/csv/historique',    proteger, autoriser('ADMIN','AGENT'), exportHistoriqueCSV);
router.get('/pdf/retour/:id',    proteger, autoriser('ADMIN','AGENT'), exportRetourPDF);

module.exports = router;