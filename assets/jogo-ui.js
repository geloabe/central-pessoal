/* Telas do jogo na home: HUD, missões, chefe, atributos, temporada, conquistas e recompensas.
   CP_JOGO_UI.render(j) desenha nos elementos #hud, #missoes, #chefe, #rating, #temporada, #conquistas, #recompensas (os que existirem). */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(x) { return Math.round(x).toLocaleString('pt-BR'); }
  var ICO = { forca: '💪', vitalidade: '❤️', magia: '🔮', riqueza: '💰', disciplina: '🛡️', sabedoria: '📖', idiomas: '🌎', ambicao: '🚀' };
  var QICO = { treino: '🏋️', habitos: '🪥', comida: '🍽️', agua: '💧', estudo: '📚', foco: '🎯', magia: '🔮', idioma: '🗣️' };
  var LIGA_ICO = ['🥉', '🥈', '🥇', '💠', '💎'];
  var RW = [], HIST = {}, db = null, J = null, carregou = false;
  function brl(v) { return 'R$ ' + Math.round(v).toLocaleString('pt-BR'); }
  function spark(l) { var mx = Math.max.apply(null, l.concat([1])); return '<span class="spark" aria-hidden="true">' + l.map(function (v) { return '<i style="height:' + Math.max(8, Math.round(v / mx * 100)) + '%"' + (v ? '' : ' class="z"') + '></i>'; }).join('') + '</span>'; }
  function dinheiro() { // variação do dinheiro guardado desde a foto mais antiga dos últimos 30 dias
    var ks = Object.keys(HIST).sort(), lim = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), base = ks.filter(function (k) { return k >= lim; })[0];
    if (!J || !base || base === ks[ks.length - 1] && HIST[base] === J.guardado) return '';
    var dv = J.guardado - HIST[base]; return dv ? (dv > 0 ? ' · ▲ ' : ' · ▼ ') + brl(Math.abs(dv)) + ' desde ' + base.slice(8) + '/' + base.slice(5, 7) : '';
  }

  function seg(pct, total) { // barra segmentada (estilo HUD)
    var on = Math.round(Math.max(0, Math.min(100, pct)) / 100 * total), h = '';
    for (var i = 0; i < total; i++) h += '<i' + (i < on ? ' class="on"' : '') + '></i>';
    return '<div class="seg" role="progressbar" aria-valuenow="' + Math.round(pct) + '" aria-valuemin="0" aria-valuemax="100">' + h + '</div>';
  }

  function hud(j) {
    var el = $('#hud'); if (!el) return;
    var nv = j.nv, ganho = '';
    var antes = parseInt(localStorage.getItem('cp-jogo-xp') || '', 10), nAntes = parseInt(localStorage.getItem('cp-jogo-nv') || '', 10);
    if (!isNaN(antes) && j.xp > antes) {
      var up = !isNaN(nAntes) && nv.nivel > nAntes;
      ganho = '<div class="ganho' + (up ? ' up' : '') + '">' + (up ? 'LEVEL UP! Nível ' + nv.nivel + ' · ' : '') + '+' + n(j.xp - antes) + ' XP desde a última visita</div>';
    }
    if (!(window.CP_DADOS && CP_DADOS.falhas)) { localStorage.setItem('cp-jogo-xp', j.xp); localStorage.setItem('cp-jogo-nv', nv.nivel); } // carga parcial daria ganho falso
    el.innerHTML =
      '<div class="chips-hud"><span title="Dias seguidos">🔥 ' + j.sequencia + '</span><span title="Conquistas">🏆 ' + j.marcosOk + '</span><span title="XP total">⚡ ' + n(j.xp) + '</span><span class="sp"></span><span class="rk">RANK ' + j.rank.letra + '</span></div>' +
      '<div class="hero"><div class="av"><img src="assets/jogo/avatar.jpg" alt="Seu avatar"></div>' +
      '<div class="hx"><div class="dia">DIA ' + j.diasAtivos + '</div><div class="cls">' + esc(j.classe.nome) + '</div><div class="mini">' + esc(j.classe.frase) + '</div></div></div>' +
      '<div class="lvl"><div class="box"><b>' + nv.nivel + '</b><span>NÍVEL</span></div><div class="lx"><div class="tot">' + n(j.xp) + ' <small>XP</small></div>' + seg(nv.pct, 24) + '<div class="mini">' + n(nv.falta) + ' XP para o nível ' + (nv.nivel + 1) + ' · hoje +' + n(j.xpHoje) + ' XP</div></div></div>' + ganho;
  }

  function missoes(j) {
    var el = $('#missoes'); if (!el) return;
    var feitas = j.missoes.filter(function (m) { return m.feito; }).length;
    el.innerHTML = '<div class="cab-sec"><h2>Missões de hoje</h2><span class="mini">' + feitas + ' / ' + j.missoes.length + '</span></div>' +
      j.missoes.map(function (m) {
        return '<a class="quest q-' + m.attr + (m.feito ? ' ok' : '') + '" href="' + m.href + '">' +
          (m.seq > 0 ? '<span class="fire">🔥 ' + m.seq + 'd</span>' : '') + '<span class="qi" aria-hidden="true">' + (QICO[m.id] || '⭐') + '</span>' +
          '<span class="qt"><b>' + esc(m.nome) + '</b><span class="meta">' + m.freq + ' · ' + m.dif + ' · ' + esc(m.prog) + '</span></span>' +
          '<span class="xp">+' + m.xp + '</span><span class="ck" aria-label="' + (m.feito ? 'feita' : 'a fazer') + '">' + (m.feito ? '✓' : '') + '</span></a>';
      }).join('');
  }

  function chefe(j) {
    var el = $('#chefe'); if (!el) return;
    var c = j.chefe;
    el.className = 'boss' + (c.vencido ? ' morto' : '');
    el.innerHTML = '<div class="bt"><span class="bi" aria-hidden="true">' + (c.vencido ? '🏆' : '👹') + '</span><div><div class="mini">CHEFE DA SEMANA · ' + (c.vencido ? 'VENCIDO' : c.dias + (c.dias === 1 ? ' DIA RESTANTE' : ' DIAS RESTANTES')) + '</div><h3>' + esc(c.nome) + '</h3></div></div>' +
      '<div class="hp"><i style="width:' + (c.vencido ? 0 : c.vida) + '%"></i><span>HP ' + (c.vencido ? 0 : c.vida) + '%</span></div>' +
      '<div class="mini">' + (c.vencido ? 'Você bateu ' + c.dano + '% das metas da semana.' : 'Cada meta da semana tira vida dele. Cai com 80%.') + '</div>';
  }

  function rating(j) {
    var el = $('#rating'); if (!el) return;
    el.innerHTML = '<div class="cab-sec"><h2>Seus atributos</h2><span class="mini">▲ = últimos 7 dias · barras = 8 semanas</span></div><div class="stats">' +
      j.atributos.map(function (a) {
        var sub = a.id === 'riqueza' ? brl(j.guardado) + ' guardado' + dinheiro() : 'nv ' + a.nv.nivel + ' · ' + a.de;
        return '<div class="st st-' + a.id + '"><span class="si" aria-hidden="true">' + ICO[a.id] + '</span><span class="sn">' + a.nome.toUpperCase() + '<small>' + esc(sub) + '</small></span>' +
          spark(a.serie) + '<span class="vx">' + (a.semana ? '<span class="up">▲ ' + n(a.semana) + '</span>' : '') + '<b>' + n(a.xp) + '</b></span></div>';
      }).join('') + '</div>';
  }

  function temporada(j) {
    var el = $('#temporada'); if (!el) return;
    var t = j.temporada, mx = Math.max.apply(null, t.dias.map(function (x) { return x.xp; }).concat([1]));
    var mes = new Date(t.mes + '-15T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    el.innerHTML = '<div class="cab-sec"><h2>Temporada</h2><span class="mini">fecha em ' + t.restam + ' dia' + (t.restam === 1 ? '' : 's') + '</span></div>' +
      '<div class="liga"><span class="li" aria-hidden="true">' + LIGA_ICO[t.idx] + '</span><div class="lx"><div class="mini">' + esc(mes.toUpperCase()) + '</div><b>' + t.liga + '</b><div class="mini">' + n(t.xp) + ' XP nesta temporada</div></div></div>' +
      (t.prox ? '<div class="lp"><div class="mini"><b>' + n(t.falta) + ' XP</b> para ' + t.prox + '</div>' + seg(t.pct, 20) + '</div>' : '<div class="mini">Liga máxima. Lenda.</div>') +
      '<div class="cap">XP POR DIA · 14 DIAS</div><div class="bars">' + t.dias.map(function (d) {
        return '<i title="' + d.k.slice(8) + '/' + d.k.slice(5, 7) + ': ' + d.xp + ' XP" style="height:' + Math.max(4, Math.round(d.xp / mx * 100)) + '%"' + (d.xp ? '' : ' class="z"') + '></i>';
      }).join('') + '</div>';
  }

  function conquistas(j) {
    var el = $('#conquistas'); if (!el) return;
    var l = j.marcos.slice().sort(function (a, b) { return b.ok - a.ok; });
    el.innerHTML = '<div class="cab-sec"><h2>Conquistas</h2><span class="mini">' + j.marcosOk + ' / ' + l.length + '</span></div><div class="ach">' +
      l.map(function (m) { return m.ok ? '<div class="a on" title="' + esc(m.nome) + '"><span>🏅</span><small>' + esc(m.nome) + '</small></div>' : '<div class="a" title="' + esc(m.nome) + '"><span>?</span></div>'; }).join('') + '</div>';
  }

  function recompensas() {
    var el = $('#recompensas'); if (!el || !J) return;
    var nv = J.nv.nivel, l = RW.slice().sort(function (a, b) { return a.nivel - b.nivel; });
    el.innerHTML = '<div class="cab-sec"><h2>Loja de recompensas</h2><span class="mini">prêmios reais, liberados por nível</span></div>' +
      (l.length ? l.map(function (x) {
        var lib = nv >= x.nivel;
        return '<div class="rw ' + (x.resgatada ? 'ok' : lib ? 'lib' : 'bloq') + '"><span aria-hidden="true">' + (x.resgatada ? '✅' : lib ? '🎁' : '🔒') + '</span><span class="rt"><b>' + esc(x.texto) + '</b><small>NÍVEL ' + x.nivel + (x.resgatada ? ' · RESGATADA' : lib ? ' · LIBERADA' : ' · FALTAM ' + (x.nivel - nv)) + '</small></span>' +
          (lib && !x.resgatada ? '<button class="res" data-res="' + esc(x.id) + '">Resgatar</button>' : '') + '<button class="del" data-del="' + esc(x.id) + '" aria-label="Remover ' + esc(x.texto) + '">✕</button></div>';
      }).join('') : '<div class="mini">Nenhuma ainda. Escolha um prêmio e o nível para liberar.</div>') +
      '<form class="add" id="addRw"><input name="t" placeholder="Ex.: jantar fora, tênis novo" required maxlength="80" aria-label="Recompensa"><input name="n" type="number" min="2" max="99" placeholder="Nível" required aria-label="Nível"><button>Adicionar</button></form>';
  }
  async function salvaRw() { try { await db.doc('jogo/main').set({ recompensas: RW, hist: HIST }); } catch (e) { alert('Não consegui salvar. Tente de novo.'); } }
  function fotoDinheiro() { // guarda o valor do dia quando muda, para mostrar a variação depois
    if (!carregou || !db || !J || !(J.guardado > 0)) return;
    var ks = Object.keys(HIST).sort(), ult = ks.length ? HIST[ks[ks.length - 1]] : null, hj = new Date().toISOString().slice(0, 10);
    if (ult === J.guardado) return;
    HIST[hj] = J.guardado; salvaRw();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('#recompensas button[data-res],#recompensas button[data-del]'); if (!b || !db) return;
    if (b.dataset.res) RW.forEach(function (x) { if (x.id === b.dataset.res) { x.resgatada = true; x.em = new Date().toISOString().slice(0, 10); } });
    else { if (!confirm('Remover esta recompensa?')) return; RW = RW.filter(function (x) { return x.id !== b.dataset.del; }); }
    recompensas(); salvaRw();
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'addRw') return; e.preventDefault(); if (!db) return;
    var f = e.target, t = f.t.value.trim(), nv = parseInt(f.n.value, 10);
    if (!t || !(nv >= 2 && nv <= 99)) return;
    RW.push({ id: Date.now().toString(36), texto: t, nivel: nv, resgatada: false }); recompensas(); salvaRw();
  });

  window.CP_JOGO_UI = {
    carregarRecompensas: async function () {
      try { db = await claude.use('db'); var s = await db.doc('jogo/main').get(); RW = (s.exists && s.data().recompensas) || []; HIST = (s.exists && s.data().hist) || {}; carregou = true; } catch (e) { }
      recompensas(); if (J) { rating(J); fotoDinheiro(); }
    },
    render: function (j) { J = j; hud(j); missoes(j); chefe(j); rating(j); temporada(j); conquistas(j); recompensas(); fotoDinheiro(); }
  };
})();
