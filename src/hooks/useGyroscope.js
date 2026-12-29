import { useCallback, useEffect, useRef, useState } from 'react';
import { criarCalibrador, lerInclinacao, relativoAoCentro } from '../lib/movimento.js';

const INTERVALO_MS = 33; // cerca de 30 envios por segundo
const ESPERA_SENSOR_MS = 2500;

function anguloDaTela() {
  return window.screen.orientation?.angle ?? window.orientation ?? 0;
}

/**
 * Movimento do celular, calibrado.
 * estado: 'parado' | 'calibrando' | 'ativo' | 'bloqueado' | 'indisponivel'
 * aoMover recebe { x, y } em graus em relação ao centro.
 */
export function useGyroscope(aoMover) {
  const [estado, setEstado] = useState('parado');
  const aoMoverRef = useRef(aoMover);
  const centroRef = useRef(null);
  const calibradorRef = useRef(null);
  const ouvindo = estado === 'calibrando' || estado === 'ativo';

  useEffect(() => {
    aoMoverRef.current = aoMover;
  });

  const calibrar = useCallback(() => {
    centroRef.current = null;
    calibradorRef.current = criarCalibrador();
    setEstado('calibrando');
  }, []);

  // Precisa ser chamada dentro de um toque: o iPhone exige para pedir permissão.
  const ativar = useCallback(async () => {
    if (!('DeviceOrientationEvent' in window)) {
      setEstado('indisponivel');
      return;
    }
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        if ((await DeviceOrientationEvent.requestPermission()) !== 'granted') {
          setEstado('bloqueado');
          return;
        }
      } catch {
        setEstado('bloqueado');
        return;
      }
    }
    calibrar();
  }, [calibrar]);

  useEffect(() => {
    if (!ouvindo) return undefined;
    let ultimoEnvio = 0;
    // Sem leitura nenhuma: computador, ou navegador com o sensor desligado.
    const semSensor = setTimeout(() => setEstado('indisponivel'), ESPERA_SENSOR_MS);

    function ler(evento) {
      if (evento.beta == null || evento.gamma == null) return;
      clearTimeout(semSensor);
      const agora = performance.now();
      const leitura = lerInclinacao(evento.beta, evento.gamma, anguloDaTela());

      if (!centroRef.current) {
        centroRef.current = calibradorRef.current(leitura, agora);
        if (!centroRef.current) return;
        setEstado('ativo');
      }
      if (agora - ultimoEnvio < INTERVALO_MS) return;
      ultimoEnvio = agora;
      aoMoverRef.current?.(relativoAoCentro(leitura, centroRef.current));
    }

    window.addEventListener('deviceorientation', ler);
    return () => {
      clearTimeout(semSensor);
      window.removeEventListener('deviceorientation', ler);
    };
  }, [ouvindo]);

  return { estado, ativar, calibrar };
}
