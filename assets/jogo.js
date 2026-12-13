/* Jogo da Central: XP, nível, atributos, missões do dia e chefe da semana, tudo derivado dos registros que já existem.
   Funções puras. CP_JOGO.calcular(d, p) recebe os dados (d) e o resultado de CP_PROG.calcular (p).
   Regra de ouro: XP nunca diminui; nada é tirado por dia ruim. */
(function (root) {
  'use strict';
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }

  // XP acumulado para chegar ao nível n: 50·n·(n−1) → nível 2 = 100, 5 = 1.000, 10 = 4.500, 20 = 19.000
  function base(n) { return 50 * n * (n - 1); }
  function nivel(xp, f) {
    f = f || 1; var n = 1;
    while (base(n + 1) * f <= xp) n++;
    var ini = base(n) * f, fim = base(n + 1) * f;
    return { nivel: n, noNivel: xp - ini, precisa: fim - ini, pct: Math.floor((xp - ini) / (fim - ini) * 100) };
  }
  var RANKS = [[1, 'E', 'Iniciante'], [5, 'D', 'Aprendiz'], [10, 'C', 'Persistente'], [15, 'B', 'Elite'], [25, 'A', 'Mestre'], [40, 'S', 'Lenda']];
  function rank(n) { var r = RANKS[0]; RANKS.forEach(function (x) { if (n >= x[0]) r = x; }); return { letra: r[1], titulo: r[2], prox: (RANKS[RANKS.indexOf(r) + 1] || [null])[0] }; }

  var FORA = ['academia', 'agua', 'livro']; // mesmos que o motor de progresso ignora
  function acertosHabitos(d) {
    var cfg = (d.habitos && d.habitos.config) || {}, rec = (d.habitos && d.habitos.records) || {}, n = 0;
    var hs = (cfg.habits || []).filter(function (h) { return FORA.indexOf(h.id) < 0; });
    Object.keys(rec).forEach(function (k) { var r = rec[k] || {}; hs.forEach(function (h) { var v = r[h.id]; if (h.kind === 'boolean' ? !!v : num(v) >= h.target) n++; }); });
    return n;
  }

  // Quanto vale cada coisa. Mais difícil vale mais, para não compensar "farmar" o fácil.
  var XP = { treino: 50, pr: 30, medida: 20, diaBomComida: 20, proteina: 10, agua: 10, habito: 10, desafioDia: 10, desafioFim: 100, foco: 15, aula: 40, aulaIngles: 30, grimorio: 15, candidatura: 20, marco: 50 };

  function atributos(d, p) {
    var AG = root.CP_PROG ? root.CP_PROG.AGUA_BOM : 2400;
    var aguaDias = (d.agua || []).filter(function (r) { return r && num(r.ml) >= AG; }).length;
    var desDias = 0; (d.desafios || []).forEach(function (x) { Object.keys(x.feitos || {}).forEach(function (k) { if (x.feitos[k]) desDias++; }); });
    var aulas = (p.cert.feitas || 0) + (p.pdi.feitas || 0) + (p.plat.completas || 0) + (p.esp.completas || 0);
    var ingles = (p.ingles.aulasTotal || 0) + (p.ingles.cursoTotal || 0);
    return [
      { id: 'forca', nome: 'Força', de: 'Treinos, recordes e medições', xp: p.treino.total * XP.treino + p.treino.prs.length * XP.pr + p.plano.total * XP.medida },
      { id: 'vitalidade', nome: 'Vitalidade', de: 'Alimentação e água', xp: p.refeicoes.diasBons * XP.diaBomComida + p.refeicoes.diasProteina * XP.proteina + aguaDias * XP.agua },
      { id: 'disciplina', nome: 'Disciplina', de: 'Hábitos, desafios e foco do dia', xp: acertosHabitos(d) * XP.habito + desDias * XP.desafioDia + p.desafios.concluidos * XP.desafioFim + p.foco.concluidos * XP.foco },
      { id: 'sabedoria', nome: 'Sabedoria', de: 'Aulas, idiomas e Grimório', xp: aulas * XP.aula + ingles * XP.aulaIngles + p.grimorio.total * XP.grimorio },
      { id: 'ambicao', nome: 'Ambição', de: 'Candidaturas', xp: p.rota.total * XP.candidatura }
    ].map(function (a) { a.nv = nivel(a.xp, 0.5); return a; });
  }

  function missoes(p) {
    var AG = root.CP_PROG ? root.CP_PROG.AGUA_BOM : 2400, BOM = root.CP_PROG ? root.CP_PROG.BOM_MIN : 4, hb = p.habitos;
    var estudo = p.cert.hoje + p.pdi.hoje + p.plat.hoje + p.esp.hoje + (p.ingles.cursoHoje ? 1 : 0);
    var l = [
      { id: 'treino', nome: 'Treinar', xp: XP.treino, feito: p.treino.hoje > 0, href: 'treino.html', attr: 'Força' },
      { id: 'comida', nome: 'Marcar ' + BOM + ' refeições', xp: XP.diaBomComida, feito: p.refeicoes.hoje >= BOM, href: 'plano.html', attr: 'Vitalidade', prog: p.refeicoes.hoje + '/' + BOM },
      { id: 'agua', nome: 'Beber ' + (AG / 1000).toString().replace('.', ',') + ' L de água', xp: XP.agua, feito: p.agua.hoje >= AG, href: 'index.html#agua', attr: 'Vitalidade', prog: (Math.round(p.agua.hoje / 100) / 10).toString().replace('.', ',') + ' L' },
      { id: 'estudo', nome: 'Estudar uma aula', xp: XP.aula, feito: estudo > 0, href: 'index.html#areas', attr: 'Sabedoria' }
    ];
    if (hb.ativo && hb.totalHoje) l.splice(1, 0, { id: 'habitos', nome: 'Hábitos do dia', xp: XP.habito * hb.totalHoje, feito: hb.feitosHoje >= hb.totalHoje, href: 'habitos.html', attr: 'Disciplina', prog: hb.feitosHoje + '/' + hb.totalHoje });
    if (p.foco.hoje) l.push({ id: 'foco', nome: 'Foco: ' + p.foco.hoje.texto, xp: XP.foco, feito: p.foco.feito, href: 'index.html#foco', attr: 'Disciplina' });
    return l;
  }

  // Chefe da semana: a vida dele é a média das metas da semana. Cai com 80% (dá para vencer numa semana imperfeita).
  var CHEFES = ['Dragão da Procrastinação', 'Golem do Sofá', 'Hidra das Notificações', 'Espectro do Cansaço', 'Quimera do Depois Eu Faço', 'Lich da Rolagem Infinita', 'Troll do Lanchinho', 'Sereia do Só Mais Um Episódio'];
  function semanaN(hoje) { var t = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()); t.setDate(t.getDate() - (t.getDay() + 6) % 7); return Math.floor(t.getTime() / 6048e5); }
  function chefe(p, hoje) {
    var ms = (p.metas.saude || []).concat(p.metas.vida || []);
    var dano = ms.length ? Math.round(ms.reduce(function (a, m) { return a + m.pct; }, 0) / ms.length) : 0;
    return { nome: CHEFES[semanaN(hoje) % CHEFES.length], dano: dano, vida: 100 - dano, vencido: dano >= 80, metas: ms };
  }

  function calcular(d, p, hoje) {
    hoje = hoje || new Date();
    var at = atributos(d, p), marcosOk = p.marcos.filter(function (m) { return m.ok; }).length;
    var xp = at.reduce(function (a, x) { return a + x.xp; }, 0) + marcosOk * XP.marco;
    var nv = nivel(xp), ms = missoes(p);
    return { xp: xp, nv: nv, rank: rank(nv.nivel), atributos: at, missoes: ms, xpHoje: ms.filter(function (m) { return m.feito; }).reduce(function (a, m) { return a + m.xp; }, 0),
      chefe: chefe(p, hoje), marcos: p.marcos, XP: XP };
  }

  var api = { calcular: calcular, nivel: nivel, rank: rank, base: base, XP: XP };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CP_JOGO = api;
})(typeof window !== 'undefined' ? window : globalThis);
