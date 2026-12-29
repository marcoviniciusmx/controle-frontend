import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

const LOCAL = ['localhost', '127.0.0.1'].includes(window.location.hostname);

export default function CodigoQr({ codigo, conectado, compacto }) {
  const [imagem, setImagem] = useState(null);

  useEffect(() => {
    if (!codigo) return undefined;
    let cancelado = false;
    QRCode.toDataURL(`${window.location.origin}/c/${codigo}`, {
      width: 640,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#121316', light: '#F5F3EE' },
    }).then((url) => {
      if (!cancelado) setImagem(url);
    });
    return () => {
      cancelado = true;
    };
  }, [codigo]);

  return (
    <aside
      className={`flex shrink-0 flex-col items-center justify-center self-center rounded-3xl border-4 border-claro bg-superficie p-8 ${
        compacto ? 'w-72' : 'w-full max-w-md'
      }`}
    >
      {imagem ? (
        <img src={imagem} alt={`Código QR para entrar na sala ${codigo}`} className="w-full rounded-2xl" />
      ) : (
        <div className="aspect-square w-full rounded-2xl bg-elevada" />
      )}
      <p className="mt-6 text-5xl font-extrabold tracking-widest" aria-label="Código da sala">
        {codigo ?? '····'}
      </p>
      <p className="mt-3 text-center text-apoio" role="status">
        {conectado ? (
          <>
            Ou acesse <strong className="text-claro">{window.location.host}/c</strong> e digite o código
          </>
        ) : (
          'Conectando...'
        )}
      </p>
      {import.meta.env.DEV && LOCAL && (
        <p className="mt-4 rounded-2xl bg-elevada p-3 text-center text-sm text-apoio">
          Aviso de desenvolvimento: o celular não alcança &quot;localhost&quot;. Abra esta página pelo endereço HTTPS
          do túnel.
        </p>
      )}
    </aside>
  );
}
