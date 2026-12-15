/* Mapa de músculos + volume semanal + estimativa de recuperação.
   Funções puras (sem DOM nem rede), no mesmo padrão de assets/progresso.js: testável no Node.

   Fonte dos dados: as sessões salvas pelo painel de treino
   ({ treino, dateISO, exercises: { idExercicio: [{ done, weight, reps, time }] } }).
   Só contam séries marcadas com ✓ (done). Mobilidade (HM) e cardio (HR) ficam de fora:
   são recuperação/condicionamento, não volume muscular.

   Contagem fracionada, como na literatura de volume: o músculo principal de cada
   exercício vale 1 série; o secundário vale 0,5. Ex.: flexão = 1 de peito + 0,5 de tríceps.

   Recuperação é uma ESTIMATIVA simples e honesta, não uma medição: parte de quando o
   grupo foi treinado pela última vez e de quantas séries ele fez naquele dia.
   Treinado hoje = cansado; dentro da janela de recuperação (2–4 dias, conforme o
   volume da última sessão) = recuperando; passou da janela = recuperado;
   7+ dias sem treinar (ou nunca) = esquecido. */
(function (root) {
  'use strict';
  var DIA = 864e5;

  var GRUPOS = [
    { id: 'peito', nome: 'Peito' },
    { id: 'costas', nome: 'Costas' },
    { id: 'ombros', nome: 'Ombros' },
    { id: 'biceps', nome: 'Bíceps' },
    { id: 'triceps', nome: 'Tríceps' },
    { id: 'antebraco', nome: 'Antebraço' },
    { id: 'abdomen', nome: 'Abdômen' },
    { id: 'quadriceps', nome: 'Quadríceps' },
    { id: 'posterior', nome: 'Posterior & glúteos' },
    { id: 'panturrilha', nome: 'Panturrilha' }
  ];

  /* Exercício -> [grupo principal, grupo secundário?]. Cobre o plano em casa (HA–HE),
     o da academia (A–D), o core e os exercícios antigos que só vivem no histórico. */
  var EXERCICIO_GRUPOS = {
    // Academia A — peito, tríceps, ombro
    A1: ['peito', 'triceps'], A2: ['peito', 'triceps'], A3: ['peito'],
    A4: ['ombros', 'triceps'], A5: ['ombros'], A6: ['ombros', 'costas'],
    A7: ['triceps'], A8: ['triceps'],
    // Academia B — quadríceps (+ bônus antigos)
    B1: ['quadriceps', 'posterior'], B2: ['quadriceps', 'posterior'],
    B3: ['quadriceps', 'posterior'], B4: ['quadriceps'], B5: ['panturrilha'],
    B6: ['biceps'], B7: ['triceps'],
    // Academia C — costas, bíceps, antebraço (+ bônus antigos)
    C1: ['costas', 'biceps'], C2: ['costas', 'biceps'], C3: ['biceps'], C4: ['biceps'],
    C5: ['biceps', 'antebraco'], C6: ['antebraco'], C7: ['antebraco'],
    C8: ['peito'], C9: ['panturrilha'],
    // Academia D — posterior & glúteo (+ bônus antigos)
    D1: ['posterior', 'quadriceps'], D2: ['posterior'], D3: ['quadriceps', 'posterior'],
    D4: ['posterior'], D5: ['posterior'], D6: ['posterior'], D7: ['panturrilha'],
    D8: ['ombros'], D9: ['ombros', 'costas'],
    // Core (academia e casa)
    CORE1: ['abdomen'], CORE2: ['abdomen'], CORE3: ['abdomen'], CORE4: ['abdomen'],
    CORE5: ['abdomen'], CORE6: ['abdomen'], CORE7: ['abdomen'],
    HK1: ['abdomen'], HK2: ['abdomen'], HK3: ['abdomen'], HK4: ['abdomen'],
    HK5: ['abdomen'], HK6: ['abdomen'], HK7: ['abdomen'], HK8: ['abdomen'], HK9: ['abdomen'],
    // Casa HA/HE — peito, tríceps, ombro (+ antigos de peito/ombro)
    HA1: ['peito', 'triceps'], HA2: ['peito', 'ombros'], HA3: ['triceps', 'peito'],
    HA4: ['triceps', 'peito'], HA5: ['ombros', 'triceps'], HA6: ['abdomen'],
    HA7: ['ombros', 'costas'], HA8: ['triceps', 'peito'], HA9: ['ombros'],
    HA10: ['ombros', 'costas'], HA11: ['triceps'], HA12: ['ombros'],
    HA13: ['peito', 'triceps'], HA14: ['triceps', 'peito'],
    HA16: ['peito', 'triceps'], HA17: ['peito', 'triceps'],
    // Casa HB — quadríceps (+ antigos de perna)
    HB1: ['quadriceps', 'posterior'], HB2: ['quadriceps', 'posterior'],
    HB3: ['quadriceps', 'posterior'], HB4: ['quadriceps'], HB5: ['panturrilha'],
    HB6: ['panturrilha'], HB7: ['quadriceps', 'posterior'], HB8: ['quadriceps', 'posterior'],
    // Casa HC — costas, bíceps, antebraço (+ antigos)
    HC1: ['costas', 'biceps'], HC2: ['costas', 'posterior'], HC3: ['biceps'],
    HC4: ['costas', 'biceps'], HC5: ['antebraco'], HC6: ['costas', 'biceps'],
    HC7: ['biceps'], HC8: ['costas', 'biceps'], HC9: ['costas'],
    HC10: ['biceps', 'antebraco'], HC11: ['biceps'], HC12: ['antebraco'],
    HC13: ['antebraco', 'biceps'], HC14: ['costas', 'biceps'],
    // Casa HD — posterior & glúteo (+ antigos)
    HD1: ['posterior'], HD2: ['posterior'], HD3: ['posterior'], HD4: ['posterior'],
    HD5: ['quadriceps', 'posterior'], HD7: ['posterior'], HD8: ['posterior'],
    HD9: ['posterior'], HD10: ['panturrilha'],
    // Bônus antigo em casa (HX)
    HX1: ['triceps'], HX2: ['biceps'], HX3: ['peito', 'ombros'], HX4: ['panturrilha'],
    HX5: ['ombros', 'triceps'], HX6: ['ombros', 'costas'], HX7: ['triceps', 'peito'],
    HX8: ['biceps'], HX9: ['panturrilha']
    // HM (mobilidade) e HR (cardio) não entram: sem grupo muscular de propósito.
  };

  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function parse(s) { var p = String(s).slice(0, 10).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDias(dt, n) { var d = new Date(dt.getTime()); d.setDate(d.getDate() + n); return d; }
  function segunda(dt) { var d = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()); var w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return d; }

  /* Séries feitas por grupo numa sessão (contagem fracionada). */
  function seriesDaSessao(sess) {
    var out = {};
    if (!sess || sess.treino === 'HM' || sess.treino === 'HR') return out;
    Object.keys(sess.exercises || {}).forEach(function (exId) {
      var grupos = EXERCICIO_GRUPOS[exId];
      if (!grupos) return;
      var feitas = (sess.exercises[exId] || []).filter(function (s) { return s && s.done; }).length;
      if (!feitas) return;
      out[grupos[0]] = (out[grupos[0]] || 0) + feitas;
      if (grupos[1]) out[grupos[1]] = (out[grupos[1]] || 0) + feitas * 0.5;
    });
    return out;
  }

  /* Intensidade do mapa a partir das séries dos últimos 7 dias: 0 apagado … 4 no talo. */
  function nivel(series7) {
    if (!series7) return 0;
    if (series7 <= 3) return 1;
    if (series7 <= 7) return 2;
    if (series7 <= 11) return 3;
    return 4;
  }

  /* Janela de recuperação estimada (dias) conforme o volume do último treino do grupo. */
  function janelaRecuperacao(volumeUltima) {
    if (volumeUltima <= 3) return 2;
    if (volumeUltima <= 7) return 3;
    return 4;
  }

  function estado(diasDesde, volumeUltima) {
    if (diasDesde === null || diasDesde >= 7) return 'esquecido';
    if (diasDesde <= 0) return 'cansado';
    if (diasDesde < janelaRecuperacao(volumeUltima)) return 'recuperando';
    return 'recuperado';
  }

  /* Agrega tudo que o mapa precisa.
     Retorna { semanaInicio, semanaFim (domingo, ISO), grupos: { id: {
       seriesSemana, series7, ultimoISO, diasDesde, volumeUltima, estado, nivel } },
       treinados7, totalSeriesSemana } */
  function calcular(sessions, hoje) {
    hoje = hoje || new Date();
    var h0 = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    var seg = segunda(h0), dom = addDias(seg, 6), ini7 = addDias(h0, -6);
    var grupos = {};
    GRUPOS.forEach(function (g) {
      grupos[g.id] = { seriesSemana: 0, series7: 0, ultimoISO: null, diasDesde: null, volumeUltima: 0 };
    });
    var porDia = {}; // iso -> { grupo: séries } para achar o volume do último dia treinado
    (sessions || []).forEach(function (sess) {
      if (!sess || !sess.dateISO) return;
      var dia = parse(sess.dateISO);
      if (isNaN(dia.getTime()) || dia > h0) return;
      var series = seriesDaSessao(sess);
      Object.keys(series).forEach(function (gid) {
        var g = grupos[gid];
        if (dia >= seg && dia <= dom) g.seriesSemana += series[gid];
        if (dia >= ini7) g.series7 += series[gid];
        porDia[sess.dateISO] = porDia[sess.dateISO] || {};
        porDia[sess.dateISO][gid] = (porDia[sess.dateISO][gid] || 0) + series[gid];
        if (!g.ultimoISO || sess.dateISO > g.ultimoISO) g.ultimoISO = sess.dateISO;
      });
    });
    var treinados7 = 0, totalSemana = 0;
    GRUPOS.forEach(function (def) {
      var g = grupos[def.id];
      if (g.ultimoISO) {
        g.diasDesde = Math.round((h0 - parse(g.ultimoISO)) / DIA);
        g.volumeUltima = (porDia[g.ultimoISO] || {})[def.id] || 0;
      }
      g.estado = estado(g.diasDesde, g.volumeUltima);
      g.nivel = nivel(g.series7);
      if (g.series7 > 0) treinados7++;
      totalSemana += g.seriesSemana;
    });
    return {
      semanaInicio: iso(seg), semanaFim: iso(dom),
      grupos: grupos, treinados7: treinados7, totalSeriesSemana: totalSemana
    };
  }

  var api = {
    GRUPOS: GRUPOS, EXERCICIO_GRUPOS: EXERCICIO_GRUPOS,
    seriesDaSessao: seriesDaSessao, nivel: nivel,
    janelaRecuperacao: janelaRecuperacao, estado: estado, calcular: calcular
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CP_MUSCULOS = api;
})(typeof window !== 'undefined' ? window : globalThis);
