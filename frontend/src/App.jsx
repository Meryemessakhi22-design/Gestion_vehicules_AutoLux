import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Vehicules from './pages/Vehicules';
import MesReservations from './pages/MesReservations';
import GestionRetours from './pages/GestionRetours';
import ReservationsAgent from './pages/ReservationsAgent';
import GestionUsers from './pages/GestionUsers';
import AdminDashboard from './pages/AdminDashboard';
import ClientDashboard from './pages/ClientDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={
            <PrivateRoute roles={['ADMIN']}><AdminDashboard /></PrivateRoute>
          } />

          {/* Agent */}
          <Route path="/agent/dashboard" element={
            <PrivateRoute roles={['AGENT']}><AdminDashboard /></PrivateRoute>
          } />

          {/* Client */}
          <Route path="/client/dashboard" element={
            <PrivateRoute roles={['CLIENT']}><ClientDashboard /></PrivateRoute>
          } />

          {/* Véhicules */}
          <Route path="/vehicules" element={
            <PrivateRoute roles={['ADMIN', 'AGENT', 'CLIENT']}><Vehicules /></PrivateRoute>
          } />

          {/* Client */}
          <Route path="/mes-reservations" element={
            <PrivateRoute roles={['CLIENT']}><MesReservations /></PrivateRoute>
          } />

          {/* Admin + Agent */}
          <Route path="/retours" element={
            <PrivateRoute roles={['ADMIN', 'AGENT']}><GestionRetours /></PrivateRoute>
          } />
          <Route path="/reservations-agent" element={
            <PrivateRoute roles={['ADMIN', 'AGENT']}><ReservationsAgent /></PrivateRoute>
          } />

          {/* Admin seulement */}
          <Route path="/admin/users" element={
            <PrivateRoute roles={['ADMIN']}><GestionUsers /></PrivateRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}