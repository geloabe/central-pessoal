// Testes do Jogo (assets/jogo.js). Rodar: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/progresso.js';
import '../assets/jogo.js';

const P = globalThis.CP_PROG, J = globalThis.CP_JOGO;
const hoje = new Date('2026-12-13T12:00:00');

test('curva de nível: limites exatos', () => {
  assert.equal(J.nivel(0).nivel, 1);
  assert.equal(J.nivel(99).nivel, 1);
  assert.equal(J.nivel(100).nivel, 2);
  assert.equal(J.nivel(1000).nivel, 5);
  assert.equal(J.nivel(150).pct, 25); // 50 de 200 no nível 2
});

test('rank acompanha o nível', () => {
  assert.equal(J.rank(1).letra, 'E');
  assert.equal(J.rank(10).letra, 'C');
  assert.equal(J.rank(40).letra, 'S');
  assert.equal(J.rank(40).prox, null);
});

test('sem dados: nível 1, nada quebra', () => {
  const d = {};
  const j = J.calcular(d, P.calcular(d, hoje), hoje);
  assert.equal(j.xp, 0);
  assert.equal(j.nv.nivel, 1);
  assert.ok(j.missoes.length >= 4);
  assert.equal(j.chefe.vencido, false);
});

test('XP soma treinos, hábitos e marcos, e missão do dia marca feito', () => {
  const d = {
    sessions: [{ dateISO: '2026-12-13', timestamp: 1, exercises: {} }, { dateISO: '2026-12-10', timestamp: 0, exercises: {} }],
    habitos: { config: { habits: [{ id: 'omega3', name: 'Ômega 3', kind: 'boolean', freq: 'day', target: 1 }] }, records: { '2026-12-12': { omega3: true }, '2026-12-13': { omega3: true } } }
  };
  const p = P.calcular(d, hoje), j = J.calcular(d, p, hoje);
  const forca = j.atributos.find((a) => a.id === 'forca'), disc = j.atributos.find((a) => a.id === 'vitalidade'); // ômega 3 conta como Saúde
  assert.equal(forca.xp, 2 * J.XP.treino);
  assert.equal(disc.xp, 2 * J.XP.habito);
  const marcos = p.marcos.filter((m) => m.ok).length;
  assert.equal(j.xp, 2 * J.XP.treino + 2 * J.XP.habito + marcos * J.XP.marco);
  assert.equal(j.missoes.find((m) => m.id === 'treino').feito, true);
  assert.equal(j.missoes.find((m) => m.id === 'habitos').feito, true);
});

test('Grimório vira Poder mágico; dinheiro guardado e parcelas pagas viram Riqueza', () => {
  const d = {
    grimorio: { entries: [{ date: '2026-12-12', text: 'a' }, { date: '2026-12-12', text: 'b' }] },
    imvAc: { pagas: { 'pre-1': { d: '2026-12-10', v: 350 } } },
    investEntries: { reserva: 1000 }
  };
  const p = P.calcular(d, hoje), j = J.calcular(d, p, hoje);
  assert.equal(j.atributos.find((a) => a.id === 'magia').xp, 2 * J.XP.grimorio);
  assert.equal(j.atributos.find((a) => a.id === 'riqueza').xp, J.XP.parcela + 100);
  assert.equal(j.guardado, 1000);
});

test('idiomas ficam separados dos estudos de carreira', () => {
  const d = {};
  const p = P.calcular(d, hoje);
  p.esp = { ...p.esp, completas: 2, hoje: 1 };
  p.cert = { ...p.cert, feitas: 1 };
  const j = J.calcular(d, p, hoje);
  assert.equal(j.atributos.find((a) => a.id === 'idiomas').xp, 2 * J.XP.aula);
  assert.equal(j.atributos.find((a) => a.id === 'sabedoria').xp, J.XP.aula);
  assert.equal(j.missoes.find((m) => m.id === 'idioma').feito, true);
  assert.equal(j.missoes.find((m) => m.id === 'estudo').feito, false);
});
