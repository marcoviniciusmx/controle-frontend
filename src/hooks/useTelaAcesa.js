import { useEffect } from 'react';

/** Impede que o celular apague a tela enquanto é usado como controle. */
export function useTelaAcesa(ativo) {
  useEffect(() => {
    if (!ativo || !('wakeLock' in navigator)) return undefined;
    let trava = null;
    let desmontado = false;

    async function pedir() {
      if (document.visibilityState !== 'visible') return;
      try {
        const nova = await navigator.wakeLock.request('screen');
        if (desmontado) nova.release();
        else trava = nova;
      } catch {
        // Bateria fraca ou navegador sem suporte: segue sem a trava.
      }
    }

    pedir();
    // O navegador solta a trava quando a aba some; pedimos de novo na volta.
    document.addEventListener('visibilitychange', pedir);
    return () => {
      desmontado = true;
      document.removeEventListener('visibilitychange', pedir);
      trava?.release();
    };
  }, [ativo]);
}
