// Service de calcul des prix — tout en backend

const MOIS_HAUTE_SAISON = [5, 6, 7]; // Juin, Juillet, Août

exports.calculerPrix = (vehicule, date_debut, date_fin, statut_client) => {
  const debut = new Date(date_debut);
  const fin   = new Date(date_fin);

  // Nombre de jours
  const jours = Math.ceil((fin - debut) / (1000 * 60 * 60 * 24));
  if (jours <= 0) throw new Error('Dates invalides');

  // Prix de base
  let prix = jours * vehicule.prix_par_jour;
  let majoration_saison  = 0;
  let reduction_fidelite = 0;

  // Haute saison +20%
  const mois = debut.getMonth();
  if (MOIS_HAUTE_SAISON.includes(mois)) {
    majoration_saison = prix * 0.20;
    prix += majoration_saison;
  }

  // Client fidèle -10%
  if (statut_client === 'FIDEL') {
    reduction_fidelite = prix * 0.10;
    prix -= reduction_fidelite;
  }

  return {
    jours,
    prix_base:          jours * vehicule.prix_par_jour,
    majoration_saison:  Math.round(majoration_saison * 100) / 100,
    reduction_fidelite: Math.round(reduction_fidelite * 100) / 100,
    prix_total:         Math.round(prix * 100) / 100
  };
};

exports.calculerPenalite = (vehicule, date_fin_prevue, date_retour_reelle) => {
  const prevue  = new Date(date_fin_prevue);
  const reelle  = new Date(date_retour_reelle);

  const jours_retard = Math.ceil((reelle - prevue) / (1000 * 60 * 60 * 24));

  if (jours_retard <= 0) return { jours_retard: 0, penalite: 0 };

  // Pénalité = jours de retard * prix_par_jour * 1.5
  const penalite = jours_retard * vehicule.prix_par_jour * 1.5;

  return {
    jours_retard,
    penalite: Math.round(penalite * 100) / 100
  };
};