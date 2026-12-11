/* Plano relâmpago da DP-700 (Microsoft Fabric Data Engineer Associate), de 10 a 16/12/2026.
   Baseado no guia oficial (habilidades de 19/10/2026) e no curso oficial DP-700T00 do Microsoft Learn (5 trilhas).
   Funções puras, testáveis no Node. Dados do usuário (documento dp700/main):
   { feitas:{id:'AAAA-MM-DD'}, prova:'AAAA-MM-DD', notas:'texto' } */
(function (root) {
  'use strict';
  var L = 'https://learn.microsoft.com/en-us/', M = L + 'training/modules/', F = L + 'fabric/';
  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); }
  function parse(s) { var p = String(s).slice(0, 10).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }

  var PROVA_PADRAO = '2026-12-16';
  var SECOES = [
    ['Implementar e gerenciar uma solução de análise', '30–35%', 'Configurações do workspace, Git e deployment pipelines, segurança e governança, orquestração'],
    ['Ingerir e transformar dados', '30–35%', 'Carga completa e incremental, shortcuts, mirroring, PySpark/SQL/KQL, streaming'],
    ['Monitorar e otimizar uma solução de análise', '30–35%', 'Monitorar itens, resolver erros (pipeline, dataflow, notebook, Eventstream, T-SQL) e otimizar desempenho']
  ];

  /* t: [id, minutos, título, link, o que olhar, opcional?] */
  var DIAS = [
    { data: '2026-12-10', nome: 'Preparar o terreno', meta: '~40 min', t: [
      ['p1', 10, 'Agendar a prova (até 16/12) pela Pearson VUE', L + 'credentials/certifications/fabric-data-engineer-associate/', 'Veja os horários livres antes de tudo. A Microsoft recomenda agendar com conta pessoal (MSA), não a do trabalho: o histórico se perde se você sair da empresa.'],
      ['p2', 15, 'Ativar o trial grátis do Fabric (60 dias)', F + 'fundamentals/fabric-trial', 'Avatar no canto do portal do Fabric > Start trial. Se o botão não aparecer, o tenant pode ter trials bloqueados: veja "Why can\'t I start a trial?" na página.'],
      ['p3', 10, 'Explorar o sandbox da prova', 'https://aka.ms/examdemo', 'Conheça os formatos: estudo de caso, arrastar e soltar, hot area. E o botão do Microsoft Learn, que fica aberto durante a prova.'],
      ['p4', 5, 'Passar o olho no guia oficial de habilidades', L + 'credentials/certifications/resources/study-guides/dp-700', 'Só para ver o mapa. Os 3 blocos têm o mesmo peso.']
    ] },
    { data: '2026-12-11', nome: 'Fabric, lakehouse e Delta', meta: '~2h40', t: [
      ['a1', 22, 'Módulo: Introduction to end-to-end analytics using Microsoft Fabric', M + 'introduction-end-analytics-use-microsoft-fabric/', 'OneLake, workspaces, capacidade e os tipos de item.'],
      ['a2', 58, 'Módulo: Get started with lakehouses in Microsoft Fabric', M + 'get-started-lakehouses/', 'Tables × Files, SQL analytics endpoint, shortcuts.'],
      ['a3', 68, 'Módulo: Work with Delta Lake tables in Microsoft Fabric', M + 'work-delta-lake-tables-fabric/', 'Tabelas gerenciadas × externas, histórico, otimização.'],
      ['a4', 15, 'Doc: guia de decisão para escolher o armazenamento', F + 'fundamentals/decision-guide-data-store', 'Lakehouse × Warehouse × Eventhouse: cai em questão de cenário.'],
      ['a5', 15, 'Doc: V-Order, OPTIMIZE e manutenção de tabela', F + 'data-engineering/delta-optimization-and-v-order', 'O que cada comando resolve (arquivos pequenos, leitura, limpeza com VACUUM).']
    ] },
    { data: '2026-12-12', nome: 'Ingestão e orquestração', meta: '~5h (sábado)', t: [
      ['b1', 60, 'Módulo: Ingest Data with Dataflows Gen2', M + 'use-dataflow-gen-2-fabric/', 'Power Query Online, destino dos dados, dataflow dentro de pipeline.'],
      ['b2', 59, 'Módulo: Orchestrate processes and data movement', M + 'use-data-factory-pipelines-fabric/', 'Copy activity, atividades de controle, agendamento.'],
      ['b3', 80, 'Módulo: Use Apache Spark in Microsoft Fabric', M + 'use-apache-spark-work-files-lakehouse/', 'Se já domina PySpark, leia rápido e foque no que é do Fabric (configuração do Spark, notebooks).'],
      ['b4', 71, 'Módulo: Organize a lakehouse using medallion architecture', M + 'describe-medallion-architecture/', 'Bronze, prata, ouro e preparar dados para modelo dimensional.'],
      ['b5', 15, 'Doc: copy activity × dataflow × Spark (guia de decisão)', F + 'fundamentals/decision-guide-pipeline-dataflow-spark', 'Questão clássica: "qual ferramenta usar" conforme volume, código ou não, quem mantém.'],
      ['b6', 20, 'Doc: parâmetros e expressões em pipelines', F + 'data-factory/parameters', 'Como passar parâmetros e montar expressões dinâmicas. Depois veja a página de expression language.'],
      ['b7', 15, 'Doc: mirroring e shortcuts', F + 'mirroring/overview', 'Quando espelhar uma fonte × criar um shortcut × copiar os dados. Shortcuts: ' + F + 'onelake/onelake-shortcuts'],
      ['b8', 15, 'Doc: carga incremental (tutorial, só leitura)', F + 'data-factory/tutorial-incremental-copy-data-warehouse-lakehouse', 'O padrão de marca d\'água (watermark).']
    ] },
    { data: '2026-12-13', nome: 'Warehouse, T-SQL e segurança', meta: '~5h (domingo)', t: [
      ['c1', 76, 'Módulo: Get started with data warehouses in Microsoft Fabric', M + 'get-started-data-warehouse/', 'Warehouse × SQL analytics endpoint do lakehouse.'],
      ['c2', 61, 'Módulo: Load data into a Microsoft Fabric data warehouse', M + 'load-data-into-microsoft-fabric-data-warehouse/', 'COPY INTO, pipelines, carga de dimensões e fatos.'],
      ['c3', 74, 'Módulo: Secure a Microsoft Fabric data warehouse', M + 'secure-data-warehouse-in-microsoft-fabric/', 'Segurança em nível de linha, de coluna e máscara dinâmica de dados.'],
      ['c4', 70, 'Módulo: Secure data access in Microsoft Fabric', M + 'secure-data-access-in-fabric/', 'Papéis do workspace, permissões de item, segurança do OneLake.'],
      ['c5', 15, 'Doc: rótulos de confidencialidade e endosso', F + 'fundamentals/apply-sensitivity-labels', 'Endosso (promovido, certificado): ' + F + 'governance/endorsement-overview'],
      ['c6', 67, 'Módulo: Query a data warehouse in Microsoft Fabric', M + 'query-data-warehouse-microsoft-fabric/', 'Pule se T-SQL já é tranquilo para você.', true]
    ] },
    { data: '2026-12-14', nome: 'Tempo real: Eventstream, Eventhouse e KQL', meta: '~3h', t: [
      ['d1', 73, 'Módulo: Get started with Real-Time Intelligence', M + 'get-started-kusto-fabric/', 'O mapa do tempo real e o básico de KQL.'],
      ['d2', 57, 'Módulo: Use Eventstream in Microsoft Fabric', M + 'explore-event-streams-microsoft-fabric/', 'Fontes, transformações e destinos de um eventstream.'],
      ['d3', 67, 'Módulo: Work with real-time data in an Eventhouse', M + 'query-data-kql-database-microsoft-fabric/', 'Consultas KQL, tabelas nativas × shortcuts.'],
      ['d4', 15, 'Doc: janelas (windowing) em KQL e no Eventstream', L + 'kusto/query/window-functions', 'No Eventstream, veja as janelas do operador Group by: ' + F + 'real-time-intelligence/event-streams/process-events-using-event-processor-editor'],
      ['d5', 15, 'Doc: query acceleration e Spark structured streaming', F + 'real-time-intelligence/query-acceleration-overview', 'Shortcut com e sem aceleração. Streaming no Spark: ' + F + 'data-engineering/lakehouse-streaming-data'],
      ['d6', 61, 'Módulo: Use Activator in Microsoft Fabric', M + 'use-fabric-activator/', 'Alertas. Leia rápido se o tempo apertar.', true]
    ] },
    { data: '2026-12-15', nome: 'Gestão, monitoramento e simulado', meta: '~3h30', t: [
      ['e1', 46, 'Módulo: Implement CI/CD in Microsoft Fabric', M + 'implement-cicd-in-fabric/', 'Integração com Git, deployment pipelines. Database projects: ' + F + 'data-warehouse/source-control'],
      ['e2', 61, 'Módulo: Monitor activities in Microsoft Fabric', M + 'monitor-fabric-items/', 'Monitor hub, histórico de execução, alertas.'],
      ['e3', 20, 'Doc: configurações do workspace (Spark, domínios, Airflow)', F + 'data-engineering/workspace-admin-settings', 'Domínios: ' + F + 'governance/domains · Airflow: ' + F + 'data-factory/apache-airflow-jobs-concepts'],
      ['e4', 60, 'Simulado oficial (Practice Assessment, versão nova)', 'http://aka.ms/DP700-PA', 'Grátis. Anote no caderno de erros cada tema que errou.'],
      ['e5', 30, 'Revisar os erros do simulado', '', 'Para cada erro: ache a página oficial que responde e escreva uma linha no caderno de erros.'],
      ['e6', 52, 'Módulo: Monitor a Microsoft Fabric data warehouse', M + 'monitor-fabric-data-warehouse/', 'Se sobrar tempo.', true]
    ] },
    { data: '2026-12-16', nome: 'Dia da prova', meta: 'leve', t: [
      ['f1', 20, 'Reler o caderno de erros', '', 'Nada de conteúdo novo hoje.'],
      ['f2', 10, 'Reler o mapa de consulta do Learn (abaixo)', '', 'Saber onde procurar economiza tempo na prova.'],
      ['f3', 120, 'Fazer a prova', '', 'Tenha o documento com foto em mãos e entre cedo para o check-in. A prova tem 100 minutos.']
    ] }
  ];

  /* Páginas oficiais para abrir no Learn durante a prova, quando travar numa questão */
  var CONSULTA = [
    ['Qual armazenamento usar', F + 'fundamentals/decision-guide-data-store'],
    ['Copy activity × dataflow × Spark', F + 'fundamentals/decision-guide-pipeline-dataflow-spark'],
    ['Papéis do workspace (Admin, Member, Contributor, Viewer)', F + 'fundamentals/roles-workspaces'],
    ['Segurança do OneLake: papéis e escopos', F + 'onelake/security/data-access-control-model'],
    ['Máscara dinâmica de dados (warehouse)', F + 'data-warehouse/dynamic-data-masking'],
    ['Expressões de pipeline', F + 'data-factory/expression-language'],
    ['Gatilhos de pipeline (agenda e eventos)', F + 'data-factory/pipeline-storage-event-triggers'],
    ['notebookutils (rodar notebook, parâmetros)', F + 'data-engineering/notebook-utilities'],
    ['Manutenção de tabela do lakehouse', F + 'data-engineering/lakehouse-table-maintenance'],
    ['Desempenho do warehouse', F + 'data-warehouse/guidelines-warehouse-performance'],
    ['Políticas do Eventhouse (cache e retenção)', F + 'real-time-intelligence/data-policies'],
    ['Funções de janela do KQL', L + 'kusto/query/window-functions'],
    ['Monitor hub', F + 'admin/monitoring-hub']
  ];

  var TAREFAS = [];
  DIAS.forEach(function (d, i) { d.t.forEach(function (x) { TAREFAS.push({ id: x[0], dia: i, data: d.data, min: x[1], titulo: x[2], link: x[3], olhar: x[4], opc: !!x[5] }); }); });

  function estado(doc, hoje) {
    doc = doc || {}; hoje = hoje || new Date();
    var f = doc.feitas || {}, k = iso(hoje), obrig = TAREFAS.filter(function (t) { return !t.opc; });
    var feitas = obrig.filter(function (t) { return f[t.id]; }).length;
    var prox = obrig.filter(function (t) { return !f[t.id]; })[0] || null;
    var deHoje = TAREFAS.filter(function (t) { return t.data === k && !t.opc; });
    var prova = doc.prova || PROVA_PADRAO;
    return {
      feitas: feitas, total: obrig.length, pct: Math.round(feitas / obrig.length * 100), prox: prox,
      hoje: TAREFAS.filter(function (t) { return f[t.id] === k; }).length,
      tarefasHoje: deHoje.length, feitasHoje: deHoje.filter(function (t) { return f[t.id]; }).length,
      prova: prova, faltamProva: Math.round((parse(prova) - parse(k)) / 864e5), atrasada: !!(prox && prox.data < k)
    };
  }

  var api = { DIAS: DIAS, TAREFAS: TAREFAS, SECOES: SECOES, CONSULTA: CONSULTA, PROVA_PADRAO: PROVA_PADRAO, iso: iso, parse: parse, estado: estado };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CP_DP700 = api;
})(typeof window !== 'undefined' ? window : globalThis);
