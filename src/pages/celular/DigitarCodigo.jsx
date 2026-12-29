import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function DigitarCodigo() {
  const [codigo, setCodigo] = useState('');
  const navegar = useNavigate();
  const completo = codigo.length === 4;

  function entrar(evento) {
    evento.preventDefault();
    if (completo) navegar(`/c/${codigo}`);
  }

  return (
    <main className="min-h-dvh bg-carvao px-6 py-10 text-claro">
      <form onSubmit={entrar} className="mx-auto max-w-sm">
        <h1 className="text-3xl font-bold">
          <label htmlFor="codigo">Digite o código da tela</label>
        </h1>
        <p id="codigo-dica" className="mt-3 text-lg text-apoio">
          São 4 letras ou números, ao lado do código QR.
        </p>
        <input
          id="codigo"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4))}
          aria-describedby="codigo-dica"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="mt-8 h-24 w-full rounded-2xl border-2 border-contorno bg-elevada text-center text-5xl font-extrabold tracking-widest outline-none focus:border-claro"
        />
        <button
          type="submit"
          disabled={!completo}
          className="mt-6 min-h-20 w-full rounded-2xl bg-claro text-2xl font-bold text-carvao disabled:opacity-40"
        >
          Entrar
        </button>
      </form>
    </main>
  );
}
