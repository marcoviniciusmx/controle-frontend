import { Link } from 'react-router-dom';
import { useReveal } from '../../../../../hooks/useReveal.js';

export default function FinalCta() {
  const { ref, visivel } = useReveal();

  return (
    <section className="mx-auto max-w-6xl px-6 pb-24 text-center">
      <div ref={ref} className={`reveal ${visivel ? 'reveal-visivel' : ''}`}>
        <h2 className="text-3xl font-bold tracking-tight">Pronto para inclinar?</h2>
        <p className="mx-auto mt-3 max-w-md text-[#9aa6bd]">
          Aponte a câmera para o código e incline. Sem criar conta.
        </p>
        <Link
          to="/tela"
          className="mt-6 inline-block rounded-full bg-[#2563eb] px-6 py-3 font-medium text-white hover:bg-[#1d4ed8]"
        >
          Conectar meu celular
        </Link>
      </div>
    </section>
  );
}
