const express = require('express');
const router  = express.Router();
const { proteger, autoriser } = require('../middleware/auth');
const {
  creerReservation,
  estimerPrix,
  mesReservations,
  toutesReservations,
  annulerReservation,
  validerRetour
} = require('../controllers/reservationController');
const { historiqueComplet } = require('../controllers/reservationController');


// Client
router.post('/',                    proteger, autoriser('CLIENT'),        creerReservation);
router.get('/estimer',              proteger, autoriser('CLIENT'),        estimerPrix);
router.get('/mes-reservations',     proteger, autoriser('CLIENT'),        mesReservations);
router.patch('/:id/annuler',        proteger, autoriser('CLIENT'),        annulerReservation);

// Admin / Agent
router.get('/',                     proteger, autoriser('ADMIN','AGENT'), toutesReservations);
router.post('/:id/retour',          proteger, autoriser('ADMIN','AGENT'), validerRetour);

router.get('/historique', proteger, autoriser('ADMIN', 'AGENT'), historiqueComplet);

module.exports = router;