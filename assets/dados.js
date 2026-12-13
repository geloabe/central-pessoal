/* Carrega todos os dados da Central num objeto só (o `d` que CP_PROG.calcular recebe). Usado pela home e pelo Jogo.
   CP_DADOS.falhas = quantas leituras falharam na última carga. */
(function () {
  'use strict';
  function json(r) { try { return r && r.value ? JSON.parse(r.value) : null } catch (e) { return null } }
  function docs(s) { return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o }) }
  var api = { falhas: 0, json: json };
  function seguro(p, v) { return p.then(function (x) { return x }, function () { api.falhas++; return v }) }
  function um(db, k) { return db.doc(k).get().then(function (s) { return s.exists ? s.data() : null }) }
  api.carregar = async function () {
    api.falhas = 0;
    var db = await claude.use('db'), st = window.storage;
    var r = await Promise.all([
      seguro(db.collection('sessions').get().then(docs), []),
      seguro(st.get('config'), null), seguro(st.get('records'), null),
      seguro(st.get('grimorio_entries'), null),
      seguro(db.collection('apps').get().then(docs), []), seguro(um(db, 'profile/main'), {}),
      seguro(db.collection('medidas').get().then(docs), []),
      seguro(um(db, 'fin/base'), {}), seguro(st.get('investEntries'), null),
      [], [],
      seguro(um(db, 'mud_vistoria/main'), {}), seguro(um(db, 'mud_config/main'), {}),
      seguro(fetch('assets/exercicios.json').then(function (x) { return x.json() }), {}),
      seguro(db.collection('avaliacao').get().then(docs), []),
      seguro(db.collection('desafios').get().then(docs), []),
      seguro(db.collection('refeicoes').get().then(docs), []),
      seguro(db.collection('agua').get().then(docs), []),
      seguro(db.collection('foco').get().then(docs), []),
      seguro(db.collection('captura').get().then(docs), []),
      seguro(um(db, 'cert/main'), null),
      seguro(um(db, 'pdi/main'), null),
      seguro(um(db, 'ingles/main'), null),
      seguro(um(db, 'imv_acomp/main'), null),
      seguro(um(db, 'plat/main'), null),
      seguro(um(db, 'esp/main'), null),
      seguro(db.collection('pluggy-tx').get().then(docs), []), seguro(um(db, 'pluggy-meta/ultima'), null),
      seguro(st.get('extraTx'), null), seguro(st.get('categoryOverrides'), null), seguro(st.get('budgetCaps'), null), seguro(st.get('budgetCapsSemana'), null),
      seguro(um(db, 'dp700/main'), null)
    ]);
    return { sessions: r[0], habitos: { config: json(r[1]), records: CP_INT.mesclar(json(r[2]) || {}, r[17], r[0]) }, grimorio: { entries: json(r[3]) || [] }, apps: r[4], profile: r[5] || {}, medidas: r[6],
      fin: { portfolio: (r[7] || {}).portfolio || [], transactions: (r[7] || {}).transactions || [] }, gastosIn: { pluggy: r[26], meta: r[27], extraTx: json(r[28]) || [], overrides: json(r[29]) || {}, capsMes: r[30] ? json(r[30]) : { restaurante: 150, transporte: 150 }, capsSemana: json(r[31]) || {} }, investEntries: json(r[8]) || {}, mud: { vistoria: r[11] || {}, cfg: r[12] || {} }, exercicios: r[13], avaliacoes: r[14], desafios: r[15], refeicoes: r[16], agua: r[17], foco: r[18], captura: r[19], cert: r[20], pdi: r[21], ingles: r[22], imvAc: r[23], plat: r[24], esp: r[25], dp700: r[32] };
  };
  window.CP_DADOS = api;
})();
