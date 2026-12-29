// Converte a orientação do aparelho em inclinação, igual em pé ou deitado.
// Funções puras, sem navegador: testadas em tests/movimento.test.js.

const RAD = Math.PI / 180;
const limitar = (valor, min, max) => Math.max(min, Math.min(max, valor));

/** Para onde aponta o "para cima" do mundo, nos eixos presos ao aparelho. */
function vetorParaCima(beta, gamma) {
  const b = beta * RAD;
  const g = gamma * RAD;
  return { x: -Math.cos(b) * Math.sin(g), y: Math.sin(b), z: Math.cos(b) * Math.cos(g) };
}

/**
 * Inclinação em graus, do ponto de vista de quem olha para a tela do celular.
 *  - lateral: positiva quando o lado direito desce.
 *  - frontal: 0 com o celular deitado na mesa, 90 com ele em pé.
 *
 * beta e gamma vêm do deviceorientation e são presos ao corpo do aparelho.
 * Por isso giramos o "para cima" do mundo conforme a pegada: 0 em pé,
 * 90 e 270 deitado, 180 de cabeça para baixo.
 */
export function lerInclinacao(beta, gamma, pegada = 0) {
  const { x, y, z } = vetorParaCima(beta, gamma);
  const t = pegada * RAD;
  const direita = x * Math.cos(t) - y * Math.sin(t);
  const cima = x * Math.sin(t) + y * Math.cos(t);

  return {
    lateral: Math.asin(limitar(-direita, -1, 1)) / RAD,
    frontal: Math.atan2(cima, z) / RAD,
  };
}

/** Diferença entre ângulos pelo caminho mais curto, entre -180 e 180. */
export function diferencaAngular(a, b) {
  return ((((a - b + 180) % 360) + 360) % 360) - 180;
}

/**
 * Descobre pela gravidade como a pessoa segura o celular: 0, 90, 180 ou 270.
 *
 * Não usamos a rotação da tela porque ela não muda com a rotação automática
 * bloqueada. A pegada só troca quando o aparelho fica claramente em outra
 * posição por um tempo; inclinar bastante para jogar não conta.
 */
export function criarDetectorDePegada({ duracaoMs = 500, desvioGraus = 72 } = {}) {
  const PLANO_MINIMO = 0.35; // abaixo disso está quase deitado na mesa: a gravidade não diz nada
  let pegada = null;
  let desde = null;

  return function observar(beta, gamma, agora, anguloTela = 0) {
    const { x, y } = vetorParaCima(beta, gamma);
    const direcao = Math.atan2(x, y) / RAD;
    const maisProxima = (Math.round(direcao / 90) * 90 + 360) % 360;
    const confiavel = Math.hypot(x, y) >= PLANO_MINIMO;

    if (pegada === null) {
      pegada = confiavel ? maisProxima : (anguloTela + 360) % 360;
      return pegada;
    }
    if (!confiavel || Math.abs(diferencaAngular(direcao, pegada)) < desvioGraus) {
      desde = null;
      return pegada;
    }
    desde ??= agora;
    if (agora - desde >= duracaoMs) {
      pegada = maisProxima;
      desde = null;
    }
    return pegada;
  };
}

/**
 * Movimento em relação à posição calibrada, no formato enviado ao servidor.
 * x positivo vai para a direita. y positivo desce: levantar o celular sobe a nave.
 */
export function relativoAoCentro(atual, centro) {
  const arredondar = (v) => Math.round(v * 10) / 10;
  return {
    x: arredondar(atual.lateral - centro.lateral),
    y: arredondar(diferencaAngular(centro.frontal, atual.frontal)),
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
