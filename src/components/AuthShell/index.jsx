import { Link } from 'react-router-dom';

const RECURSOS = [
  { titulo: 'Incline para controlar', texto: 'O giroscópio do celular vira o controle da tela.' },
  { titulo: 'Salas em tempo real', texto: 'Apresentador e jogador conectados pela mesma sala.' },
];

export default function AuthShell({ titulo, subtitulo, children }) {
  return (
    <main className="min-h-screen bg-[#05070d] text-[#e8ecf4]">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
        {/* Painel da marca. Só aparece em telas grandes. */}
        <aside className="relative hidden overflow-hidden border-r border-[#1c2436] bg-[#0b0f1a] px-10 py-12 lg:flex lg:flex-col">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute inset-0 bg-[radial-gradient(700px_400px_at_20%_0%,rgba(37,99,235,0.35),transparent_70%)]" />
            <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:56px_56px]" />
          </div>
          <div className="relative">
            <Link to="/" className="text-xl font-bold tracking-tight">
              Controle<span className="text-[#22d3ee]">.</span>
            </Link>
            <p className="mt-2 text-sm text-[#9aa6bd]">Inclinar é controlar.</p>
          </div>

          <div className="relative mt-14 flex items-center gap-8">
            <div className="anim-flutuar-slow shrink-0 [perspective:1000px]">
              <div className="h-[380px] w-[190px] rotate-[-8deg] rounded-[2rem] border border-[#2a3550] bg-[#05070d] p-3 shadow-2xl">
                <div className="flex h-full flex-col overflow-hidden rounded-[1.6rem] bg-[#05070d] p-4">
                  <div className="mx-auto h-1.5 w-12 rounded-full bg-[#1c2436]" />
                  <p className="mt-6 text-[10px] font-medium uppercase tracking-widest text-[#22d3ee]">Sala ativa</p>
                  <p className="mt-2 text-lg font-bold leading-snug">Incline para avançar</p>
                  <div className="mt-6 space-y-2">
                    <div className="h-2 w-3/4 rounded-full bg-[#2563eb]" />
                    <div className="h-2 w-1/2 rounded-full bg-[#1c2436]" />
                    <div className="h-2 w-2/3 rounded-full bg-[#1c2436]" />
                  </div>
                  <p className="mt-auto text-[11px] text-[#9aa6bd]">giroscópio · tempo real</p>
                </div>
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-bold leading-tight">Seu celular vira o controle da tela.</h2>
              <ul className="mt-6 space-y-5">
                {RECURSOS.map((r) => (
                  <li key={r.titulo}>
                    <p className="font-medium">{r.titulo}</p>
                    <p className="mt-0.5 text-sm text-[#9aa6bd]">{r.texto}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="relative mt-auto text-sm text-[#9aa6bd]">
            Feito para apresentações e jogos, sem instalar nada no computador.
          </p>
        </aside>

        {/* Formulário */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link to="/" className="text-lg font-bold tracking-tight">
                Controle<span className="text-[#22d3ee]">.</span>
              </Link>
              <span className="text-xs uppercase tracking-widest text-[#9aa6bd]">Inclinar é controlar</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{titulo}</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#9aa6bd]">{subtitulo}</p>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
