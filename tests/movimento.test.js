import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  criarCalibrador,
  criarDetectorDePegada,
  diferencaAngular,
  lerInclinacao,
  relativoAoCentro,
} from '../src/lib/movimento.js';
import { segurar } from './aparelho.js';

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
    assert.deepEqual(relativoAoCentro({ lateral: 25.04, frontal: 30 }, centro), { x: 20, y: 10 });
  });

  it('levantar o celular sobe a nave (y negativo)', () => {
    const centro = { lateral: 0, frontal: 40 };
    assert.equal(relativoAoCentro({ lateral: 0, frontal: 60 }, centro).y, -20);
  });

  it('não salta ao passar de 180 graus', () => {
    assert.equal(diferencaAngular(-175, 175), 10);
    assert.equal(diferencaAngular(175, -175), -10);
  });
});

/** Segura cada pose por um tempo, como a mão faria, e devolve a última leitura. */
function criarMao({ anguloTela = 0 } = {}) {
  const detector = criarDetectorDePegada();
  let agora = 0;
  let centro = null;
  return function fazer(pose, { ms = 1500, recentrar = false } = {}) {
    let pegada;
    const sensor = segurar(pose);
    for (let t = 0; t < ms; t += 20) pegada = detector(sensor, (agora += 20), anguloTela);
    const leitura = lerInclinacao(sensor.beta, sensor.gamma, pegada);
    if (recentrar || !centro) centro = leitura;
    return { pegada, ...relativoAoCentro(leitura, centro) };
  };
}

describe('direções a partir da posição da mão', () => {
  // levantar 0 é a tela para o teto, apontando para o PC como controle remoto.
  for (const repouso of [0, 20, 45, 75]) {
    for (const pegada of [0, 90, 270]) {
      it(`pegada ${pegada}, repouso a ${repouso} graus`, () => {
        const mao = criarMao({ anguloTela: pegada });
        mao({ pegada, levantar: repouso });
        const conferir = (pose, eixo, sinal) => {
          const r = mao({ pegada, levantar: repouso, ...pose });
          assert.equal(r.pegada, pegada, `perdeu a pegada em ${JSON.stringify(pose)}`);
          assert.ok(r[eixo] * sinal > 15, `${JSON.stringify(pose)} deu ${JSON.stringify(r)}`);
        };
        conferir({ levantar: repouso + 30 }, 'y', -1); // apontar para cima: sobe
        conferir({ levantar: repouso - 30 }, 'y', 1); // apontar para baixo: desce
        // Quase na vertical, tombar vira girar como uma porta: não é inclinação.
        if (repouso <= 45) {
          conferir({ tombar: 40 }, 'x', 1);
          conferir({ tombar: -40 }, 'x', -1);
        }
        if (repouso >= 45) {
          conferir({ volante: 45 }, 'x', 1);
          conferir({ volante: -45 }, 'x', -1);
        }
      });
    }
  }

  it('com a tela travada, reconhece quem passa de em pé para deitado', () => {
    for (const repouso of [0, 45]) {
      for (const pegada of [90, 270]) {
        const mao = criarMao();
        assert.equal(mao({ levantar: repouso }).pegada, 0);
        assert.equal(mao({ pegada, levantar: repouso }).pegada, pegada);
        assert.equal(mao({ levantar: repouso }).pegada, 0);
      }
    }
  });

  it('já começa deitado, com a tela travada, se o celular estiver levantado', () => {
    assert.equal(criarMao()({ pegada: 90, levantar: 45 }).pegada, 90);
    assert.equal(criarMao()({ pegada: 270, levantar: 45 }).pegada, 270);
  });

  it('exagerar na inclinação lateral não troca a pegada', () => {
    for (const pegada of [0, 90, 270]) {
      const mao = criarMao({ anguloTela: pegada });
      mao({ pegada });
      const r = mao({ pegada, tombar: 65 }, { ms: 3000 });
      assert.equal(r.pegada, pegada);
      assert.ok(r.x > 50);
    }
  });

  it('a pessoa pode se virar aos poucos', () => {
    const mao = criarMao();
    for (let virar = 0; virar <= 180; virar += 10) assert.equal(mao({ levantar: 10, virar }).pegada, 0);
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
