export function BotaoGrande({ secundario = false, ...props }) {
  return (
    <button
      type="button"
      className={`min-h-24 w-full rounded-2xl px-6 text-2xl font-bold transition active:scale-[0.98] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-claro disabled:opacity-50 ${
        secundario ? 'bg-elevada text-claro' : 'bg-claro text-carvao'
      }`}
      {...props}
    />
  );
}

/** Tela cheia do celular: um recado no meio e a ação ao alcance do polegar. */
export function Mensagem({ topo, simbolo, titulo, texto, children }) {
  return (
    <main className="flex min-h-dvh touch-manipulation select-none flex-col bg-carvao px-6 pb-8 pt-10 text-center text-claro">
      <p className="min-h-6 font-semibold text-apoio">{topo}</p>
      <div className="flex flex-1 flex-col items-center justify-center py-6" role="status">
        {simbolo}
        <h1 className="mt-8 text-3xl font-bold">{titulo}</h1>
        <p className="mt-3 max-w-xs text-lg text-apoio">{texto}</p>
      </div>
      {children}
    </main>
  );
}
