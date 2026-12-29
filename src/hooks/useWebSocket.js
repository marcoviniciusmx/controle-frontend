import { useCallback, useEffect, useRef, useState } from 'react';

// Em produção a API fica em outro endereço (VITE_WS_URL).
// Em desenvolvimento, o Vite repassa /ws para a API local.
function enderecoPadrao() {
  if (import.meta.env.VITE_WS_URL) return import.meta.env.VITE_WS_URL;
  const protocolo = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${protocolo}://${window.location.host}/ws`;
}

const ESPERA_INICIAL_MS = 500;
const ESPERA_MAXIMA_MS = 5000;

// 4002: aberta em outra aba. 4004: sala encerrada. Reconectar não resolve.
const FECHAMENTOS_DEFINITIVOS = [4002, 4004];

/**
 * Conexão que se refaz sozinha.
 * aoAbrir roda a cada conexão (inclusive nas reconexões) e recebe `enviar`.
 */
export function useWebSocket({ ativo = true, aoAbrir, aoReceber, aoEncerrar }) {
  const [conectado, setConectado] = useState(false);
  const socketRef = useRef(null);
  const callbacks = useRef({});

  useEffect(() => {
    callbacks.current = { aoAbrir, aoReceber, aoEncerrar };
  });

  const enviar = useCallback((tipo, dados = {}) => {
    const socket = socketRef.current;
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ tipo, dados }));
  }, []);

  useEffect(() => {
    if (!ativo) return undefined;
    let desmontado = false;
    let tentativas = 0;
    let espera;

    function conectar() {
      const socket = new WebSocket(enderecoPadrao());
      socketRef.current = socket;

      socket.addEventListener('open', () => {
        if (desmontado) return;
        tentativas = 0;
        setConectado(true);
        callbacks.current.aoAbrir?.(enviar);
      });

      socket.addEventListener('message', (evento) => {
        if (desmontado) return;
        let mensagem;
        try {
          mensagem = JSON.parse(evento.data);
        } catch {
          return;
        }
        callbacks.current.aoReceber?.(mensagem.tipo, mensagem.dados ?? {}, enviar);
      });

      socket.addEventListener('close', (evento) => {
        if (desmontado) return;
        setConectado(false);
        if (FECHAMENTOS_DEFINITIVOS.includes(evento.code)) {
          callbacks.current.aoEncerrar?.(evento.code);
          return;
        }
        espera = setTimeout(conectar, Math.min(ESPERA_INICIAL_MS * 2 ** tentativas, ESPERA_MAXIMA_MS));
        tentativas += 1;
      });
    }

    conectar();
    return () => {
      desmontado = true;
      clearTimeout(espera);
      socketRef.current?.close();
      setConectado(false);
    };
  }, [ativo, enviar]);

  return { conectado, enviar };
}
