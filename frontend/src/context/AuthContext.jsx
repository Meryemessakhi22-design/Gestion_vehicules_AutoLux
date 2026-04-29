import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(
    () => JSON.parse(localStorage.getItem('utilisateur'))
  );

  const login = (token, data) => {
    localStorage.setItem('token', token);
    localStorage.setItem('utilisateur', JSON.stringify(data));
    setUtilisateur(data);
  };

  const deconnecter = () => {
    localStorage.clear();
    setUtilisateur(null);
  };

  return (
    <AuthContext.Provider value={{ utilisateur, login, deconnecter }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);