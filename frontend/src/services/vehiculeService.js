import api from './api';

export const vehiculeService = {
  getTous:       (params) => api.get('/vehicules', { params }),
  getUn:         (id)     => api.get(`/vehicules/${id}`),
  ajouter:       (data)   => api.post('/vehicules', data),
  modifier:      (id, data) => api.put(`/vehicules/${id}`, data),
  changerStatut: (id, etat) => api.patch(`/vehicules/${id}/statut`, { etat }),
  supprimer:     (id)     => api.delete(`/vehicules/${id}`),
};

