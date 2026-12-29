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

/** Eixos do aparelho vistos do mundo: direita (x), topo (y) e frente da tela (z). */
function eixosNoMundo({ alpha, beta, gamma }) {
  const [a, b, g] = [alpha * RAD, beta * RAD, gamma * RAD];
  const [ca, sa, cb, sb, cg, sg] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(g), Math.sin(g)];
  return {
    x: [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg],
    y: [-sa * cb, ca * cb, sb],
    z: [ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg],
  };
}

const maisProximaDe90 = (direcao) => (Math.round(direcao / 90) * 90 + 360) % 360;

/** Direção horizontal em que a pessoa olha, supondo a tela do celular virada para ela. */
function frenteDaPessoa({ x, y, z }, pegada) {
  const s = Math.sin(pegada * RAD);
  const c = Math.cos(pegada * RAD);
  const fx = x[0] * s + y[0] * c - z[0];
  const fy = x[1] * s + y[1] * c - z[1];
  const tamanho = Math.hypot(fx, fy);
  return tamanho > 0.2 ? [fx / tamanho, fy / tamanho] : null;
}

/**
 * Descobre como a pessoa segura o celular: 0 em pé, 90 ou 270 deitado.
 *
 * - A rotação da tela não serve: não muda com a rotação automática bloqueada.
 * - A gravidade sozinha também não: com a tela para o teto, tombar o celular
 *   de lado parece virá-lo, e apontar para baixo parece pô-lo de ponta-cabeça.
 *
 * Por isso guardamos para que lado a pessoa está olhando. O lado do aparelho
 * que aponta para a frente ou para cima é o topo da pegada.
 */
export function criarDetectorDePegada({ duracaoMs = 500, desvioGraus = 68 } = {}) {
  const LEVANTADO = 0.5; // 30 graus: a gravidade já indica o lado de cima
  const QUASE_VERTICAL = 0.94; // 70 graus: a gravidade decide sozinha
  const ADAPTACAO_MS = 4000; // acompanha a pessoa que se vira e o desvio do sensor
  let pegada = null;
  let frente = null;
  let desde = null;
  let anterior = 0;

  function candidata(eixos) {
    const [gx, gy] = [eixos.x[2], eixos.y[2]];
    const pelaGravidade = Math.atan2(gx, gy) / RAD;
    const foraDaGravidade = Math.abs(diferencaAngular(pelaGravidade, pegada));
    if (Math.hypot(gx, gy) >= QUASE_VERTICAL && foraDaGravidade >= desvioGraus) {
      return maisProximaDe90(pelaGravidade);
    }
    if (!frente) return pegada;
    const alvo = (eixo) => eixo[0] * frente[0] + eixo[1] * frente[1] + eixo[2];
    const direcao = Math.atan2(alvo(eixos.x), alvo(eixos.y)) / RAD;
    return Math.abs(diferencaAngular(direcao, pegada)) >= desvioGraus ? maisProximaDe90(direcao) : pegada;
  }

  return function observar(leitura, agora, anguloTela = 0) {
    const eixos = eixosNoMundo({ alpha: leitura.alpha ?? 0, beta: leitura.beta, gamma: leitura.gamma });
    const temDirecao = leitura.alpha != null;

    if (pegada === null) {
      const [gx, gy] = [eixos.x[2], eixos.y[2]];
      pegada = Math.hypot(gx, gy) >= LEVANTADO ? maisProximaDe90(Math.atan2(gx, gy) / RAD) : (anguloTela + 360) % 360;
      if (pegada === 180) pegada = 0;
      frente = temDirecao ? frenteDaPessoa(eixos, pegada) : null;
      anterior = agora;
      return pegada;
    }

    const nova = candidata(eixos);
    // Ninguém passa direto para o lado oposto: é só o celular apontado para baixo.
    if (nova === pegada || nova === 180 || Math.abs(diferencaAngular(nova, pegada)) > 90) {
      desde = null;
      const atual = temDirecao && nova === pegada ? frenteDaPessoa(eixos, pegada) : null;
      const poucoTombado = Math.abs(lerInclinacao(leitura.beta, leitura.gamma, pegada).lateral) < 15;
      if (atual && poucoTombado) {
        const peso = Math.min(1, (agora - anterior) / ADAPTACAO_MS);
        const fx = (frente?.[0] ?? atual[0]) * (1 - peso) + atual[0] * peso;
        const fy = (frente?.[1] ?? atual[1]) * (1 - peso) + atual[1] * peso;
        const tamanho = Math.hypot(fx, fy);
        if (tamanho > 0.1) frente = [fx / tamanho, fy / tamanho];
      }
    } else {
      desde ??= agora;
      if (agora - desde >= duracaoMs) {
        pegada = nova;
        desde = null;
      }
    }
    anterior = agora;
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
