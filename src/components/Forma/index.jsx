const DESENHOS = {
  circulo: <circle cx="12" cy="12" r="10" />,
  triangulo: <path d="M12 2 23 21H1Z" />,
  quadrado: <rect x="3" y="3" width="18" height="18" rx="2" />,
  losango: <path d="M12 1 23 12 12 23 1 12Z" />,
};

/** Forma que identifica o jogador. Decorativa: use junto do nome dele. */
export default function Forma({ forma, tamanho = 16, cor = 'currentColor' }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill={cor} aria-hidden="true">
      {DESENHOS[forma]}
    </svg>
  );
}
