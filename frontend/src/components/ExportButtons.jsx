import api from '../services/api';

const telecharger = async (url, nomFichier) => {
  try {
    const res = await api.get(url, { responseType: 'blob' });
    const blob = new Blob([res.data]);
    const link = document.createElement('a');
    link.href   = URL.createObjectURL(blob);
    link.download = nomFichier;
    link.click();
    URL.revokeObjectURL(link.href);
  } catch (err) {
    alert('Erreur lors de l\'export');
  }
};

export default function ExportButtons({ type = 'all' }) {
  const boutons = {
    clients:      { label: 'Clients',       icon: '👥', fichier: 'clients.csv',      url: '/export/csv/clients' },
    vehicules:    { label: 'Véhicules',     icon: '🚗', fichier: 'vehicules.csv',    url: '/export/csv/vehicules' },
    reservations: { label: 'Réservations',  icon: '📋', fichier: 'reservations.csv', url: '/export/csv/reservations' },
    historique:   { label: 'Historique',    icon: '📚', fichier: 'historique.csv',   url: '/export/csv/historique' },
  };

  const liste = type === 'all'
    ? Object.entries(boutons)
    : [[type, boutons[type]]].filter(([k]) => boutons[k]);

  return (
    <div className="flex gap-2 flex-wrap">
      {liste.map(([key, b]) => (
        <button key={key}
          onClick={() => telecharger(b.url, b.fichier)}
          className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 px-3 py-2 rounded-lg text-xs transition">
          <span>{b.icon}</span>
          <span>CSV {b.label}</span>
          <span className="text-gray-500">↓</span>
        </button>
      ))}
    </div>
  );
}