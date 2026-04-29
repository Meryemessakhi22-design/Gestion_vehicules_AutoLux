const Vehicule = require('../models/Vehicule');

// GET tous les véhicules
exports.getTousVehicules = async (req, res) => {
  try {
    const { etat, marque } = req.query;
    let filtre = {};
    if (etat)   filtre.etat = etat;
    if (marque) filtre.marque = new RegExp(marque, 'i');

    const vehicules = await Vehicule.find(filtre).sort({ date_ajout: -1 });
    res.json({ success: true, count: vehicules.length, data: vehicules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET un véhicule
exports.getVehicule = async (req, res) => {
  try {
    const vehicule = await Vehicule.findById(req.params.id);
    if (!vehicule) return res.status(404).json({ success: false, message: 'Véhicule introuvable' });
    res.json({ success: true, data: vehicule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST ajouter véhicule
exports.ajouterVehicule = async (req, res) => {
  try {
    const vehicule = await Vehicule.create(req.body);
    res.status(201).json({ success: true, message: 'Véhicule ajouté avec succès', data: vehicule });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Immatriculation déjà utilisée' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT modifier véhicule
exports.modifierVehicule = async (req, res) => {
  try {
    const vehicule = await Vehicule.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });
    if (!vehicule) return res.status(404).json({ success: false, message: 'Véhicule introuvable' });
    res.json({ success: true, message: 'Véhicule modifié avec succès', data: vehicule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH changer statut
exports.changerStatut = async (req, res) => {
  try {
    const { etat } = req.body;
    if (!['DISPONIBLE', 'LOUE', 'EN_MAINTENANCE'].includes(etat)) {
      return res.status(400).json({ success: false, message: 'Statut invalide' });
    }
    const vehicule = await Vehicule.findByIdAndUpdate(
      req.params.id, { etat }, { new: true }
    );
    if (!vehicule) return res.status(404).json({ success: false, message: 'Véhicule introuvable' });
    res.json({ success: true, message: 'Statut mis à jour', data: vehicule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.supprimerVehicule = async (req, res) => {
  try {
    const vehicule = await Vehicule.findById(req.params.id);
    if (!vehicule) {
      return res.status(404).json({ success: false, message: 'Véhicule introuvable' });
    }
    // ❌ Bloquer si loué
    if (vehicule.etat === 'LOUE') {
      return res.status(400).json({ success: false, message: '❌ Impossible de supprimer un véhicule actuellement loué' });
    }
    await vehicule.deleteOne();
    res.json({ success: true, message: 'Véhicule supprimé' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// PATCH — mettre à jour kilométrage
exports.mettreAJourKilometrage = async (req, res) => {
  try {
    const { kilometrage } = req.body;
    if (!kilometrage || kilometrage < 0) {
      return res.status(400).json({ success: false, message: 'Kilométrage invalide' });
    }

    const vehicule = await Vehicule.findById(req.params.id);
    if (!vehicule) {
      return res.status(404).json({ success: false, message: 'Véhicule introuvable' });
    }

    if (kilometrage < vehicule.kilometrage) {
      return res.status(400).json({
        success: false,
        message: `Le nouveau kilométrage (${kilometrage}) ne peut pas être inférieur à l'actuel (${vehicule.kilometrage})`
      });
    }

    vehicule.kilometrage = kilometrage;
    await vehicule.save();

    // Vérifier alerte maintenance
    const alerte = kilometrage >= 10000;

    res.json({
      success: true,
      message: 'Kilométrage mis à jour',
      alerte_maintenance: alerte,
      data: vehicule
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET — véhicules nécessitant maintenance
exports.alertesMaintenance = async (req, res) => {
  try {
    const vehicules = await Vehicule.find({ kilometrage: { $gte: 10000 } })
      .select('marque modele immatriculation kilometrage etat');
    res.json({ success: true, count: vehicules.length, data: vehicules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// POST — ajuster prix saisonnier pour tous les véhicules
exports.ajusterPrixSaisonnier = async (req, res) => {
  try {
    const { pourcentage } = req.body;
    if (!pourcentage || pourcentage <= 0 || pourcentage > 100) {
      return res.status(400).json({ success: false, message: 'Pourcentage invalide (1-100)' });
    }

    const vehicules = await Vehicule.find({ etat: { $ne: 'EN_MAINTENANCE' } });
    const multiplicateur = 1 + (pourcentage / 100);

    for (const v of vehicules) {
      if (!v.prix_original) v.prix_original = v.prix_par_jour;
      v.prix_par_jour = Math.round(v.prix_original * multiplicateur);
      v.ajustement_saisonnier = pourcentage;
      await v.save();
    }

    res.json({
      success: true,
      message: `Prix augmentés de ${pourcentage}% pour ${vehicules.length} véhicule(s)`,
      data: { vehicules_modifies: vehicules.length, pourcentage }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST — réinitialiser prix originaux
exports.reinitialiserPrix = async (req, res) => {
  try {
    const vehicules = await Vehicule.find({ prix_original: { $exists: true } });

    for (const v of vehicules) {
      v.prix_par_jour = v.prix_original;
      v.prix_original = undefined;
      v.ajustement_saisonnier = 0;
      await v.save();
    }

    res.json({
      success: true,
      message: `Prix réinitialisés pour ${vehicules.length} véhicule(s)`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


// PATCH — mettre en maintenance depuis alerte
exports.mettreEnMaintenanceDepuisAlerte = async (req, res) => {
  try {
    const vehicule = await Vehicule.findById(req.params.id);
    if (!vehicule) {
      return res.status(404).json({ success: false, message: 'Véhicule introuvable' });
    }
    if (vehicule.etat === 'LOUE') {
      return res.status(400).json({
        success: false,
        message: 'Impossible — véhicule actuellement loué'
      });
    }
    vehicule.etat = 'EN_MAINTENANCE';
    await vehicule.save();
    res.json({
      success: true,
      message: `${vehicule.marque} ${vehicule.modele} mis en maintenance`,
      data: vehicule
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};