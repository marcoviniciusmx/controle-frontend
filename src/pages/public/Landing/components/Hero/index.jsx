import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const SLIDES = [
  { titulo: 'Apresentação', texto: 'Incline para a direita e avance o slide.' },
  { titulo: 'Jogo', texto: 'Incline para virar a nave. Toque para atirar.' },
  { titulo: 'Sala', texto: 'Apresentador e jogador conectados em tempo real.' },
];

export default function Hero() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [slide, setSlide] = useState(0);
  const secaoRef = useRef(null);

  useEffect(() => {
    const el = secaoRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const mover = (e) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      setTilt({ x, y });
      setSlide(Math.min(SLIDES.length - 1, Math.max(0, Math.round((x + 1) / 2 * (SLIDES.length - 1)))));
    };
    const sair = () => { setTilt({ x: 0, y: 0 }); setSlide(0); };
    el.addEventListener('mousemove', mover);
    el.addEventListener('mouseleave', sair);
    return () => {
      el.removeEventListener('mousemove', mover);
      el.removeEventListener('mouseleave', sair);
    };
  }, []);

  const rotacao = `perspective(1200px) rotateY(${tilt.x * 10}deg) rotateX(${-tilt.y * 8}deg)`;

  return (
    <section ref={secaoRef} className="relative overflow-hidden bg-[#05070d] text-[#e8ecf4]">
      {/* Fundo cinematográfico: grade + brilhos */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_50%_-10%,rgba(37,99,235,0.35),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(500px_300px_at_85%_30%,rgba(34,211,238,0.15),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:56px_56px]" />
      </div>

      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 pt-20 pb-24 lg:grid-cols-2 lg:items-center lg:pt-28 lg:pb-32">
        <div>
          <p className="anim-entrada text-sm font-medium uppercase tracking-widest text-[#22d3ee]">
            Inclinar é controlar
          </p>
          <h1 className="anim-entrada mt-4 text-5xl font-bold leading-tight tracking-tight sm:text-6xl" style={{ animationDelay: '0.1s' }}>
            Seu celular vira o controle da tela.
          </h1>
          <p className="anim-entrada mt-5 max-w-xl text-lg text-[#9aa6bd]" style={{ animationDelay: '0.2s' }}>
            Apresentações e jogos respondem ao gesto do seu celular, em tempo real,
            via WebSocket e giroscópio.
          </p>
          <div className="anim-entrada mt-8 flex flex-wrap gap-3" style={{ animationDelay: '0.3s' }}>
            <Link to="/cadastro" className="rounded-full bg-[#2563eb] px-6 py-3 font-medium text-white transition hover:bg-[#1d4ed8]">
              Começar agora
            </Link>
            <Link to="/login" className="rounded-full border border-[#1c2436] px-6 py-3 font-medium text-[#e8ecf4] transition hover:border-[#22d3ee]">
              Já tenho conta
            </Link>
          </div>
        </div>

        {/* Demonstração cinematográfica do celular */}
        <div className="relative mx-auto w-full max-w-[320px] lg:justify-self-end">
          <div
            aria-hidden
            className="absolute -inset-8 rounded-full bg-[#2563eb]/25 blur-3xl"
            style={{ transform: `translate(${tilt.x * 12}px, ${tilt.y * 12}px)` }}
          />
          <div
            className="relative mx-auto h-[540px] w-[280px] rounded-[2.4rem] border border-[#2a3550] bg-[#0b0f1a] p-3 shadow-2xl transition-transform duration-200 ease-out will-change-transform"
            style={{ transform: rotacao }}
          >
            <div className="flex h-full flex-col overflow-hidden rounded-[1.9rem] bg-[#05070d] p-5">
              <div className="mx-auto h-1.5 w-16 rounded-full bg-[#1c2436]" />
              <p className="mt-8 text-xs font-medium uppercase tracking-widest text-[#22d3ee]">
                Sala ativa · WebSocket
              </p>
              <h2 className="mt-3 text-2xl font-bold leading-snug">{SLIDES[slide].titulo}</h2>
              <p className="mt-2 text-sm text-[#9aa6bd]">{SLIDES[slide].texto}</p>
              <div className="mt-8 space-y-2">
                {SLIDES.map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 rounded-full transition-all duration-300 ${i === slide ? 'bg-[#2563eb]' : 'bg-[#1c2436]'}`}
                    style={{ width: `${72 - i * 12}%` }}
                  />
                ))}
              </div>
              <p className="mt-auto text-xs text-[#9aa6bd]">
                Mova o mouse sobre a tela. O celular reage.
              </p>
            </div>
          </div>
          <div className="anim-flutuar-slow absolute -left-6 top-16 rounded-full border border-[#1c2436] bg-[#0b0f1a]/90 px-3 py-1.5 text-xs text-[#22d3ee] shadow-lg">
            giroscópio
          </div>
          <div className="anim-flutuar-slow absolute -right-4 bottom-24 rounded-full border border-[#1c2436] bg-[#0b0f1a]/90 px-3 py-1.5 text-xs text-[#22d3ee] shadow-lg" style={{ animationDelay: '1.2s' }}>
            tempo real
          </div>
        </div>
      </div>
    </section>
  );
}
