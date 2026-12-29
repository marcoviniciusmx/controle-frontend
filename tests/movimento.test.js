import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  criarCalibrador,
  diferencaAngular,
  lerInclinacao,
  relativoAoCentro,
} from '../src/lib/movimento.js';

const perto = (real, esperado) =>
  assert.ok(Math.abs(real - esperado) < 0.01, `esperava ${esperado}, veio ${real}`);

describe('lerInclinacao', () => {
  it('parado na mesa é zero', () => {
    const r = lerInclinacao(0, 0);
    perto(r.lateral, 0);
    perto(r.frontal, 0);
  });

  it('em pé: inclinar para a direita é positivo, para a esquerda é negativo', () => {
    perto(lerInclinacao(0, 30).lateral, 30);
    perto(lerInclinacao(0, -30).lateral, -30);
  });

  it('em pé: a frente varia de deitado (0) a vertical (90)', () => {
    perto(lerInclinacao(45, 0).frontal, 45);
    perto(lerInclinacao(90, 0).frontal, 90);
  });

  it('deitado como volante, nos dois sentidos: girar à direita é positivo', () => {
    // Tela a 90: o lado direito da tela é a base do aparelho; baixá-lo deixa beta positivo.
    perto(lerInclinacao(20, -60, 90).lateral, 20);
    // Tela a 270: o lado direito da tela é o topo; baixá-lo deixa beta negativo.
    perto(lerInclinacao(-20, 60, 270).lateral, 20);
  });

  it('deitado: a posição de repouso fica centrada e virada para a pessoa', () => {
    const r = lerInclinacao(0, -60, 90);
    perto(r.lateral, 0);
    perto(r.frontal, 60);
  });
});

describe('relativoAoCentro', () => {
  it('desconta a posição calibrada e arredonda', () => {
    const centro = { lateral: 5, frontal: 40 };
    assert.deepEqual(relativoAoCentro({ lateral: 25.04, frontal: 30 }, centro), { x: 20, y: -10 });
  });

  it('não salta ao passar de 180 graus', () => {
    assert.equal(diferencaAngular(-175, 175), 10);
    assert.equal(diferencaAngular(175, -175), -10);
  });
});

describe('criarCalibrador', () => {
  it('só confirma depois de a mão ficar parada', () => {
    const observar = criarCalibrador({ duracaoMs: 500, toleranciaGraus: 4 });
    const parado = { lateral: 1, frontal: 40 };
    assert.equal(observar(parado, 0), null);
    assert.equal(observar({ lateral: 20, frontal: 40 }, 400), null);
    assert.equal(observar(parado, 450), null);
    assert.equal(observar(parado, 800), null);
    assert.deepEqual(observar(parado, 950), parado);
  });
});
