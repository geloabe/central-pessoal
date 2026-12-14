/* Jogo da Central: XP, nível, classe, atributos, temporada, missões e chefe da semana, tudo derivado dos registros que já existem.
   Funções puras. CP_JOGO.calcular(d, p, hoje) recebe os dados (d) e o resultado de CP_PROG.calcular (p).
   Regra de ouro: XP nunca diminui; nada é tirado por dia ruim. */
(function (root) {
  'use strict';
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : n; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function ok(k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }

  // XP acumulado para chegar ao nível n: 50·n·(n−1) → nível 2 = 100, 5 = 1.000, 10 = 4.500, 20 = 19.000
  function base(n) { return 50 * n * (n - 1); }
  function nivel(xp, f) {
    f = f || 1; var n = 1;
    while (base(n + 1) * f <= xp) n++;
    var ini = base(n) * f, fim = base(n + 1) * f;
    return { nivel: n, noNivel: xp - ini, precisa: fim - ini, falta: fim - xp, pct: Math.floor((xp - ini) / (fim - ini) * 100) };
  }
  var RANKS = [[1, 'E', 'Iniciante'], [5, 'D', 'Aprendiz'], [10, 'C', 'Persistente'], [15, 'B', 'Elite'], [25, 'A', 'Mestre'], [40, 'S', 'Lenda']];
  function rank(n) { var r = RANKS[0]; RANKS.forEach(function (x) { if (n >= x[0]) r = x; }); return { letra: r[1], titulo: r[2], prox: (RANKS[RANKS.indexOf(r) + 1] || [null])[0] }; }

  // Quanto vale cada coisa. Mais difícil vale mais, para não compensar "farmar" o fácil.
  var XP = { treino: 50, pr: 30, medida: 20, diaBomComida: 20, proteina: 10, agua: 10, habito: 10, desafioDia: 10, desafioFim: 100, foco: 15, aula: 40, aulaIngles: 30, grimorio: 15, candidatura: 20, marco: 50, parcela: 50 };
  var ATR = [['forca', 'Força', 'Treinos, recordes, medições e alongamento'], ['vitalidade', 'Saúde', 'Dentes, skincare, ômega 3, água e comida'], ['magia', 'Poder mágico', 'Estudos e registros do Grimório'],
    ['riqueza', 'Riqueza', 'Dinheiro guardado e parcelas pagas'], ['sabedoria', 'Sabedoria', 'Certificação, PDI e plataformas de dados'], ['idiomas', 'Idiomas', 'Inglês e espanhol'], ['disciplina', 'Disciplina', 'Outros hábitos, desafios e foco do dia'], ['ambicao', 'Ambição', 'Candidaturas']];
  // Hábito vai para o atributo pelo id/nome
  function atrHabito(h) {
    var t = (h.id + ' ' + (h.name || '')).toLowerCase();
    if (/yoga|along|pausa_ativa|exerc|caminh|flex|corrid/.test(t)) return 'forca';
    if (/magia|ritual|tarot|reza|ora[cç]|vela|umbanda|hoodoo|banho de/.test(t)) return 'magia';
    if (/bucal|dente|escov|skin|pele|omega|ômega|vitamina|sono|dormir|respir|medit|cravo|agua|água/.test(t)) return 'vitalidade';
    return 'disciplina';
  }
  // Classe = atributo mais forte (nomes de dois gêneros)
  var CLASSE = { forca: ['BERSERKER', 'Sua força vem do corpo em movimento.'], vitalidade: ['DRUIDA', 'Você cuida da base: comida, água, energia.'], disciplina: ['ASCETA', 'Constância é o seu poder.'],
    magia: ['ARCANISTA', 'Seu poder vem dos estudos de magia.'], riqueza: ['MAGNATA', 'Você constrói patrimônio.'],
    sabedoria: ['ANALISTA', 'Você evolui estudando.'], idiomas: ['POLIGLOTA', 'Você abre portas falando outras línguas.'], ambicao: ['ESTRATEGISTA', 'Você joga o jogo da carreira.'] };

  var FORA = ['academia', 'agua', 'livro']; // mesmos que o motor de progresso ignora

  // Cada registro vira um evento {k: data, a: atributo, xp}. Sem data (aulas, desafios concluídos) entram só no total.
  function eventos(d, p) {
    var P = root.CP_PROG, AG = P ? P.AGUA_BOM : 3000, ev = [], sem = { forca: 0, vitalidade: 0, magia: 0, riqueza: 0, disciplina: 0, sabedoria: 0, idiomas: 0, ambicao: 0 };
    function add(k, a, xp) { k = String(k || '').slice(0, 10); if (ok(k)) ev.push({ k: k, a: a, xp: xp }); else sem[a] += xp; }
    (d.sessions || []).forEach(function (s) { add(s.dateISO, 'forca', XP.treino); });
    (p.treino.prs || []).forEach(function (r) { add(r.data, 'forca', XP.pr); });
    (d.medidas || []).forEach(function (m) { if (m.date) add(m.date, 'forca', XP.medida); });
    (d.refeicoes || []).forEach(function (r) { if (!r || !r.date || !P) return; var x = P.refDia(r); if (x.bom) add(r.date, 'vitalidade', XP.diaBomComida); if (x.proteina) add(r.date, 'vitalidade', XP.proteina); });
    (d.agua || []).forEach(function (r) { if (r && num(r.ml) >= AG) add(r.date, 'vitalidade', XP.agua); });
    var cfg = (d.habitos && d.habitos.config) || {}, rec = (d.habitos && d.habitos.records) || {};
    var hs = (cfg.habits || []).filter(function (h) { return FORA.indexOf(h.id) < 0; });
    Object.keys(rec).forEach(function (k) { var r = rec[k] || {}; hs.forEach(function (h) { var v = r[h.id]; if (h.kind === 'boolean' ? !!v : num(v) >= h.target) add(k, atrHabito(h), XP.habito); }); });
    (d.desafios || []).forEach(function (x) { Object.keys(x.feitos || {}).forEach(function (k) { if (x.feitos[k]) add(k, 'disciplina', XP.desafioDia); }); });
    (d.foco || []).forEach(function (x) { if (x && x.feito && x.texto) add(x.date, 'disciplina', XP.foco); });
    ((d.grimorio && d.grimorio.entries) || []).forEach(function (e) { add(e.date, 'magia', XP.grimorio); }); // cada registro de estudo/prática conta
    var pg = (d.imvAc && d.imvAc.pagas) || {}; Object.keys(pg).forEach(function (id) { add(pg[id] && pg[id].d, 'riqueza', XP.parcela); });
    sem.riqueza += Math.round((p.financeiro.guardado || 0) / 10); // 1 ponto a cada R$ 10 guardados
    (d.apps || []).forEach(function (a) { if (a.appliedAt) add(a.appliedAt, 'ambicao', XP.candidatura); });
    sem.disciplina += (p.desafios.concluidos || 0) * XP.desafioFim;
    sem.sabedoria += ((p.cert.feitas || 0) + (p.pdi.feitas || 0) + (p.plat.completas || 0)) * XP.aula;
    sem.idiomas += (p.esp.completas || 0) * XP.aula + ((p.ingles.aulasTotal || 0) + (p.ingles.cursoTotal || 0)) * XP.aulaIngles;
    return { ev: ev, sem: sem };
  }

  function missoes(p) {
    var P = root.CP_PROG, AG = P ? P.AGUA_BOM : 3000, BOM = P ? P.BOM_MIN : 4, hb = p.habitos;
    var estudo = p.cert.hoje + p.pdi.hoje + p.plat.hoje, idioma = p.esp.hoje + (p.ingles.cursoHoje ? 1 : 0);
    var l = [
      { id: 'treino', nome: 'Treinar', xp: XP.treino, feito: p.treino.hoje > 0, href: 'treino.html', attr: 'forca', prog: p.treino.semana + ' na semana', freq: 'Diária', dif: 'Difícil', seq: p.treino.semana },
      { id: 'comida', nome: 'Comer bem: ' + BOM + ' refeições', xp: XP.diaBomComida, feito: p.refeicoes.hoje >= BOM, href: 'plano.html', attr: 'vitalidade', prog: p.refeicoes.hoje + ' / ' + BOM, freq: 'Diária', dif: 'Médio', seq: p.refeicoes.sequencia },
      { id: 'agua', nome: 'Beber ' + (AG / 1000).toString().replace('.', ',') + ' L de água', xp: XP.agua, feito: p.agua.hoje >= AG, href: 'index.html#agua', attr: 'vitalidade', prog: (Math.round(p.agua.hoje / 100) / 10).toString().replace('.', ',') + ' / ' + (AG / 1000).toString().replace('.', ',') + ' L', freq: 'Diária', dif: 'Fácil', seq: p.agua.sequencia },
      { id: 'estudo', nome: 'Estudar carreira', xp: XP.aula, feito: estudo > 0, href: 'index.html#areas', attr: 'sabedoria', prog: 'Certificação, PDI ou plataformas', freq: 'Diária', dif: 'Difícil', seq: 0 },
      { id: 'idioma', nome: 'Praticar idiomas', xp: XP.aulaIngles, feito: idioma > 0, href: 'ingles.html', attr: 'idiomas', prog: 'Inglês ou espanhol', freq: 'Diária', dif: 'Médio', seq: 0 }
    ];
    l.push({ id: 'magia', nome: 'Estudar magia', xp: XP.grimorio, feito: !!p.grimorio.hoje, href: 'grimorio.html', attr: 'magia', prog: 'Grimório', freq: 'Diária', dif: 'Médio', seq: p.grimorio.sequencia });
    if (hb.ativo && hb.totalHoje) l.splice(1, 0, { id: 'habitos', nome: 'Dentes e skincare', xp: XP.habito * hb.totalHoje, feito: hb.feitosHoje >= hb.totalHoje, href: 'habitos.html', attr: 'vitalidade', prog: hb.feitosHoje + ' / ' + hb.totalHoje, freq: 'Diária', dif: 'Fácil', seq: hb.sequencia });
    if (p.foco.hoje) l.push({ id: 'foco', nome: p.foco.hoje.texto, xp: XP.foco, feito: p.foco.feito, href: 'index.html#foco', attr: 'disciplina', prog: 'Foco do dia', freq: 'Hoje', dif: 'Médio', seq: 0 });
    return l;
  }

  // Chefe da semana: a vida dele é a média das metas da semana. Cai com 80% (dá para vencer numa semana imperfeita).
  var CHEFES = ['Dragão da Procrastinação', 'Golem do Sofá', 'Hidra das Notificações', 'Espectro do Cansaço', 'Quimera do Depois Eu Faço', 'Lich da Rolagem Infinita', 'Troll do Lanchinho', 'Sereia do Só Mais Um Episódio'];
  function semanaN(hoje) { var t = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()); t.setDate(t.getDate() - (t.getDay() + 6) % 7); return Math.floor(t.getTime() / 6048e5); }
  function chefe(p, hoje) {
    var ms = (p.metas.saude || []).concat(p.metas.vida || []);
    var dano = ms.length ? Math.round(ms.reduce(function (a, m) { return a + m.pct; }, 0) / ms.length) : 0;
    var fim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()); fim.setDate(fim.getDate() + (7 - (fim.getDay() + 6) % 7));
    return { nome: CHEFES[semanaN(hoje) % CHEFES.length], dano: dano, vida: 100 - dano, vencido: dano >= 80, metas: ms, dias: Math.round((fim - new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())) / 864e5) };
  }

  // Temporada = mês corrente. Liga pelo XP do mês.
  var LIGAS = [[0, 'Bronze'], [400, 'Prata'], [1200, 'Ouro'], [2500, 'Platina'], [4500, 'Diamante']];
  function temporada(ev, hoje) {
    var mes = iso(hoje).slice(0, 7), xp = ev.filter(function (e) { return e.k.slice(0, 7) === mes; }).reduce(function (a, e) { return a + e.xp; }, 0);
    var i = 0; LIGAS.forEach(function (l, j) { if (xp >= l[0]) i = j; });
    var prox = LIGAS[i + 1], fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
    var dias = [], porDia = {}; ev.forEach(function (e) { porDia[e.k] = (porDia[e.k] || 0) + e.xp; });
    for (var n = 13; n >= 0; n--) { var dt = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - n), k = iso(dt); dias.push({ k: k, xp: porDia[k] || 0 }); }
    return { mes: mes, xp: xp, liga: LIGAS[i][1], idx: i, prox: prox ? prox[1] : null, falta: prox ? prox[0] - xp : 0,
      pct: prox ? Math.floor((xp - LIGAS[i][0]) / (prox[0] - LIGAS[i][0]) * 100) : 100, restam: fimMes.getDate() - hoje.getDate(), dias: dias };
  }

  function calcular(d, p, hoje) {
    hoje = hoje || new Date();
    var E = eventos(d, p), ev = E.ev, hk = iso(hoje);
    var at = ATR.map(function (a) {
      var xp = E.sem[a[0]] + ev.filter(function (e) { return e.a === a[0]; }).reduce(function (s, e) { return s + e.xp; }, 0);
      var semana = ev.filter(function (e) { return e.a === a[0] && (hoje - new Date(e.k + 'T12:00:00')) / 864e5 < 7; }).reduce(function (s, e) { return s + e.xp; }, 0);
      var serie = []; for (var w = 7; w >= 0; w--) { serie.push(ev.filter(function (e) { var dd = (hoje - new Date(e.k + 'T12:00:00')) / 864e5; return e.a === a[0] && dd >= w * 7 && dd < (w + 1) * 7; }).reduce(function (s, e) { return s + e.xp; }, 0)); }
      return { id: a[0], nome: a[1], de: a[2], xp: xp, semana: semana, serie: serie, nv: nivel(xp, 0.5) };
    });
    var marcosOk = p.marcos.filter(function (m) { return m.ok; }).length;
    var xp = at.reduce(function (a, x) { return a + x.xp; }, 0) + marcosOk * XP.marco;
    var nv = nivel(xp), ms = missoes(p), top = at.slice().sort(function (a, b) { return b.xp - a.xp; })[0];
    var dias = {}; ev.forEach(function (e) { if (e.k <= hk) dias[e.k] = 1; });
    var P = root.CP_PROG, sq = P ? P.sequencia(function (k) { return !!dias[k]; }, Object.keys(dias).sort(), hoje) : { seq: 0, melhor: 0 };
    return { xp: xp, nv: nv, rank: rank(nv.nivel), atributos: at, missoes: ms,
      xpHoje: ev.filter(function (e) { return e.k === hk; }).reduce(function (a, e) { return a + e.xp; }, 0),
      classe: top && top.xp > 0 ? { id: top.id, nome: CLASSE[top.id][0], frase: CLASSE[top.id][1] } : { id: '', nome: 'INICIANTE', frase: 'Faça a primeira missão para descobrir sua classe.' },
      diasAtivos: Object.keys(dias).length, sequencia: sq.seq, melhorSeq: sq.melhor,
      temporada: temporada(ev, hoje), chefe: chefe(p, hoje), guardado: p.financeiro.guardado || 0, marcos: p.marcos, marcosOk: marcosOk, XP: XP };
  }

  var api = { calcular: calcular, nivel: nivel, rank: rank, base: base, XP: XP, LIGAS: LIGAS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CP_JOGO = api;
})(typeof window !== 'undefined' ? window : globalThis);
