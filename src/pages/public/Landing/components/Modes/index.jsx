import { useReveal } from '../../../../../hooks/useReveal.js';

export default function Modes() {
  const { ref, visivel } = useReveal();

  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div ref={ref} className={`reveal ${visivel ? 'reveal-visivel' : ''}`}>
        <p className="text-sm font-medium uppercase tracking-widest text-[#22d3ee]">Como funciona</p>
        <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
          Um gesto. Dois jeitos de usar o celular.
        </h2>
        <p className="mt-3 max-w-xl text-[#9aa6bd]">
          Você escolhe o modo na sala. O resto é inclinar o celular e ver a tela reagir.
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* Apresentação: visual de slides */}
          <article className="overflow-hidden rounded-3xl border border-[#1c2436] bg-[#0b0f1a] transition hover:border-[#22d3ee]/60">
            <div className="flex items-center justify-between border-b border-[#1c2436] px-6 py-4">
              <h3 className="text-lg font-semibold">Modo Apresentação</h3>
              <span className="rounded-full border border-[#1c2436] px-3 py-1 text-xs text-[#9aa6bd]">Slides</span>
            </div>
            <div className="p-6">
              <div className="relative mx-auto max-w-sm" aria-hidden>
                <div className="absolute inset-x-4 -top-2 h-full rotate-[-3deg] rounded-xl border border-[#1c2436] bg-[#0b0f1a]" />
                <div className="relative rounded-xl border border-[#2a3550] bg-[#05070d] p-4">
                  <p className="text-xs uppercase tracking-widest text-[#22d3ee]">Slide 2 de 3</p>
                  <p className="mt-2 text-base font-semibold leading-snug">Apresentação em tempo real</p>
                  <div className="mt-4 space-y-2">
                    <div className="h-2 w-3/4 rounded-full bg-[#2563eb]" />
                    <div className="h-2 w-1/2 rounded-full bg-[#1c2436]" />
                    <div className="h-2 w-2/3 rounded-full bg-[#1c2436]" />
                  </div>
                </div>
              </div>
              <ol className="mt-6 space-y-3 text-sm">
                <li className="flex gap-3"><span className="font-semibold text-[#22d3ee]">1.</span> Incline o celular para a direita.</li>
                <li className="flex gap-3"><span className="font-semibold text-[#22d3ee]">2.</span> O slide avança na tela grande.</li>
                <li className="flex gap-3"><span className="font-semibold text-[#22d3ee]">3.</span> Você volta a segurar o celular.</li>
              </ol>
            </div>
          </article>

          {/* Jogo: visual de inclinação */}
          <article className="overflow-hidden rounded-3xl border border-[#1c2436] bg-[#0b0f1a] transition hover:border-[#22d3ee]/60">
            <div className="flex items-center justify-between border-b border-[#1c2436] px-6 py-4">
              <h3 className="text-lg font-semibold">Modo Jogo</h3>
              <span className="rounded-full border border-[#1c2436] px-3 py-1 text-xs text-[#9aa6bd]">Giroscópio</span>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-6" aria-hidden>
                <div className="relative mx-auto flex h-32 w-32 shrink-0 items-center justify-center rounded-full border border-[#1c2436] bg-[#05070d]">
                  <div className="absolute inset-3 rounded-full border border-dashed border-[#1c2436]" />
                  <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="1.6" className="-rotate-[24deg]">
                    <path d="M12 2 L15 14 L12 11 L9 14 Z" fill="#2563eb" stroke="none" />
                    <path d="M12 2 L15 14 L12 11 L9 14 Z" />
                  </svg>
                  <span className="absolute bottom-3 text-[10px] uppercase tracking-widest text-[#9aa6bd]">-24°</span>
                </div>
                <p className="text-sm leading-relaxed text-[#9aa6bd]">
                  Incline para virar a nave. Toque na tela para atirar. O celular vira o manche.
                </p>
              </div>
              <ol className="mt-6 space-y-3 text-sm">
                <li className="flex gap-3"><span className="font-semibold text-[#22d3ee]">1.</span> Incline para virar a nave.</li>
                <li className="flex gap-3"><span className="font-semibold text-[#22d3ee]">2.</span> Toque para atirar.</li>
                <li className="flex gap-3"><span className="font-semibold text-[#22d3ee]">3.</span> A sala reage em tempo real.</li>
              </ol>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
