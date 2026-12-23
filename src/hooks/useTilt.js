import { useEffect, useRef, useState } from 'react';

export function useTilt(max = 12) {
  const ref = useRef(null);
  const [estilo, setEstilo] = useState({});

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const mover = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      setEstilo({
        transform: `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`,
      });
    };
    const sair = () => setEstilo({ transform: 'perspective(900px) rotateY(0deg) rotateX(0deg)' });
    el.addEventListener('mousemove', mover);
    el.addEventListener('mouseleave', sair);
    return () => {
      el.removeEventListener('mousemove', mover);
      el.removeEventListener('mouseleave', sair);
    };
  }, [max]);

  return { ref, estilo };
}
