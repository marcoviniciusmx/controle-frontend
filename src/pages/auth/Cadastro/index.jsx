import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../../lib/api.js';
import AuthShell from '../../../components/AuthShell/index.jsx';
import AuthField from '../../../components/AuthField/index.jsx';

export default function Cadastro() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navegar = useNavigate();

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    setOk('');
    setCarregando(true);
    try {
      await apiFetch('/api/auth/cadastro', {
        method: 'POST',
        body: JSON.stringify({ nome, email, senha }),
      });
      setOk('Conta criada. Faça login para entrar.');
      setTimeout(() => navegar('/login'), 1200);
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  const formularioValido =
    nome.trim().length >= 2 && email.trim().length > 0 && senha.length >= 8;

  return (
    <AuthShell
      titulo="Criar conta"
      subtitulo="Comece a controlar com o celular. Leva menos de um minuto."
    >
      {erro && (
        <p role="alert" className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {erro}
        </p>
      )}
      {ok && (
        <p role="status" className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {ok}
        </p>
      )}
      <form onSubmit={enviar} noValidate className="mt-6 space-y-5">
        <AuthField
          id="nome"
          rotulo="Nome"
          valor={nome}
          aoMudar={(e) => setNome(e.target.value)}
          autoComplete="name"
          dica="Como você quer ser chamado na sala."
          desabilitado={carregando}
        />
        <AuthField
          id="email"
          rotulo="E-mail"
          tipo="email"
          valor={email}
          aoMudar={(e) => setEmail(e.target.value)}
          autoComplete="email"
          inputMode="email"
          dica="Usado para entrar e recuperar a senha."
          desabilitado={carregando}
        />
        <AuthField
          id="senha"
          rotulo="Senha"
          tipo="password"
          valor={senha}
          aoMudar={(e) => setSenha(e.target.value)}
          autoComplete="new-password"
          dica="Mínimo de 8 caracteres. Use algo que só você saiba."
          desabilitado={carregando}
        />
        <button
          type="submit"
          disabled={!formularioValido || carregando}
          className="h-12 w-full rounded-full bg-[#2563eb] text-base font-semibold text-white transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#22d3ee]/70 focus:ring-offset-2 focus:ring-offset-[#05070d] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {carregando ? 'Criando…' : 'Criar conta'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[#9aa6bd]">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-[#22d3ee] underline-offset-4 hover:underline">
          Entrar
        </Link>
      </p>
    </AuthShell>
  );
}
