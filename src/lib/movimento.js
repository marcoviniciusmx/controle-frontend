// Converte a orientação do aparelho em inclinação, igual em pé ou deitado.
// Funções puras, sem navegador: testadas em tests/movimento.test.js.

const RAD = Math.PI / 180;
const limitar = (valor, min, max) => Math.max(min, Math.min(max, valor));

/**
 * Inclinação em graus, do ponto de vista de quem olha para a tela do celular.
 *  - lateral: positiva quando o lado direito desce.
 *  - frontal: 0 com o celular deitado na mesa, 90 com ele em pé.
 *
 * beta e gamma vêm do deviceorientation e são presos ao corpo do aparelho.
 * Por isso calculamos para onde aponta o "para cima" do mundo e giramos esse
 * vetor conforme a rotação da tela (0, 90, 180 ou 270).
 */
export function lerInclinacao(beta, gamma, anguloTela = 0) {
  const b = beta * RAD;
  const g = gamma * RAD;
  const t = anguloTela * RAD;

  const ux = -Math.cos(b) * Math.sin(g);
  const uy = Math.sin(b);
  const uz = Math.cos(b) * Math.cos(g);

  const direita = ux * Math.cos(t) - uy * Math.sin(t);
  const cima = ux * Math.sin(t) + uy * Math.cos(t);

  return {
    lateral: Math.asin(limitar(-direita, -1, 1)) / RAD,
    frontal: Math.atan2(cima, uz) / RAD,
  };
}

/** Diferença entre ângulos pelo caminho mais curto, entre -180 e 180. */
export function diferencaAngular(a, b) {
  return ((((a - b + 180) % 360) + 360) % 360) - 180;
}

/** Movimento em relação à posição calibrada, no formato enviado ao servidor. */
export function relativoAoCentro(atual, centro) {
  const arredondar = (v) => Math.round(v * 10) / 10;
  return {
    x: arredondar(atual.lateral - centro.lateral),
    y: arredondar(diferencaAngular(atual.frontal, centro.frontal)),
  };
}

/**
 * Observa as leituras e avisa quando a mão ficou parada.
 * Devolve a posição central quando estável; antes disso, null.
 */
export function criarCalibrador({ duracaoMs = 700, toleranciaGraus = 4 } = {}) {
  let referencia = null;
  let inicio = 0;

  return function observar(leitura, agora) {
    const mexeu =
      !referencia ||
      Math.abs(leitura.lateral - referencia.lateral) > toleranciaGraus ||
      Math.abs(diferencaAngular(leitura.frontal, referencia.frontal)) > toleranciaGraus;
    if (mexeu) {
      referencia = leitura;
      inicio = agora;
      return null;
    }
    return agora - inicio >= duracaoMs ? leitura : null;
  };
}
