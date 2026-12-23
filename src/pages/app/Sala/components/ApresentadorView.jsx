const SLIDES = [
  { titulo: 'Seu celular vira o controle', texto: 'Incline o celular e a tela reage em tempo real.' },
  { titulo: 'Apresentação', texto: 'Incline para a direita para avançar os slides.' },
  { titulo: 'Jogo', texto: 'Incline para virar a nave. Toque para atirar.' },
];

export default function ApresentadorView({ modo, setModo, slide, inclinacao, tiros }) {
  const atual = SLIDES[slide % SLIDES.length];
  const angulo = Math.max(-30, Math.min(30, inclinacao));

  return (
    <div className="mt-8 rounded-2xl border border-[#1c2436] bg-[#0b0f1a] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#9aa6bd]">Você é o apresentador</p>
        <div className="flex gap-2" role="group" aria-label="Modo da sala">
          <button
            type="button"
            onClick={() => setModo('apresentacao')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${modo === 'apresentacao' ? 'bg-[#2563eb] text-white' : 'border border-[#1c2436] text-[#9aa6bd] hover:border-[#22d3ee]'}`}
          >
            Apresentação
          </button>
          <button
            type="button"
            onClick={() => setModo('jogo')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${modo === 'jogo' ? 'bg-[#2563eb] text-white' : 'border border-[#1c2436] text-[#9aa6bd] hover:border-[#22d3ee]'}`}
          >
            Jogo
          </button>
        </div>
      </div>

      {modo === 'apresentacao' ? (
        <div className="mt-6">
          <p className="text-xs uppercase tracking-widest text-[#22d3ee]">Slide {slide + 1} de {SLIDES.length}</p>
          <h2 className="mt-2 text-2xl font-bold leading-snug">{atual.titulo}</h2>
          <p className="mt-2 text-[#9aa6bd]">{atual.texto}</p>
          <div className="mt-6 space-y-2" aria-hidden>
            {SLIDES.map((_, i) => (
              <div key={i} className={`h-2 rounded-full ${i === slide ? 'w-full bg-[#2563eb]' : 'w-2/3 bg-[#1c2436]'}`} />
            ))}
          </div>
          <p className="mt-6 text-sm text-[#9aa6bd]">Inclinação recebida: {inclinacao.toFixed(1)}°</p>
        </div>
      ) : (
        <div className="mt-6 flex items-center gap-6">
          <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-full border border-[#1c2436] bg-[#05070d]" aria-hidden>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="1.6" style={{ transform: `rotate(${angulo}deg)` }}>
              <path d="M12 2 L15 14 L12 11 L9 14 Z" fill="#2563eb" stroke="none" />
              <path d="M12 2 L15 14 L12 11 L9 14 Z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold leading-snug">Nave espacial</h2>
            <p className="mt-2 text-[#9aa6bd]">Incline para virar a nave. Toque para atirar.</p>
            <p className="mt-4 text-sm">Inclinação: {inclinacao.toFixed(1)}° · Tiros: {tiros}</p>
          </div>
        </div>
      )}
    </div>
  );
}
