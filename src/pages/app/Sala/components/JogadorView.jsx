export default function JogadorView({ suportado, precisaPermissao, ativar, giro, conectado, enviar }) {
  const angulo = Math.max(-30, Math.min(30, giro.gamma || 0));

  return (
    <div className="mt-8 rounded-2xl border border-[#1c2436] bg-[#0b0f1a] p-6">
      <p className="text-sm text-[#9aa6bd]">Você é o jogador. Seu celular é o controle.</p>

      {precisaPermissao ? (
        <button
          type="button"
          onClick={ativar}
          className="mt-6 h-12 w-full rounded-full bg-[#2563eb] font-semibold text-white transition hover:bg-[#1d4ed8]"
        >
          Ativar giroscópio
        </button>
      ) : (
        <div className="mt-6 flex items-center gap-6">
          <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full border border-[#1c2436] bg-[#05070d]" aria-hidden>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="1.6" style={{ transform: `rotate(${angulo}deg)` }}>
              <path d="M12 2 L15 14 L12 11 L9 14 Z" fill="#2563eb" stroke="none" />
              <path d="M12 2 L15 14 L12 11 L9 14 Z" />
            </svg>
          </div>
          <div className="text-sm">
            <p>Giroscópio: {suportado ? 'disponível' : 'não detectado'}</p>
            <p className="mt-1">Gamma: {(giro.gamma || 0).toFixed(1)}°, beta: {(giro.beta || 0).toFixed(1)}°</p>
            <p className="mt-1">Conexão: {conectado ? 'conectado' : 'desconectado'}</p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => enviar('toque', { acao: 'atirar' })}
        disabled={!conectado}
        className="mt-6 h-14 w-full rounded-full bg-[#2563eb] text-base font-semibold text-white transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Atirar (toque)
      </button>
      <p className="mt-3 text-center text-sm text-[#9aa6bd]">Incline o celular para virar. Toque no botão para atirar.</p>
    </div>
  );
}
