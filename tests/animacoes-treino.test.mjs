import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function carregar(reduzido) {
  const sb = { document: { createElement: () => ({}), head: { appendChild() {} }, documentElement: {} } };
  sb.window = sb;
  sb.matchMedia = () => ({ matches: reduzido });
  vm.createContext(sb);
  vm.runInContext(readFileSync(new URL('../assets/animacoes-treino.js', import.meta.url), 'utf8'), sb);
  return sb;
}

test('animações: todo exercício em casa do plano tem animação própria', () => {
  const sb = carregar(false);
  const html = readFileSync(new URL('../treino.html', import.meta.url), 'utf8');
  const ids = [...new Set([...html.matchAll(/\{id:"(H[A-Z]\d+)"/g)].map(m => m[1]))];
  assert.ok(ids.length >= 30, 'plano em casa reconhecido');
  for (const id of ids) {
    const svg = sb.animacaoExercicioHTML(id);
    assert.ok(svg.includes('<svg'), id + ' gera SVG');
    assert.ok(svg.includes('<animate'), id + ' anima');
    assert.ok(!/https?:\/\//.test(svg), id + ' sem imagem de terceiros');
  }
});

test('animações: prefers-reduced-motion gera pose estática', () => {
  const sb = carregar(true);
  const svg = sb.animacaoExercicioHTML('HA16');
  assert.ok(svg.includes('<svg'));
  assert.ok(!svg.includes('<animate'));
});

test('animações: id desconhecido não quebra o card', () => {
  const sb = carregar(false);
  assert.equal(sb.animacaoExercicioHTML('ZZ9'), '');
});

test('animações: figura com volume (tronco, articulações e tênis)', () => {
  const sb = carregar(false);
  const svg = sb.animacaoExercicioHTML('HB1');
  assert.ok(svg.includes('<polygon'), 'tronco afunilado');
  assert.ok(svg.includes('anim-tenis'), 'tênis');
  assert.ok((svg.match(/<circle/g) || []).length >= 5, 'articulações arredondadas');
});
