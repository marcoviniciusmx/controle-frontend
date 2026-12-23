import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWebSocket } from '../../../hooks/useWebSocket.js';
import { useGyroscope } from '../../../hooks/useGyroscope.js';
import { useAuth } from '../../../context/AuthContext.jsx';

export default function Sala() {
  const [codigo, setCodigo] = useState('');
  const [papel, setPapel] = useState('apresentador');
  const [entrou, setEntrou] = useState(false);
  const [status, setStatus] = useState('Aguardando conexão…');
  const [giro, setGiro] = useState({ gamma: 0, beta: 0 });
  const navegar = useNavigate();
  const { token, autenticado } = useAuth();
  const papelRef = useRef(papel);
  papelRef.current = papel;
  const codigoRef = useRef(codigo);
  codigoRef.current = codigo;

  const url = entrou
    ? `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws?token=${token || ''}`
    : null;

  const { conectado, enviar } = useWebSocket(url, (msg) => {
    if (msg.tipo === 'sala-pronta') setStatus('Conectado à sala.');
    if (msg.tipo === 'giroscopio') setGiro(msg.dados || { gamma: 0, beta: 0 });
    if (msg.tipo === 'toque') setStatus(`Toque recebido: ${msg.dados?.acao || ''}`);
  });

  useEffect(() => {
    if (entrou && conectado) {
      enviar('entrar-sala', { codigo: codigoRef.current, papel: papelRef.current });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entrou, conectado]);

  const { suportado } = useGyroscope((dados) => {
    setGiro(dados);
    if (entrou && conectado) enviar('giroscopio', dados);
  });

  useEffect(() => {
    if (!autenticado) navegar('/login');
  }, [autenticado, navegar]);

  function entrar(evento) {
    evento.preventDefault();
    if (!codigo.trim()) return;
    setEntrou(true);
    setStatus('Conectando…');
  }

  return (
    <main className="min-h-screen bg-[#05070d] px-6 py-10 text-[#e8ecf4]">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="text-sm text-[#9aa6bd] hover:text-[#22d3ee]">
          ← Voltar para a tela inicial
        </Link>
        <h1 className="mt-4 text-3xl font-bold">Sala de Controle</h1>
        <p className="mt-2 text-[#9aa6bd]">
          Entre com um código e escolha seu papel. O giroscópio envia os dados em tempo real.
        </p>

        {!entrou ? (
          <form onSubmit={entrar} className="mt-8 space-y-4 rounded-2xl border border-[#1c2436] bg-[#0b0f1a] p-6">
            <label className="block text-sm">
              Código da sala
              <input
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ex.: TILT-2026"
                className="mt-1 w-full rounded-lg border border-[#1c2436] bg-[#05070d] px-3 py-2 outline-none focus:border-[#22d3ee]"
              />
            </label>
            <fieldset className="text-sm">
              <legend className="mb-2 font-medium">Papel</legend>
              <label className="mr-4">
                <input type="radio" checked={papel === 'apresentador'} onChange={() => setPapel('apresentador')} /> Apresentador
              </label>
              <label>
                <input type="radio" checked={papel === 'jogador'} onChange={() => setPapel('jogador')} /> Jogador
              </label>
            </fieldset>
            <button
              type="submit"
              disabled={!codigo.trim()}
              className="w-full rounded-full bg-[#2563eb] py-2.5 font-medium text-white transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Entrar na sala
            </button>
          </form>
        ) : (
          <div className="mt-8 rounded-2xl border border-[#1c2436] bg-[#0b0f1a] p-6">
            <p className="text-sm text-[#9aa6bd]">Status: {status}</p>
            <p className="mt-1 text-sm">
              Conexão: {conectado ? 'conectado' : 'desconectado'} · Papel: {papel}
            </p>
            <p className="mt-4 text-sm">
              Giroscópio: {suportado ? 'disponível' : 'não detectado'}. Gamma: {giro.gamma.toFixed(1)}°, beta: {giro.beta.toFixed(1)}°
            </p>
            <button
              onClick={() => setEntrou(false)}
              className="mt-6 rounded-full border border-[#1c2436] px-5 py-2 text-sm hover:border-[#22d3ee]"
            >
              Trocar de sala
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
