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
    // Bloquer si loué
    if (vehicule.etat === 'LOUE') {
      return res.status(400).json({ success: false, message: ' Impossible de supprimer un véhicule actuellement loué' });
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
    const pct = Number(pourcentage);

    if (!pct || pct <= 0 || pct > 200) {
      return res.status(400).json({
        success: false,
        message: 'Pourcentage invalide (entre 1 et 200)'
      });
    }

    // Récupérer tous les véhicules
    const vehicules = await Vehicule.find({});
    console.log('Véhicules trouvés:', vehicules.length);

    if (vehicules.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Aucun véhicule trouvé'
      });
    }

    const multiplicateur = 1 + (pct / 100);
    let modifies = 0;

    for (const v of vehicules) {
     
      const prixOriginal = v.prix_original && v.prix_original > 0
        ? v.prix_original
        : v.prix_par_jour;

      const nouveauPrix = Math.round(prixOriginal * multiplicateur);

      console.log(`${v.marque} ${v.modele}: ${v.prix_par_jour} → ${nouveauPrix} MAD`);

    
      await Vehicule.findByIdAndUpdate(
        v._id,
        {
          $set: {
            prix_par_jour: nouveauPrix,
            prix_original: prixOriginal,
            ajustement_saisonnier: pct
          }
        },
        { new: true }
      );

      modifies++;
    }

    console.log('Total modifiés:', modifies);

    res.json({
      success: true,
      message: `Prix augmentés de ${pct}% pour ${modifies} véhicule(s)`,
      data: { vehicules_modifies: modifies, pourcentage: pct }
    });

  } catch (error) {
    console.error('Erreur:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// POST — réinitialiser prix originaux
exports.reinitialiserPrix = async (req, res) => {
  try {
    const vehicules = await Vehicule.find({
      prix_original: { $exists: true, $gt: 0 }
    });

    console.log('Véhicules à réinitialiser:', vehicules.length);

    if (vehicules.length === 0) {
      return res.json({
        success: true,
        message: 'Aucun ajustement actif à réinitialiser'
      });
    }

    for (const v of vehicules) {
      await Vehicule.findByIdAndUpdate(
        v._id,
        {
          $set: {
            prix_par_jour: v.prix_original,
            ajustement_saisonnier: 0
          },
          $unset: { prix_original: '' }
        }
      );
    }

    res.json({
      success: true,
      message: `Prix réinitialisés pour ${vehicules.length} véhicule(s)`
    });

  } catch (error) {
    console.error('Erreur réinitialiser:', error);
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


// GET — véhicules nécessitant maintenance
exports.alertesMaintenance = async (req, res) => {
  try {
    const vehicules = await Vehicule.find({
      kilometrage: { $gte: 10000 },
      etat: { $ne: 'EN_MAINTENANCE' }  // evite qui est deja en maintenace 
    }).select('marque modele immatriculation kilometrage etat');

    res.json({ success: true, count: vehicules.length, data: vehicules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


exports.mettreAJourKilometrage = async (req, res) => {
  try {
    const { kilometrage } = req.body;

    if (kilometrage === undefined || kilometrage === null) {
      return res.status(400).json({ success: false, message: 'Kilométrage requis' });
    }

    if (Number(kilometrage) < 0) {
      return res.status(400).json({ success: false, message: 'Kilométrage invalide' });
    }

    const vehicule = await Vehicule.findById(req.params.id);
    if (!vehicule) {
      return res.status(404).json({ success: false, message: 'Véhicule introuvable' });
    }

    if (Number(kilometrage) < vehicule.kilometrage) {
      return res.status(400).json({
        success: false,
        message: `Le kilométrage ne peut pas être inférieur à ${vehicule.kilometrage} km`
      });
    }

    vehicule.kilometrage = Number(kilometrage);
    await vehicule.save();

    const alerte_maintenance = vehicule.kilometrage >= 10000;

    res.json({
      success: true,
      message: 'Kilométrage mis à jour',
      alerte_maintenance,
      data: vehicule
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};