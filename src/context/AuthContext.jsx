import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('controle_token'));

  function salvarToken(novoToken) {
    localStorage.setItem('controle_token', novoToken);
    setToken(novoToken);
  }

  function sair() {
    localStorage.removeItem('controle_token');
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ token, autenticado: Boolean(token), salvarToken, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  return contexto;
}
