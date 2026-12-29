// Simula o sensor a partir do que a mão faz, em vez de inventar alpha/beta/gamma.
const RAD = Math.PI / 180;
const volta = (g) => ((g % 360) + 360) % 360; // alpha vai de 0 a 360, como no aparelho
const mult = (a, b) => a.map((l) => [0, 1, 2].map((c) => l[0] * b[0][c] + l[1] * b[1][c] + l[2] * b[2][c]));
const rx = (g) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
const ry = (g) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
const rz = (g) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };

/**
 * pegada: 0 em pé, 90 ou 270 deitado como volante.
 * levantar: 0 com a tela para o teto, 90 com a tela de frente para a pessoa.
 * tombar: lado direito desce. volante: gira no plano da tela, sentido horário.
 * virar: a pessoa inteira gira para a esquerda.
 */
export function segurar({ pegada = 0, levantar = 0, tombar = 0, volante = 0, virar = 0 } = {}) {
  const r = mult(rz(virar), mult(rx(levantar), mult(ry(tombar), rz(pegada - volante))));
  const beta = Math.asin(Math.max(-1, Math.min(1, r[2][1]))) / RAD;
  const gamma = Math.atan(-r[2][0] / (r[2][2] || 1e-9)) / RAD;
  return r[2][2] >= 0
    ? { alpha: volta(Math.atan2(-r[0][1], r[1][1]) / RAD), beta, gamma }
    : { alpha: volta(Math.atan2(r[0][1], -r[1][1]) / RAD), beta: 180 - beta > 180 ? -180 - beta : 180 - beta, gamma };
}
