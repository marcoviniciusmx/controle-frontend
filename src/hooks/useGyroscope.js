import { useEffect, useRef, useState } from 'react';

export function useGyroscope(aoMover) {
  const [suportado, setSuportado] = useState(false);
  const [precisaPermissao, setPrecisaPermissao] = useState(false);
  const callbackRef = useRef(aoMover);
  callbackRef.current = aoMover;
  const ultimoEnvioRef = useRef(0);

  useEffect(() => {
    if (!('DeviceOrientationEvent' in window)) return undefined;
    setSuportado(true);
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      setPrecisaPermissao(true);
    }

    const handler = (evento) => {
      if (evento.gamma == null || evento.beta == null) return;
      const agora = Date.now();
      if (agora - ultimoEnvioRef.current < 100) return;
      ultimoEnvioRef.current = agora;
      if (callbackRef.current) {
        callbackRef.current({ gamma: evento.gamma, beta: evento.beta });
      }
    };

    window.addEventListener('deviceorientation', handler);
    return () => window.removeEventListener('deviceorientation', handler);
  }, []);

  async function ativar() {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      const resultado = await DeviceOrientationEvent.requestPermission();
      if (resultado !== 'granted') return false;
    }
    setPrecisaPermissao(false);
    return true;
  }

  return { suportado, precisaPermissao, ativar };
}
