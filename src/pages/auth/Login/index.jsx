import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../../lib/api.js';
import AuthShell from '../../../components/AuthShell/index.jsx';
import AuthField from '../../../components/AuthField/index.jsx';
import { useAuth } from '../../../context/AuthContext.jsx';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navegar = useNavigate();
  const { salvarToken } = useAuth();

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    setCarregando(true);
    try {
      const dados = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, senha }),
      });
      salvarToken(dados.token);
      navegar('/sala');
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  const formularioValido = email.trim().length > 0 && senha.length >= 6;

  return (
    <AuthShell
      titulo="Entrar"
      subtitulo="Acesse para controlar a tela com o celular."
    >
      {erro && (
        <p role="alert" className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {erro}
        </p>
      )}
      <form onSubmit={enviar} noValidate className="mt-6 space-y-5">
        <AuthField
          id="email"
          rotulo="E-mail"
          tipo="email"
          valor={email}
          aoMudar={(e) => setEmail(e.target.value)}
          autoComplete="email"
          inputMode="email"
          dica="Use o e-mail cadastrado na sua conta."
          desabilitado={carregando}
        />
        <AuthField
          id="senha"
          rotulo="Senha"
          tipo="password"
          valor={senha}
          aoMudar={(e) => setSenha(e.target.value)}
          autoComplete="current-password"
          dica="Mínimo de 6 caracteres."
          desabilitado={carregando}
        />
        <button
          type="submit"
          disabled={!formularioValido || carregando}
          className="h-12 w-full rounded-full bg-[#2563eb] text-base font-semibold text-white transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#22d3ee]/70 focus:ring-offset-2 focus:ring-offset-[#05070d] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {carregando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[#9aa6bd]">
        Não tem conta?{' '}
        <Link to="/cadastro" className="font-medium text-[#22d3ee] underline-offset-4 hover:underline">
          Criar conta
        </Link>
      </p>
    </AuthShell>
  );
}
