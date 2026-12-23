import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const [rolado, setRolado] = useState(false);

  useEffect(() => {
    const onScroll = () => setRolado(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors ${
        rolado ? 'border-[#1c2436] bg-[#05070d]/85 backdrop-blur' : 'border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="text-lg font-bold tracking-tight">
          Controle
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/login" className="text-[#9aa6bd] hover:text-white">
            Entrar
          </Link>
          <Link
            to="/cadastro"
            className="rounded-full bg-[#2563eb] px-4 py-2 font-medium text-white hover:bg-[#1d4ed8]"
          >
            Criar conta
          </Link>
        </nav>
      </div>
    </header>
  );
}
