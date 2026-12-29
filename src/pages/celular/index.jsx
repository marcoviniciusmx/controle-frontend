import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useWebSocket } from '../../hooks/useWebSocket.js';
import { useGyroscope } from '../../hooks/useGyroscope.js';
import { useTelaAcesa } from '../../hooks/useTelaAcesa.js';
import { JOGADORES } from '../../lib/jogadores.js';
import Forma from '../../components/Forma/index.jsx';
import { BotaoGrande, Mensagem } from './components/Blocos.jsx';

const PROBLEMAS = {
  'sala-cheia': {
    titulo: 'A sala está cheia',
    texto: 'Quatro jogadores já entraram.',
    acao: 'Tentar de novo',
  },
  'sala-inexistente': {
    titulo: 'Não encontramos esta sala',
    texto: 'Confira o código que aparece na tela do computador.',
    acao: 'Digitar código',
  },
  'sala-encerrada': {
    titulo: 'Esta sala foi encerrada',
    texto: 'Aponte a câmera para um novo código.',
    acao: 'Digitar código',
  },
  substituido: {
    titulo: 'Controle aberto em outra aba',
    texto: 'Você pode fechar esta.',
    acao: null,
  },
};

export default function Celular() {
  const { codigo } = useParams();
  const navegar = useNavigate();
  const guardado = `controle_vaga_${codigo.toUpperCase()}`;

  const [vaga, setVaga] = useState(null); // { codigo, numero }
  const [telaConectada, setTelaConectada] = useState(true);
  const [problema, setProblema] = useState(null);
  const marcador = useRef(null);
  const diagnostico = useRef(null);

  const { conectado, enviar } = useWebSocket({
    ativo: !problema,
    aoAbrir(enviarAgora) {
      const chave = sessionStorage.getItem(guardado) ?? undefined;
      enviarAgora('entrar', { codigo, chave });
    },
    aoReceber(tipo, dados) {
      if (tipo === 'entrou') {
        sessionStorage.setItem(guardado, dados.chave);
        setVaga({ codigo: dados.codigo, numero: dados.numero });
        setTelaConectada(dados.telaConectada);
      }
      if (tipo === 'tela-caiu') setTelaConectada(false);
      if (tipo === 'tela-voltou') setTelaConectada(true);
      if (tipo === 'erro') {
        sessionStorage.removeItem(guardado);
        // Depois de já ter jogado, "não existe" significa que a sala acabou.
        setProblema(vaga && dados.codigo === 'sala-inexistente' ? 'sala-encerrada' : dados.codigo);
      }
    },
    aoEncerrar(codigoFechamento) {
      setProblema((atual) => atual ?? (codigoFechamento === 4002 ? 'substituido' : 'sala-encerrada'));
    },
  });

  const { estado, ativar, calibrar } = useGyroscope((movimento, pegada) => {
    enviar('movimento', movimento);
    if (diagnostico.current && pegada !== undefined) {
      const vertical = movimento.y < -5 ? 'subindo' : movimento.y > 5 ? 'descendo' : 'no meio';
      const horizontal = movimento.x < -5 ? 'esquerda' : movimento.x > 5 ? 'direita' : 'centro';
      diagnostico.current.textContent = `${pegada === 0 ? 'Em pé' : 'Deitado'}, ${vertical}, ${horizontal}`;
    }
    if (marcador.current) {
      const x = Math.max(-1, Math.min(1, movimento.x / 35));
      marcador.current.style.left = `${50 + x * 42}%`;
    }
  });

  useTelaAcesa(estado === 'ativo');

  useEffect(() => {
    document.title = 'Controle';
  }, []);

  if (problema) {
    const { titulo, texto, acao } = PROBLEMAS[problema] ?? PROBLEMAS['sala-encerrada'];
    return (
      <Mensagem titulo={titulo} texto={texto}>
        {acao && (
          <BotaoGrande onClick={() => (problema === 'sala-cheia' ? setProblema(null) : navegar('/c'))}>
            {acao}
          </BotaoGrande>
        )}
      </Mensagem>
    );
  }

  if (!vaga) return <Mensagem titulo="Conectando..." texto="Fique com esta tela aberta." />;
  if (!conectado) return <Mensagem titulo="Reconectando..." texto="Fique com esta tela aberta." />;
  if (!telaConectada) {
    return <Mensagem titulo="Esperando o computador" texto="A tela perdeu a conexão e já está voltando." />;
  }

  const jogador = JOGADORES[vaga.numero];

  if (estado === 'bloqueado') {
    return (
      <Mensagem
        titulo="O movimento está bloqueado"
        texto="Feche esta aba, aponte a câmera de novo e toque em Permitir quando o celular perguntar."
      >
        <BotaoGrande onClick={ativar}>Tentar de novo</BotaoGrande>
      </Mensagem>
    );
  }

  if (estado === 'indisponivel') {
    return (
      <Mensagem
        titulo="Não sentimos o movimento"
        texto="Este aparelho ou navegador não informa a inclinação. Tente no Chrome ou no Safari."
      >
        <BotaoGrande onClick={ativar}>Tentar de novo</BotaoGrande>
      </Mensagem>
    );
  }

  if (estado === 'parado') {
    return (
      <Mensagem
        topo={`Sala ${vaga.codigo}`}
        simbolo={<Forma forma={jogador.forma} cor={jogador.cor} tamanho={160} />}
        titulo="Você está conectado"
        texto={`Você é o ${jogador.nome}. Falta só liberar o movimento do celular.`}
      >
        <BotaoGrande onClick={ativar}>Ativar movimento</BotaoGrande>
      </Mensagem>
    );
  }

  return (
    <Mensagem
      topo={jogador.nome}
      simbolo={<Forma forma={jogador.forma} cor={jogador.cor} tamanho={96} />}
      titulo={estado === 'calibrando' ? 'Segure o celular parado' : 'Incline o celular'}
      texto={estado === 'calibrando' ? 'De um jeito confortável, só por um instante.' : 'Olhe para a tela grande.'}
    >
      <div className="relative mb-6 h-12 w-full rounded-full bg-elevada" aria-hidden="true">
        <span className="absolute left-1/2 top-3 h-6 w-0.5 bg-apoio" />
        <span
          ref={marcador}
          className="absolute left-1/2 top-2 size-8 -translate-x-1/2 rounded-full"
          style={{ backgroundColor: jogador.cor }}
        />
      </div>
      <BotaoGrande secundario onClick={calibrar} disabled={estado === 'calibrando'}>
        Recentralizar
      </BotaoGrande>
      {/* Fase de testes: ajuda a relatar o que o celular entendeu. Remover na etapa 3. */}
      <p className="mt-4 text-sm text-apoio">
        <span ref={diagnostico}>Em pé</span> (versão {__VERSAO__})
      </p>
    </Mensagem>
  );
}
