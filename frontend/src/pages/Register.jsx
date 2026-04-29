// src/pages/Register.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({
    nom: '',
    email: '',
    mot_de_passe: '',
    telephone: '',
    numero_permis: ''
  });
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    setChargement(true);
    try {
      // On force toujours CLIENT ici
      const res = await authService.register({ ...form, role: 'CLIENT' });
      login(res.data.token, res.data.data);
      navigate('/client/dashboard');
    } catch (err) {
      setErreur(err.response?.data?.message || "Erreur lors de l'inscription");
    } finally {
      setChargement(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-gray-900 rounded-2xl p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-white mb-2">Créer un compte</h1>
        <p className="text-gray-400 mb-6 text-sm">Inscription client</p>

        {erreur && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 rounded-lg p-3 mb-4 text-sm">
            {erreur}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-gray-400 text-sm block mb-1">Nom complet</label>
            <input type="text" name="nom" value={form.nom} onChange={handleChange} required
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Votre nom complet" />
          </div>

          <div>
            <label className="text-gray-400 text-sm block mb-1">Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} required
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="votre@email.com" />
          </div>

          <div>
            <label className="text-gray-400 text-sm block mb-1">Mot de passe</label>
            <input type="password" name="mot_de_passe" value={form.mot_de_passe} onChange={handleChange} required
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Minimum 6 caractères" />
          </div>

          <div>
            <label className="text-gray-400 text-sm block mb-1">Téléphone</label>
            <input type="tel" name="telephone" value={form.telephone} onChange={handleChange}
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="+212 6XX XXX XXX" />
          </div>

          <div>
            <label className="text-gray-400 text-sm block mb-1">N° Permis de conduire</label>
            <input type="text" name="numero_permis" value={form.numero_permis} onChange={handleChange}
              className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Numéro de permis" />
          </div>

          <button type="submit" disabled={chargement}
            className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-lg py-3 transition disabled:opacity-50">
            {chargement ? 'Inscription...' : "S'inscrire"}
          </button>
        </form>

        <p className="text-gray-500 text-sm text-center mt-6">
          Déjà un compte ?{' '}
          <Link to="/login" className="text-amber-500 hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}