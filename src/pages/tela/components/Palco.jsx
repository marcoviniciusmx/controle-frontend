import { useEffect, useRef } from 'react';
import { JOGADORES } from '../../../lib/jogadores.js';

const ALCANCE_GRAUS = 35; // inclinação que leva a nave até a borda
const RAPIDEZ = 14; // quanto maior, mais colada na mão; menor, mais suave

const limitar = (v) => Math.max(-1, Math.min(1, v));

/** Uma nave por celular. Prova o gesto: inclinar move a nave na hora. */
export default function Palco({ numeros, movimentos }) {
  const naves = useRef({});

  useEffect(() => {
    const posicoes = {};
    let anterior = performance.now();
    let quadro;

    function animar(agora) {
      const dt = Math.min(0.1, (agora - anterior) / 1000);
      anterior = agora;
      const mistura = 1 - Math.exp(-RAPIDEZ * dt);

      for (const [numero, elemento] of Object.entries(naves.current)) {
        if (!elemento) continue;
        const alvo = movimentos.current[numero] ?? { x: 0, y: 0 };
        const p = (posicoes[numero] ??= { x: 0, y: 0 });
        p.x += (limitar(alvo.x / ALCANCE_GRAUS) - p.x) * mistura;
        p.y += (limitar(alvo.y / ALCANCE_GRAUS) - p.y) * mistura;
        elemento.style.left = `${50 + p.x * 44}%`;
        elemento.style.top = `${50 + p.y * 38}%`;
        elemento.style.transform = `translate(-50%, -50%) rotate(${p.x * 40}deg)`;
      }
      quadro = requestAnimationFrame(animar);
    }

    quadro = requestAnimationFrame(animar);
    return () => cancelAnimationFrame(quadro);
  }, [movimentos]);

  const visiveis = numeros.length > 0 ? numeros : [1];

  return (
    <div className="relative mt-8 min-h-80 flex-1 overflow-hidden rounded-3xl bg-superficie" aria-hidden="true">
      {visiveis.map((numero) => (
        <svg
          key={numero}
          ref={(el) => {
            if (el) naves.current[numero] = el;
            else delete naves.current[numero];
          }}
          data-nave={numero}
          width="112"
          height="112"
          viewBox="0 0 24 24"
          className="absolute"
          style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
          fill={JOGADORES[numero].cor}
          opacity={numeros.length > 0 ? 1 : 0.35}
        >
          <path d="M12 2 21 21 12 17 3 21Z" />
        </svg>
      ))}
    </div>
  );
}
