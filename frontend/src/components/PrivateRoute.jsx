import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children, roles }) {
  const { utilisateur } = useAuth();
  if (!utilisateur) return <Navigate to="/login" />;
  if (roles && !roles.includes(utilisateur.role)) return <Navigate to="/login" />;
  return children;
}