// Testes do funil do Nutri Pro (assets/nutri-funil.js). Rodar: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import '../assets/nutri-funil.js';

const N = globalThis.CP_NUTRI;
const H = '2026-12-09';

test('próximo passo segue a ordem: combinado, retorno, revisitar, contato, aquecer, qualificar', () => {
  const l = [
    { id: 'a', nome: 'Ana', etapa: 'mapeada' },
    { id: 'b', nome: 'Bia', etapa: 'qualificada' },
    { id: 'c', nome: 'Cris', etapa: 'aquecendo' },
    { id: 'd', nome: 'Duda', etapa: 'contato', contatoEm: '2026-12-01' },
    { id: 'e', nome: 'Eva', etapa: 'conversa', proxAcao: 'Mostrar a demo', proxData: H },
    { id: 'f', nome: 'Fê', etapa: 'perdida', motivo: 'Sem resposta', revisitarEm: '2026-12-01' },
    { id: 'g', nome: 'Gabi', etapa: 'perdida', motivo: 'Pediu para parar', parar: true, revisitarEm: '2026-12-01' },
    { id: 'h', nome: 'Hel', etapa: 'contato', contatoEm: '2026-12-05' },
  ];
  assert.deepEqual(N.passos(l, H).map((x) => x.n.id), ['e', 'd', 'f', 'c', 'b', 'a']);
});

test('quem pediu para parar nunca volta; sem resposta volta em 75 dias', () => {
  const n = N.feito({ id: 'x', nome: 'Iara', etapa: 'contato', contatoEm: '2026-11-20', retornoEm: '2026-11-27' }, 'semresposta', H);
  assert.equal(n.etapa, 'perdida'); assert.equal(n.revisitarEm, '2027-02-22');
  const volta = N.feito(n, 'revisitar', '2027-02-22');
  assert.equal(volta.etapa, 'aquecendo'); assert.equal(volta.contatoEm, undefined);
  assert.equal(N.passos([{ nome: 'J', etapa: 'aquecendo', parar: true }], H).length, 0);
});

test('teto de 10 mensagens por dia esconde os passos de mensagem', () => {
  const l = Array.from({ length: 10 }, (_, i) => ({ nome: 'n' + i, etapa: 'contato', contatoEm: H }));
  l.push({ nome: 'Nova', etapa: 'aquecendo' }, { nome: 'Outra', etapa: 'mapeada' });
  assert.deepEqual(N.passos(l, H).map((x) => x.ac), ['qualificar']);
});

test('feito registra histórico sem mudar o original', () => {
  const o = { nome: 'Lu', etapa: 'aquecendo' }, n = N.feito(o, 'contato', H);
  assert.equal(o.etapa, 'aquecendo'); assert.equal(n.etapa, 'contato'); assert.equal(n.contatoEm, H);
  assert.equal(n.hist.at(-1).msg, 'Primeira mensagem enviada');
});

test('lê o leads.csv (vírgula, ponto e vírgula dentro do texto, aspas) e acha repetidas', () => {
  const csv = '﻿nome,bairro,site,instagram,whatsapp,fonte,observacao\nJoyce Ashely,Dionísio Torres,,,,Doctoralia (08/12/2026),perfil sem agenda online\nTaís Nobre,Cocó,javascript:alert(1),@tais.nutri,,Doctoralia,"sem agenda; esportiva, adulta"\n';
  const l = N.lerLista(csv);
  assert.equal(l.length, 2); assert.equal(l[1].obs, 'sem agenda; esportiva, adulta'); assert.equal(l[1].site, '', 'site que não é http some');
  const r = N.novas([{ nome: 'TAIS NOBRE' }], l);
  assert.equal(r.novas.length, 1); assert.equal(r.repetidas, 1);
  assert.equal(N.lerLista('Ana\tAldeota\nBia\tMeireles').length, 2, 'colagem do Excel sem cabeçalho');
});

test('link abre conversa à mão e recusa lixo', () => {
  assert.equal(N.link({ whatsapp: '(85) 99999-0001' }), 'https://wa.me/5585999990001');
  assert.equal(N.link({ instagram: '@tais.nutri' }), 'https://www.instagram.com/tais.nutri/');
  assert.equal(N.link({ instagram: 'https://instagram.com/tais.nutri?x=1' }), 'https://www.instagram.com/tais.nutri/');
  assert.equal(N.link({ instagram: 'javascript:alert(1)' }), '');
});
