import { useId, useState } from 'react';

export default function AuthField({
  id,
  rotulo,
  tipo = 'text',
  valor,
  aoMudar,
  autoComplete,
  inputMode,
  dica,
  erro,
  desabilitado = false,
}) {
  const campoId = useId();
  const campo = id || campoId;
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const ehSenha = tipo === 'password';
  const tipoReal = ehSenha && mostrarSenha ? 'text' : tipo;

  return (
    <div>
      <label htmlFor={campo} className="block text-sm font-medium text-[#e8ecf4]">
        {rotulo}
      </label>
      <div className="relative mt-1.5">
        <input
          id={campo}
          name={campo}
          type={tipoReal}
          value={valor}
          onChange={aoMudar}
          autoComplete={autoComplete}
          inputMode={inputMode}
          disabled={desabilitado}
          aria-invalid={Boolean(erro)}
          aria-describedby={erro ? `${campo}-erro` : dica ? `${campo}-dica` : undefined}
          className={`h-12 w-full rounded-xl border bg-[#05070d] px-4 text-base text-[#e8ecf4] placeholder:text-[#5b6b87] transition focus:outline-none focus:ring-2 focus:ring-[#22d3ee]/60 ${
            erro
              ? 'border-red-400/70 focus:border-red-400'
              : 'border-[#1c2436] focus:border-[#22d3ee]'
          } ${ehSenha ? 'pr-12' : ''} disabled:opacity-50`}
        />
        {ehSenha && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
            onClick={() => setMostrarSenha((v) => !v)}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#9aa6bd] transition hover:text-[#22d3ee]"
          >
            {mostrarSenha ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M3 3l18 18" />
                <path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7a13.4 13.4 0 0 1-3.2 3.9M6.6 6.6A13.4 13.4 0 0 0 2 12c1 2.5 5 7 10 7 1.2 0 2.4-.3 3.4-.7" />
                <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
      {erro ? (
        <p id={`${campo}-erro`} role="alert" className="mt-1.5 text-sm text-red-300">
          {erro}
        </p>
      ) : (
        dica && (
          <p id={`${campo}-dica`} className="mt-1.5 text-sm text-[#9aa6bd]">
            {dica}
          </p>
        )
      )}
    </div>
  );
}
