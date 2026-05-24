const express  = require('express');
const router   = express.Router();
const Vehicule = require('../models/Vehicule');
const { proteger, autoriser } = require('../middleware/auth');
const upload   = require('../middleware/upload');


const {
  getTousVehicules,
  getVehicule,
  ajouterVehicule,
  modifierVehicule,
  changerStatut,
  supprimerVehicule,
  mettreAJourKilometrage,
  alertesMaintenance,
  mettreEnMaintenanceDepuisAlerte,
  ajusterPrixSaisonnier,
  reinitialiserPrix
} = require('../controllers/vehiculeController');

// ── Routes PUBLIQUES (sans token) ────────────────
router.get('/public', async (req, res) => {
  try {
    const vehicules = await Vehicule.find().sort({ date_ajout: -1 });
    res.json({ success: true, data: vehicules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ── Routes spéciales AVANT /:id ──────────────────
router.get('/alertes/maintenance',
  proteger, autoriser('ADMIN', 'AGENT'),
  alertesMaintenance
);

router.post('/prix/saisonnier',
  proteger, autoriser('ADMIN'),
  ajusterPrixSaisonnier
);

router.post('/prix/reinitialiser',
  proteger, autoriser('ADMIN'),
  reinitialiserPrix
);

// ── Routes générales ─────────────────────────────
router.get('/',  proteger, getTousVehicules);
router.post('/', proteger, autoriser('ADMIN', 'AGENT'), ajouterVehicule);

// ── Routes avec :id ──────────────────────────────
router.get('/:id',    proteger, getVehicule);
router.put('/:id',    proteger, autoriser('ADMIN', 'AGENT'), modifierVehicule);
router.delete('/:id', proteger, autoriser('ADMIN'), supprimerVehicule);

router.patch('/:id/statut',
  proteger, autoriser('ADMIN', 'AGENT'),
  changerStatut
);

//  Une seule fois
router.patch('/:id/kilometrage',
  proteger, autoriser('ADMIN', 'AGENT'),
  mettreAJourKilometrage
);

router.patch('/:id/maintenance-alerte',
  proteger, autoriser('ADMIN', 'AGENT'),
  mettreEnMaintenanceDepuisAlerte
);

router.post('/:id/image',
  proteger, autoriser('ADMIN', 'AGENT'),
  upload.single('image'),
  async (req, res) => {
    try {
      const vehicule = await Vehicule.findByIdAndUpdate(
        req.params.id,
        { image_url: `/uploads/${req.file.filename}` },
        { new: true }
      );
      res.json({ success: true, data: vehicule });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

module.exports = router;