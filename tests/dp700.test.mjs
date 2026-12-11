// Testes do plano relâmpago da DP-700 (assets/dp700.js). Rodar: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/dp700.js';

const P = globalThis.CP_DP700;

test('7 dias de 10 a 16/12, ids únicos e links oficiais', () => {
  assert.deepEqual(P.DIAS.map((d) => d.data), ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16']);
  const ids = P.TAREFAS.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  P.TAREFAS.filter((t) => t.link).forEach((t) => assert.match(t.link, /^https?:\/\/(learn\.microsoft\.com|aka\.ms)\//, t.id));
});

test('cobertura: os 54 itens do guia oficial têm ao menos uma tarefa obrigatória', () => {
  const porId = Object.fromEntries(P.TAREFAS.map((t) => [t.id, t]));
  const itens = P.COBERTURA.flatMap((g) => g[1]);
  assert.equal(P.COBERTURA.length, 10);
  assert.equal(itens.length, 54);
  itens.forEach(([nome, ids]) => {
    ids.forEach((id) => assert.ok(porId[id], nome + ': tarefa ' + id + ' não existe'));
    assert.ok(ids.some((id) => !porId[id].opc), nome + ': só tem tarefa opcional');
  });
});

test('estado: próximo passo ignora opcionais, conta hoje e faltam dias para a prova', () => {
  const hoje = new Date(2026, 11, 11);
  let e = P.estado({}, hoje);
  assert.equal(e.prox.id, 'p1');
  assert.equal(e.atrasada, true);
  assert.equal(e.faltamProva, 5);
  const feitas = {};
  P.TAREFAS.filter((t) => t.dia === 0).forEach((t) => { feitas[t.id] = '2026-12-10'; });
  feitas.a1 = '2026-12-11';
  e = P.estado({ feitas, prova: '2026-12-15' }, hoje);
  assert.equal(e.prox.id, 'a2');
  assert.equal(e.atrasada, false);
  assert.equal(e.hoje, 1);
  assert.equal(e.feitasHoje, 1);
  assert.equal(e.tarefasHoje, 6);
  assert.equal(e.faltamProva, 4);
  const todas = {};
  P.TAREFAS.filter((t) => !t.opc).forEach((t) => { todas[t.id] = '2026-12-16'; });
  e = P.estado({ feitas: todas }, hoje);
  assert.equal(e.prox, null);
  assert.equal(e.pct, 100);
});
