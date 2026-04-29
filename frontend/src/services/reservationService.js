import api from './api';

export const reservationService = {
  creer:          (data) => api.post('/reservations', data),
  mesReservations:()     => api.get('/reservations/mes-reservations'),
  toutes:         ()     => api.get('/reservations'),
  annuler:        (id)   => api.patch(`/reservations/${id}/annuler`),
};