import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWebSocket } from '../../hooks/useWebSocket.js';
import { JOGADORES } from '../../lib/jogadores.js';
import Forma from '../../components/Forma/index.jsx';
import CodigoQr from './components/CodigoQr.jsx';
import Palco from './components/Palco.jsx';

const GUARDADO = 'controle_sala';

function lerSalaGuardada() {
  try {
    return JSON.parse(sessionStorage.getItem(GUARDADO));
  } catch {
    return null;
  }
}

export default function Tela() {
  const [sala, setSala] = useState(null);
  const [jogadores, setJogadores] = useState({}); // numero -> { conectado }
  const [aviso, setAviso] = useState(null);
  // Fora do estado: chegam 30 vezes por segundo e só o palco precisa delas.
  const movimentos = useRef({});

  useEffect(() => {
    document.title = 'Controle: conecte seu celular';
  }, []);

  const marcar = (numero, conectado) => setJogadores((atual) => ({ ...atual, [numero]: { conectado } }));

  const { conectado } = useWebSocket({
    aoAbrir(enviar) {
      const guardada = lerSalaGuardada();
      if (guardada) enviar('retomar-sala', guardada);
      else enviar('criar-sala');
    },
    aoReceber(tipo, dados, enviar) {
      switch (tipo) {
        case 'sala-pronta':
          sessionStorage.setItem(GUARDADO, JSON.stringify({ codigo: dados.codigo, segredo: dados.segredo }));
          setSala(dados.codigo);
          setAviso(null);
          setJogadores(Object.fromEntries(dados.jogadores.map((j) => [j.numero, { conectado: j.conectado }])));
          break;
        case 'erro':
          if (dados.codigo === 'sala-inexistente') {
            sessionStorage.removeItem(GUARDADO);
            enviar('criar-sala');
          } else {
            setAviso('Muita gente usando agora. Tente de novo em alguns minutos.');
          }
          break;
        case 'movimento':
          movimentos.current[dados.numero] = dados;
          break;
        case 'jogador-entrou':
          marcar(dados.numero, true);
          break;
        case 'jogador-caiu':
          marcar(dados.numero, false);
          delete movimentos.current[dados.numero];
          break;
        case 'jogador-saiu':
          setJogadores(({ [dados.numero]: _, ...resto }) => resto);
          break;
        default:
      }
    },
    aoEncerrar() {
      setAviso('Esta sala foi aberta em outra aba.');
    },
  });

  const numeros = Object.keys(jogadores).map(Number);
  const temCelular = numeros.length > 0;

  return (
    <main className="flex min-h-dvh flex-col bg-carvao text-claro">
      <header className="flex items-center justify-between gap-4 px-6 py-6 lg:px-12">
        <Link to="/" className="text-2xl font-bold">
          Controle
        </Link>
        <ul className="flex flex-wrap gap-2" aria-live="polite">
          {numeros.map((numero) => {
            const { nome, cor, forma } = JOGADORES[numero];
            return (
              <li
                key={numero}
                className="flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold text-carvao"
                style={{ backgroundColor: cor, opacity: jogadores[numero].conectado ? 1 : 0.5 }}
              >
                <Forma forma={forma} tamanho={12} />
                {nome}
                {!jogadores[numero].conectado && ', reconectando'}
              </li>
            );
          })}
        </ul>
      </header>

      {aviso ? (
        <p role="alert" className="m-auto max-w-lg px-6 text-center text-3xl font-bold">
          {aviso}
        </p>
      ) : (
        <div className="flex flex-1 flex-col gap-10 px-6 pb-10 lg:flex-row lg:items-stretch lg:px-12">
          <section className="flex flex-1 flex-col">
            <h1 className="text-5xl font-extrabold tracking-tight lg:text-7xl">
              {temCelular ? 'Agora incline o celular.' : 'Seu celular é o controle.'}
            </h1>
            <p className="mt-4 text-xl text-apoio">
              {temCelular
                ? 'A nave acompanha a sua mão.'
                : 'Aponte a câmera para o código e incline o celular.'}
            </p>
            <Palco numeros={numeros} movimentos={movimentos} />
          </section>
          <CodigoQr codigo={sala} conectado={conectado} compacto={temCelular} />
        </div>
      )}
    </main>
  );
}
