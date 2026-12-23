import { useEffect, useRef, useState } from 'react';

export function useGyroscope(aoMover) {
  const [suportado, setSuportado] = useState(false);
  const callbackRef = useRef(aoMover);
  callbackRef.current = aoMover;

  useEffect(() => {
    if (!('DeviceOrientationEvent' in window)) return undefined;
    setSuportado(true);

    const handler = (evento) => {
      if (evento.gamma == null || evento.beta == null) return;
      if (callbackRef.current) {
        callbackRef.current({ gamma: evento.gamma, beta: evento.beta });
      }
    };

    window.addEventListener('deviceorientation', handler);
    return () => window.removeEventListener('deviceorientation', handler);
  }, []);

  return { suportado };
}
