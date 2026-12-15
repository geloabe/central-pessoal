// Testes do mapa de músculos (assets/musculos.js). Rodar: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/musculos.js';

const M = globalThis.CP_MUSCULOS;
const d = (s) => new Date(s + 'T12:00:00');
const sets = (n, done = true) => Array.from({ length: n }, () => ({ done, weight: '', reps: '10', time: '' }));
const sess = (treino, dateISO, exercises) => ({ treino, dateISO, exercises });

test('contagem fracionada: principal vale 1, secundário vale 0,5; sem ✓ não conta', () => {
  const s = sess('HA', '2026-12-21', { HA16: sets(4), HA11: [...sets(2), ...sets(1, false)] });
  const r = M.seriesDaSessao(s);
  assert.equal(r.peito, 4);
  assert.equal(r.triceps, 2 + 2); // 0,5×4 da flexão + 2 do francês
});

test('mobilidade e cardio não geram volume muscular', () => {
  assert.deepEqual(M.seriesDaSessao(sess('HM', '2026-12-21', { HK5: sets(1) })), {});
  assert.deepEqual(M.seriesDaSessao(sess('HR', '2026-12-21', { HR6: sets(3) })), {});
});

test('exercício desconhecido é ignorado sem quebrar', () => {
  assert.deepEqual(M.seriesDaSessao(sess('HA', '2026-12-21', { XX9: sets(3) })), {});
});

test('volume semanal é de segunda a domingo da semana atual', () => {
  // 2026-12-21 é segunda; 2026-12-20 (domingo) é da semana anterior
  const sessions = [
    sess('HC', '2026-12-20', { HC8: sets(4) }),
    sess('HA', '2026-12-21', { HA16: sets(4) }),
    sess('HE', '2026-12-25', { HA16: sets(3) }),
  ];
  const r = M.calcular(sessions, d('2026-12-26'));
  assert.equal(r.semanaInicio, '2026-12-21');
  assert.equal(r.semanaFim, '2026-12-27');
  assert.equal(r.grupos.peito.seriesSemana, 7);
  assert.equal(r.grupos.costas.seriesSemana, 0);
  // últimos 7 dias (20 a 26/12) pegam também o domingo da semana anterior
  assert.equal(r.grupos.costas.series7, 4);
  assert.equal(r.grupos.peito.series7, 7);
});

test('estado de recuperação: hoje cansado, janela recuperando, depois recuperado, 7+ esquecido', () => {
  const sessions = [
    sess('HA', '2026-12-23', { HA16: sets(4) }),          // peito hoje
    sess('HC', '2026-12-22', { HC8: sets(4), HC7: sets(3) }), // costas/bíceps ontem, volume 4/5
    sess('HB', '2026-12-19', { HB1: sets(3), HB6: sets(3) }), // quadríceps/panturrilha há 4 dias, volume baixo
    sess('HA', '2026-12-15', { HA9: sets(3) }),           // ombros há 8 dias
  ];
  const r = M.calcular(sessions, d('2026-12-23'));
  assert.equal(r.grupos.peito.estado, 'cansado');
  assert.equal(r.grupos.costas.estado, 'recuperando');
  assert.equal(r.grupos.quadriceps.estado, 'recuperado');
  assert.equal(r.grupos.posterior.estado, 'recuperado'); // entrou como secundário do agachamento
  assert.equal(r.grupos.ombros.estado, 'esquecido');
  assert.equal(r.grupos.abdomen.estado, 'esquecido'); // nunca treinado
  assert.equal(r.grupos.abdomen.ultimoISO, null);
  assert.equal(r.grupos.peito.diasDesde, 0);
  assert.equal(r.grupos.ombros.diasDesde, 8);
});

test('volume alto na última sessão alonga a janela de recuperação', () => {
  // peito com 10 séries há 3 dias: ainda recuperando (janela de 4 dias)
  const sessions = [sess('HA', '2026-12-20', { HA16: sets(4), HA4: sets(3), HA3: sets(3) })];
  const r = M.calcular(sessions, d('2026-12-23'));
  assert.equal(r.grupos.peito.volumeUltima, 4 + 1.5 + 1.5);
  assert.equal(r.grupos.triceps.volumeUltima, 2 + 3 + 3);
  assert.equal(r.grupos.triceps.estado, 'recuperando');
  // mesmo intervalo com volume baixo já estaria recuperado
  assert.equal(M.estado(3, 3), 'recuperado');
  assert.equal(M.estado(3, 10), 'recuperando');
});

test('nível de intensidade pelos últimos 7 dias', () => {
  assert.equal(M.nivel(0), 0);
  assert.equal(M.nivel(2), 1);
  assert.equal(M.nivel(6), 2);
  assert.equal(M.nivel(10), 3);
  assert.equal(M.nivel(14), 4);
});

test('todo exercício do plano em casa e da academia tem grupo mapeado', () => {
  const ids = ['A1','A2','A3','A4','A5','A6','A7','A8','B1','B2','B3','B4','B5',
    'C1','C2','C3','C4','C5','C6','C7','D1','D2','D3','D4','D5','D6','D7',
    'HA16','HA4','HA3','HA9','HA10','HA11','HC11','HC12','HB8','HB1','HB7','HB6',
    'HC8','HC6','HC14','HC7','HC10','HC13','HA17','HA14','HD4','HD8','HD2','HD1','HD10',
    'HK9','HK7','HK6','CORE1','CORE2','CORE6','CORE7'];
  const validos = new Set(M.GRUPOS.map(g => g.id));
  for (const id of ids) {
    assert.ok(M.EXERCICIO_GRUPOS[id], id + ' sem grupo');
    for (const g of M.EXERCICIO_GRUPOS[id]) assert.ok(validos.has(g), id + ' -> grupo inválido ' + g);
  }
  assert.equal(M.GRUPOS.length, 10);
});
