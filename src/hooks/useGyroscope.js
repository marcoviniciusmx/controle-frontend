import { useCallback, useEffect, useRef, useState } from 'react';
import { criarCalibrador, criarDetectorDePegada, lerInclinacao, relativoAoCentro } from '../lib/movimento.js';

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
  const detectorRef = useRef(null);
  const ouvindo = estado === 'calibrando' || estado === 'ativo';

  useEffect(() => {
    aoMoverRef.current = aoMover;
  });

  const calibrar = useCallback(() => {
    centroRef.current = null;
    calibradorRef.current = criarCalibrador();
    detectorRef.current = criarDetectorDePegada();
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
    let pegadaAnterior = null;
    // Sem leitura nenhuma: computador, ou navegador com o sensor desligado.
    const semSensor = setTimeout(() => setEstado('indisponivel'), ESPERA_SENSOR_MS);

    function ler(evento) {
      if (evento.beta == null || evento.gamma == null) return;
      clearTimeout(semSensor);
      const agora = performance.now();
      const pegada = detectorRef.current(evento.beta, evento.gamma, agora, anguloDaTela());
      const leitura = lerInclinacao(evento.beta, evento.gamma, pegada);

      // Virou o celular (em pé para deitado, por exemplo): acha um novo centro sozinho.
      if (pegadaAnterior !== null && pegada !== pegadaAnterior) {
        centroRef.current = null;
        calibradorRef.current = criarCalibrador({ duracaoMs: 300 });
        aoMoverRef.current?.({ x: 0, y: 0 });
      }
      pegadaAnterior = pegada;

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
