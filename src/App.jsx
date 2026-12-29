import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from './layouts/PublicLayout.jsx';
import Landing from './pages/public/Landing/index.jsx';
import Login from './pages/auth/Login/index.jsx';
import Cadastro from './pages/auth/Cadastro/index.jsx';
import Tela from './pages/tela/index.jsx';
import Celular from './pages/celular/index.jsx';
import DigitarCodigo from './pages/celular/DigitarCodigo.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/tela" element={<Tela />} />
      <Route path="/c" element={<DigitarCodigo />} />
      <Route path="/c/:codigo" element={<Celular />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
