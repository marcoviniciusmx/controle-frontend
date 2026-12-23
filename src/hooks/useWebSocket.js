import { useEffect, useRef, useState } from 'react';

export function useWebSocket(url, aoReceber) {
  const [conectado, setConectado] = useState(false);
  const socketRef = useRef(null);
  const callbackRef = useRef(aoReceber);
  callbackRef.current = aoReceber;

  useEffect(() => {
    if (!url) return undefined;
    const socket = new WebSocket(url);
    socketRef.current = socket;

    socket.addEventListener('open', () => setConectado(true));
    socket.addEventListener('close', () => setConectado(false));
    socket.addEventListener('message', (evento) => {
      try {
        const dados = JSON.parse(evento.data);
        if (callbackRef.current) callbackRef.current(dados);
      } catch {
        // ignora mensagens inválidas
      }
    });

    return () => socket.close();
  }, [url]);

  const enviar = (tipo, dados = {}) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ tipo, ...dados }));
    }
  };

  return { conectado, enviar };
}
