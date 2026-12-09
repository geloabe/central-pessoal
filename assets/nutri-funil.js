// Funil do Nutri Pro (nutricionistas independentes em Fortaleza), usado na aba "Nutri Pro" de Negócios.
// Só regras, sem tela: etapas, próximo passo, ações e leitura de lista colada. Testes em tests/nutri-funil.test.mjs.
(function (g) {
  'use strict';
  // [id, nome, meta de aprendizado do plano de mercado (0 = sem meta)]
  var ETAPAS = [['mapeada', 'Mapeada', 60], ['qualificada', 'Qualificada', 40], ['aquecendo', 'Aquecendo', 0], ['contato', 'Contato feito', 40], ['conversa', 'Conversa', 10], ['piloto', 'Piloto', 5], ['pagante', 'Pagante', 3], ['perdida', 'Parou', 0]];
  var MOTIVOS = ['Sem resposta', 'Pediu para parar', 'Já usa outro sistema', 'Preço', 'Não atende sozinha', 'Outro'];
  var LIMITE_DIA = 10, RETORNO_DIAS = 7, REVISITAR_DIAS = 75;

  function diasEntre(de, ate) { return Math.round((new Date(ate + 'T12:00:00') - new Date(de + 'T12:00:00')) / 864e5); }
  function somaDias(d, n) { var x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, ''); }

  // mensagens enviadas hoje (primeira mensagem + retorno), para o teto de 10 por dia
  function enviadasHoje(lista, hoje) { return lista.filter(function (n) { return n.contatoEm === hoje || n.retornoEm === hoje; }).length; }

  function passos(lista, hoje) {
    var out = [];
    lista.forEach(function (n) {
      if (n.parar) return; // pediu para parar: nunca mais aparece
      var e = n.etapa || 'mapeada';
      if (e === 'perdida') { if (n.revisitarEm && n.revisitarEm <= hoje) out.push({ n: n, p: 3, t: 'Revisitar com uma novidade útil, não uma cobrança', ac: 'revisitar' }); return; }
      if (e === 'pagante') return;
      if (n.proxData && n.proxData <= hoje && n.proxAcao) out.push({ n: n, p: 0, t: n.proxAcao, ac: 'combinado' });
      else if (e === 'contato' && !n.retornoEm && n.contatoEm && diasEntre(n.contatoEm, hoje) >= RETORNO_DIAS) out.push({ n: n, p: 1, t: 'Mandar o único retorno (' + RETORNO_DIAS + ' dias sem resposta)', ac: 'retorno', msg: true });
      else if (e === 'contato' && n.retornoEm && diasEntre(n.retornoEm, hoje) >= RETORNO_DIAS) out.push({ n: n, p: 2, t: 'Sem resposta depois do retorno: parar e revisitar daqui a 2 ou 3 meses', ac: 'semresposta' });
      else if (e === 'aquecendo') out.push({ n: n, p: 4, t: 'Mandar a primeira mensagem', ac: 'contato', msg: true });
      else if (e === 'qualificada') out.push({ n: n, p: 5, t: 'Seguir e comentar de verdade 2 ou 3 posts dela', ac: 'aquecer' });
      else if (e === 'mapeada') out.push({ n: n, p: 6, t: 'Qualificar: tem site? Instagram ativo? Agenda online?', ac: 'qualificar' });
    });
    if (enviadasHoje(lista, hoje) >= LIMITE_DIA) out = out.filter(function (x) { return !x.msg; });
    return out.sort(function (a, b) { return a.p - b.p || String(a.n.nome).localeCompare(String(b.n.nome)); });
  }

  // aplica "Feito" do próximo passo; devolve o registro novo (não muda o original)
  function feito(n, ac, hoje) {
    var o = Object.assign({}, n), msg = '';
    if (ac === 'qualificar') { o.etapa = 'qualificada'; msg = 'Qualificada'; }
    else if (ac === 'aquecer') { o.etapa = 'aquecendo'; msg = 'Começou a aquecer'; }
    else if (ac === 'contato') { o.etapa = 'contato'; o.contatoEm = hoje; msg = 'Primeira mensagem enviada'; }
    else if (ac === 'retorno') { o.retornoEm = hoje; msg = 'Retorno enviado'; }
    else if (ac === 'semresposta') { o.etapa = 'perdida'; o.motivo = 'Sem resposta'; o.revisitarEm = somaDias(hoje, REVISITAR_DIAS); msg = 'Sem resposta: revisitar em ' + o.revisitarEm; }
    else if (ac === 'revisitar') { o.etapa = 'aquecendo'; o.motivo = ''; delete o.contatoEm; delete o.retornoEm; delete o.revisitarEm; msg = 'Voltou para o funil'; }
    else if (ac === 'combinado') { msg = 'Feito: ' + o.proxAcao; o.proxAcao = ''; o.proxData = ''; }
    else return o;
    o.hist = (o.hist || []).concat({ data: hoje, msg: msg }).slice(-30);
    return o;
  }

  function mensagem(n) {
    var primeiro = String(n.nome || '').trim().split(/\s+/)[0];
    return 'Oi, ' + primeiro + '! Sou a Eloabe, engenheira de dados aqui de Fortaleza, e estou construindo uma ferramenta para nutricionistas que atendem sozinhas (plano alimentar sugerido, cobrança por Pix, lembrete de retorno). Posso te mostrar em 15 min e ouvir o que atrapalha sua rotina? Sem compromisso.';
  }

  // link para abrir a conversa à mão (WhatsApp comercial ou Instagram); nunca envia nada sozinho
  function link(n) {
    var w = String(n.whatsapp || '').replace(/\D/g, '').replace(/^0+/, '');
    if (w.length >= 10) return 'https://wa.me/' + (w.length <= 11 ? '55' : '') + w;
    var ig = String(n.instagram || '').trim();
    var m = ig.match(/instagram\.com\/([A-Za-z0-9._]+)/); if (m) ig = m[1];
    ig = ig.replace(/^@/, '');
    return /^[A-Za-z0-9._]{1,30}$/.test(ig) ? 'https://www.instagram.com/' + ig + '/' : '';
  }

  // lista colada (CSV do nutri-pro/mercado/leads.csv, planilha com ; ou colagem do Excel com tabulação)
  var COLS_PADRAO = ['nome', 'bairro', 'site', 'instagram', 'whatsapp', 'fonte', 'observacao'];
  function lerLista(txt) {
    var linhas = String(txt || '').replace(/^﻿/, '').split(/\r?\n/).filter(function (l) { return l.trim(); }).slice(0, 501);
    if (!linhas.length) return [];
    var l0 = linhas[0], conta = function (c) { return l0.split(c).length - 1; };
    var sep = conta('\t') ? '\t' : conta(';') > conta(',') ? ';' : ',';
    function corta(l) {
      var o = [], c = '', q = false;
      for (var i = 0; i < l.length; i++) {
        var ch = l[i];
        if (q) { if (ch === '"') { if (l[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
        else if (ch === '"') q = true; else if (ch === sep) { o.push(c); c = ''; } else c += ch;
      }
      o.push(c); return o.map(function (x) { return x.trim(); });
    }
    var cab = corta(l0).map(norm), temCab = cab.indexOf('nome') >= 0, cols = temCab ? cab : COLS_PADRAO;
    return linhas.slice(temCab ? 1 : 0).map(function (l) {
      var v = corta(l), o = {}; cols.forEach(function (k, i) { o[k] = (v[i] || '').slice(0, 500); });
      var site = /^https?:\/\//i.test(o.site || '') ? o.site : '';
      return { nome: o.nome || '', bairro: o.bairro || '', site: site, instagram: o.instagram || '', whatsapp: o.whatsapp || '', fonte: o.fonte || '', obs: o.observacao || o.obs || '' };
    }).filter(function (o) { return o.nome; });
  }
  // separa as novas das que já estão no funil (mesmo nome, ignorando acento e caixa)
  function novas(lista, itens) {
    var tem = {}; lista.forEach(function (n) { tem[norm(n.nome)] = 1; });
    var out = [], repetidas = 0;
    itens.forEach(function (o) { var k = norm(o.nome); if (tem[k]) repetidas++; else { tem[k] = 1; out.push(o); } });
    return { novas: out, repetidas: repetidas };
  }

  g.CP_NUTRI = { ETAPAS: ETAPAS, MOTIVOS: MOTIVOS, LIMITE_DIA: LIMITE_DIA, passos: passos, feito: feito, mensagem: mensagem, link: link, lerLista: lerLista, novas: novas, enviadasHoje: enviadasHoje, norm: norm };
})(typeof window !== 'undefined' ? window : globalThis);
