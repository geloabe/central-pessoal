/* Animações próprias dos exercícios em casa — figura vetorial desenhada do zero,
   animada por interpolação de poses (SMIL). Nenhuma imagem de terceiros.
   Uso: animacaoExercicioHTML(id) devolve o SVG do exercício, ou '' se não houver. */
(function () {
  'use strict';
  var reduzido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Pose = posição [x,y] de cada articulação num palco de 120x84 (chão em y=72).
     cab cabeça · omb ombro · cot/mao braço da frente · cot2/mao2 braço de trás
     qua quadril · joe/pe perna da frente · joe2/pe2 perna de trás */
  function P(cab, omb, cot, mao, qua, joe, pe, extra) {
    var p = { cab: cab, omb: omb, cot: cot, mao: mao, qua: qua, joe: joe, pe: pe,
              cot2: cot, mao2: mao, joe2: joe, pe2: pe };
    if (extra) for (var k in extra) p[k] = extra[k];
    return p;
  }
  // em pé, de perfil, braços ao lado do corpo
  var PE = P([60,14],[60,22],[61,36],[61,49],[60,42],[60,57],[60,72],
             { cot2:[58,36], mao2:[58,49], joe2:[57,57], pe2:[57,72] });

  var CENAS = {
    /* ---------- Treino A / E: peito, tríceps, ombro ---------- */
    HA16: { rotulo:'Flexão inclinada no sofá', dur:2.2, destaque:'braco', props:'sofa',
      a:P([88,26],[82,32],[86,44],[90,54],[58,40],[40,56],[24,72]),
      b:P([94,36],[88,42],[82,50],[90,54],[62,48],[42,60],[24,72]) },
    HA3: { rotulo:'Flexão diamante inclinada, mãos juntas', dur:2.2, destaque:'braco', props:'sofa',
      a:P([88,26],[82,32],[84,44],[90,54],[58,40],[40,56],[24,72]),
      b:P([94,36],[88,42],[80,52],[90,54],[62,48],[42,60],[24,72]) },
    HA4: { rotulo:'Mergulho entre duas cadeiras', dur:2.4, destaque:'braco', props:'cadeiras',
      a:P([62,16],[60,24],[60,38],[60,52],[58,42],[66,58],[76,72],{cot2:[56,38],mao2:[52,52]}),
      b:P([64,30],[62,38],[48,44],[60,52],[56,56],[68,64],[78,72],{cot2:[44,44],mao2:[52,52]}) },
    HA9: { rotulo:'Elevação lateral com garrafa', dur:2.6, destaque:'braco', props:'parede garrafa',
      a:P([52,14],[52,22],[40,34],[30,44],[52,42],[52,57],[52,72],{cot2:[64,34],mao2:[66,46],joe2:[56,57],pe2:[56,72]}),
      b:P([52,14],[52,22],[38,26],[24,24],[52,42],[52,57],[52,72],{cot2:[64,34],mao2:[66,46],joe2:[56,57],pe2:[56,72]}) },
    HA10:{ rotulo:'Crucifixo invertido com garrafa', dur:2.6, destaque:'braco', props:'sofa garrafa',
      a:P([86,34],[80,38],[76,52],[74,64],[56,40],[50,57],[48,72],{cot2:[88,48],mao2:[92,54]}),
      b:P([86,34],[80,38],[66,44],[54,40],[56,40],[50,57],[48,72],{cot2:[88,48],mao2:[92,54]}) },
    HA11:{ rotulo:'Tríceps francês acima da cabeça', dur:2.6, destaque:'braco', props:'garrafa',
      a:P([60,16],[60,24],[64,12],[64,2],[60,42],[60,57],[60,72],{cot2:[57,36],mao2:[57,49],joe2:[57,57],pe2:[57,72]}),
      b:P([60,16],[60,24],[66,12],[50,20],[60,42],[60,57],[60,72],{cot2:[57,36],mao2:[57,49],joe2:[57,57],pe2:[57,72]}) },
    HA17:{ rotulo:'Negativa da flexão: descida lenta', dur:4.5, destaque:'braco', lento:true,
      a:P([94,38],[88,44],[88,58],[88,72],[62,50],[42,61],[24,72]),
      b:P([96,62],[90,66],[78,68],[88,72],[64,68],[44,70],[24,72]) },
    HA14:{ rotulo:'Tríceps testa com peso do corpo no sofá', dur:2.4, destaque:'braco', props:'sofa',
      a:P([90,30],[84,36],[88,46],[92,54],[58,44],[40,58],[24,72]),
      b:P([96,42],[90,46],[84,58],[92,54],[60,50],[42,61],[24,72]) },

    /* ---------- Treino B: quadríceps ---------- */
    HB8: { rotulo:'Levantar unilateral da cadeira', dur:3, destaque:'perna', props:'cadeira mochilaPeito',
      a:P([46,18],[46,26],[54,36],[58,44],[46,46],[58,56],[58,72],{joe2:[72,54],pe2:[86,62]}),
      b:P([58,10],[58,18],[64,28],[68,36],[58,38],[58,55],[58,72],{joe2:[74,52],pe2:[88,58]}) },
    HB1: { rotulo:'Agachamento com mochila no peito', dur:2.8, destaque:'perna', props:'mochilaPeito',
      a:PE,
      b:P([62,26],[62,34],[70,42],[72,50],[48,50],[62,58],[60,72],{cot2:[58,42],mao2:[68,50],joe2:[58,58],pe2:[55,72]}) },
    HB7: { rotulo:'Afundo parado com mochila', dur:2.8, destaque:'perna', props:'mochilaCostas',
      a:P([58,12],[58,20],[59,34],[59,47],[58,40],[68,55],[70,72],{joe2:[48,55],pe2:[40,72]}),
      b:P([58,24],[58,32],[59,46],[59,59],[56,52],[70,58],[70,72],{joe2:[46,62],pe2:[40,72]}) },
    HB6: { rotulo:'Panturrilha em pé no degrau', dur:2.6, destaque:'perna', props:'degrau mochilaCostas parede',
      a:P([52,16],[52,24],[64,34],[74,40],[52,44],[52,58],[54,70],{joe2:[48,58],pe2:[50,70]}),
      b:P([52,10],[52,18],[64,28],[74,34],[52,38],[52,54],[54,68],{joe2:[48,54],pe2:[50,68]}) },

    /* ---------- Treino C: costas, bíceps, antebraço ---------- */
    HC8: { rotulo:'Remada unilateral com mochila', dur:2.6, destaque:'braco', props:'sofa mochilaMao',
      a:P([88,34],[82,38],[80,52],[78,66],[56,40],[62,56],[64,72],{cot2:[88,48],mao2:[92,54],joe2:[52,54],pe2:[44,62]}),
      b:P([88,34],[82,38],[68,44],[78,52],[56,40],[62,56],[64,72],{cot2:[88,48],mao2:[92,54],joe2:[52,54],pe2:[44,62]}) },
    HC6: { rotulo:'Remada curvada com mochila', dur:2.6, destaque:'braco', props:'mochilaMao',
      a:P([84,32],[78,36],[74,50],[72,64],[54,40],[52,57],[50,72],{joe2:[48,57],pe2:[44,72]}),
      b:P([84,32],[78,36],[64,42],[72,50],[54,40],[52,57],[50,72],{joe2:[48,57],pe2:[44,72]}) },
    HC14:{ rotulo:'Remada de bruços na beira do sofá', dur:2.6, destaque:'braco', props:'sofaLargo mochilaMao',
      a:P([96,40],[90,44],[88,58],[86,70],[58,46],[40,59],[24,72]),
      b:P([96,40],[90,44],[76,50],[86,58],[58,46],[40,59],[24,72]) },
    HC11:{ rotulo:'Rosca concentrada com mochila', dur:2.6, destaque:'braco', props:'cadeira mochilaMao',
      a:P([52,16],[52,24],[62,38],[72,54],[50,44],[66,54],[68,72],{cot2:[44,36],mao2:[50,48],joe2:[44,56],pe2:[42,72]}),
      b:P([52,16],[52,24],[62,38],[58,26],[50,44],[66,54],[68,72],{cot2:[44,36],mao2:[50,48],joe2:[44,56],pe2:[42,72]}) },
    HC7: { rotulo:'Rosca unilateral com mochila', dur:2.6, destaque:'braco', props:'mochilaMao',
      a:P([60,14],[60,22],[62,36],[63,50],[60,42],[60,57],[60,72],{cot2:[57,36],mao2:[57,49],joe2:[57,57],pe2:[57,72]}),
      b:P([60,14],[60,22],[62,36],[70,26],[60,42],[60,57],[60,72],{cot2:[57,36],mao2:[57,49],joe2:[57,57],pe2:[57,72]}) },
    HC10:{ rotulo:'Rosca martelo com mochila', dur:2.6, destaque:'braco', props:'mochilaMao',
      a:P([60,14],[60,22],[62,36],[63,50],[60,42],[60,57],[60,72],{cot2:[57,36],mao2:[57,49],joe2:[57,57],pe2:[57,72]}),
      b:P([60,14],[60,22],[62,36],[72,28],[60,42],[60,57],[60,72],{cot2:[57,36],mao2:[57,49],joe2:[57,57],pe2:[57,72]}) },
    HC13:{ rotulo:'Rosca inversa, palma para baixo', dur:2.6, destaque:'braco', props:'mochilaMao',
      a:P([60,14],[60,22],[62,36],[64,50],[60,42],[60,57],[60,72],{cot2:[57,36],mao2:[57,49],joe2:[57,57],pe2:[57,72]}),
      b:P([60,14],[60,22],[62,36],[68,24],[60,42],[60,57],[60,72],{cot2:[57,36],mao2:[57,49],joe2:[57,57],pe2:[57,72]}) },
    HC12:{ rotulo:'Rolo de punho: enrolar e desenrolar', dur:3.6, destaque:'braco', props:'rolo',
      a:P([44,14],[44,22],[56,30],[70,34],[44,42],[44,57],[44,72],{cot2:[54,28],mao2:[68,32],joe2:[41,57],pe2:[41,72]}),
      b:P([44,14],[44,22],[56,30],[70,34],[44,42],[44,57],[44,72],{cot2:[54,28],mao2:[68,32],joe2:[41,57],pe2:[41,72]}) },

    /* ---------- Treino D: posterior e glúteo ---------- */
    HD4: { rotulo:'Flexora deslizando com toalha', dur:3, destaque:'perna', props:'toalha',
      a:P([26,60],[32,62],[26,68],[20,72],[56,58],[74,58],[92,70],{joe2:[74,62],pe2:[92,72]}),
      b:P([26,60],[32,62],[26,68],[20,72],[56,52],[72,44],[80,70],{joe2:[72,48],pe2:[80,72]}) },
    HD8: { rotulo:'Stiff com mochila, costas retas', dur:3, destaque:'perna', props:'mochilaMao',
      a:PE,
      b:P([86,34],[80,38],[76,52],[74,66],[56,42],[55,57],[54,72],{joe2:[51,57],pe2:[49,72]}) },
    HD2: { rotulo:'Elevação pélvica com costas no sofá', dur:2.8, destaque:'perna', props:'sofa mochilaQuadril',
      a:P([92,42],[86,46],[80,54],[72,56],[62,58],[74,60],[78,72],{joe2:[74,64],pe2:[78,72]}),
      b:P([92,42],[86,46],[80,50],[70,46],[64,46],[76,54],[78,72],{joe2:[76,58],pe2:[78,72]}) },
    HD1: { rotulo:'Ponte de glúteo unilateral', dur:2.8, destaque:'perna',
      a:P([26,62],[32,64],[26,69],[20,72],[54,64],[70,54],[78,72],{joe2:[84,44],pe2:[98,36]}),
      b:P([26,62],[32,64],[26,69],[20,72],[56,52],[72,48],[78,72],{joe2:[86,34],pe2:[100,26]}) },
    HD10:{ rotulo:'Panturrilha sentado com mochila', dur:2.6, destaque:'perna', props:'cadeira degrau mochilaQuadril',
      a:P([48,16],[48,24],[58,36],[66,46],[48,46],[66,50],[68,66],{joe2:[64,54],pe2:[66,66]}),
      b:P([48,14],[48,22],[58,34],[66,44],[48,44],[66,48],[68,62],{joe2:[64,52],pe2:[66,62]}) },

    /* ---------- Core ---------- */
    HK9: { rotulo:'Abdominal inverso com torção', dur:2.8, destaque:'tronco',
      a:P([24,64],[30,66],[24,70],[16,72],[56,66],[70,54],[66,68],{joe2:[74,56],pe2:[70,70]}),
      b:P([24,64],[30,66],[24,70],[16,72],[52,58],[58,42],[48,54],{joe2:[62,44],pe2:[52,56]}) },
    HK7: { rotulo:'Abdominal curto', dur:2.4, destaque:'tronco', props:'mochilaPeitoDeitado',
      a:P([24,64],[30,66],[36,60],[42,56],[56,66],[72,54],[78,72],{joe2:[72,58],pe2:[78,72]}),
      b:P([34,52],[38,56],[44,54],[50,56],[56,66],[72,54],[78,72],{joe2:[72,58],pe2:[78,72]}) },
    HK6: { rotulo:'Prancha lateral com elevação de quadril', dur:2.8, destaque:'tronco',
      a:P([30,34],[36,40],[34,56],[34,72],[62,56],[84,64],[104,70],{cot2:[48,50],mao2:[56,58],joe2:[84,68],pe2:[104,72]}),
      b:P([30,26],[36,32],[34,52],[34,72],[62,42],[84,56],[104,68],{cot2:[48,42],mao2:[56,50],joe2:[84,60],pe2:[104,70]}) },
    HK5: { rotulo:'Dead bug: braço e perna opostos', dur:3.2, destaque:'tronco',
      a:P([24,64],[30,66],[34,52],[36,38],[56,66],[66,52],[66,66],{cot2:[30,54],mao2:[30,40],joe2:[70,54],pe2:[70,68]}),
      b:P([24,64],[30,66],[20,54],[8,48],[56,66],[78,60],[96,62],{cot2:[30,54],mao2:[30,40],joe2:[70,54],pe2:[70,68]}) },

    /* ---------- Mobilidade ---------- */
    HM1: { rotulo:'Gato-vaca, lento', dur:4, destaque:'tronco',
      a:P([92,40],[86,44],[86,58],[86,72],[56,38],[52,56],[44,72],{joe2:[52,60],pe2:[44,72]}),
      b:P([92,52],[86,52],[86,62],[86,72],[56,50],[52,60],[44,72],{joe2:[52,64],pe2:[44,72]}) },
    HM2: { rotulo:'90/90 de quadril', dur:3.6, destaque:'perna',
      a:P([60,18],[60,26],[48,40],[40,54],[60,48],[80,52],[92,66],{cot2:[72,40],mao2:[80,54],joe2:[42,52],pe2:[30,66]}),
      b:P([60,18],[60,26],[48,40],[40,54],[60,48],[42,52],[30,66],{cot2:[72,40],mao2:[80,54],joe2:[78,52],pe2:[90,66]}) },
    HM3: { rotulo:'Alongamento do flexor do quadril ajoelhado', dur:3.6, destaque:'perna',
      a:P([58,14],[58,22],[59,36],[59,49],[58,42],[72,54],[74,72],{joe2:[48,60],pe2:[36,70]}),
      b:P([64,14],[64,22],[65,36],[65,49],[64,42],[78,52],[80,72],{joe2:[50,62],pe2:[36,70]}) },
    HM4: { rotulo:'Posterior com toalha, deitado', dur:3.6, destaque:'perna', props:'toalhaPe',
      a:P([24,64],[30,66],[44,58],[58,48],[54,66],[66,50],[72,34],{joe2:[74,64],pe2:[94,70]}),
      b:P([24,64],[30,66],[42,54],[54,42],[54,66],[64,46],[66,28],{joe2:[74,64],pe2:[94,70]}) },
    HM5: { rotulo:'Abertura torácica deitado de lado', dur:3.6, destaque:'braco',
      a:P([28,58],[36,60],[52,58],[68,58],[58,62],[76,58],[92,64],{cot2:[52,64],mao2:[68,64],joe2:[76,66],pe2:[92,70]}),
      b:P([28,54],[36,56],[44,42],[38,26],[58,62],[76,58],[92,64],{cot2:[52,64],mao2:[68,64],joe2:[76,66],pe2:[92,70]}) },
    HM6: { rotulo:'Ponte de glúteo', dur:2.8, destaque:'perna',
      a:P([26,62],[32,64],[26,69],[20,72],[54,64],[70,54],[78,72],{joe2:[70,58],pe2:[78,72]}),
      b:P([26,62],[32,64],[26,69],[20,72],[56,52],[72,48],[78,72],{joe2:[72,52],pe2:[78,72]}) },

    /* ---------- Cardio ---------- */
    HR6: { rotulo:'Marcha acelerada no lugar', dur:1.1, destaque:'perna',
      a:P([60,12],[60,20],[50,32],[44,42],[60,40],[72,48],[70,64],{cot2:[70,32],mao2:[76,42],joe2:[52,54],pe2:[48,72]}),
      b:P([60,12],[60,20],[70,32],[76,42],[60,40],[52,54],[48,72],{cot2:[50,32],mao2:[44,42],joe2:[72,48],pe2:[70,64]}) },
    HR7: { rotulo:'Boxe no ar (sombra)', dur:1.2, destaque:'braco',
      a:P([54,14],[54,22],[66,28],[82,28],[54,42],[64,56],[66,72],{cot2:[62,34],mao2:[66,24],joe2:[44,56],pe2:[38,72]}),
      b:P([54,14],[54,22],[62,34],[66,24],[54,42],[64,56],[66,72],{cot2:[66,28],mao2:[82,28],joe2:[44,56],pe2:[38,72]}) },
    HR8: { rotulo:'Passo lateral com toque', dur:1.6, destaque:'perna',
      a:P([60,12],[60,20],[46,30],[36,38],[60,40],[48,56],[38,72],{cot2:[74,30],mao2:[84,38],joe2:[72,56],pe2:[82,72]}),
      b:P([60,12],[60,20],[50,32],[44,44],[60,40],[58,56],[56,72],{cot2:[70,32],mao2:[76,44],joe2:[64,56],pe2:[66,72]}) }
  };

  var PROPS = {
    sofa:      '<rect x="84" y="52" width="34" height="9" rx="3" class="anim-prop"/><rect x="110" y="34" width="8" height="27" rx="3" class="anim-prop"/><rect x="88" y="61" width="4" height="11" class="anim-prop"/><rect x="110" y="61" width="4" height="11" class="anim-prop"/>',
    sofaLargo: '<rect x="30" y="50" width="86" height="10" rx="3" class="anim-prop"/><rect x="108" y="32" width="8" height="28" rx="3" class="anim-prop"/><rect x="36" y="60" width="4" height="12" class="anim-prop"/><rect x="104" y="60" width="4" height="12" class="anim-prop"/>',
    cadeira:   '<rect x="30" y="44" width="30" height="6" rx="2" class="anim-prop"/><rect x="30" y="24" width="6" height="26" class="anim-prop"/><rect x="33" y="50" width="4" height="22" class="anim-prop"/><rect x="53" y="50" width="4" height="22" class="anim-prop"/>',
    cadeiras:  '<rect x="34" y="50" width="24" height="6" rx="2" class="anim-prop"/><rect x="34" y="30" width="6" height="26" class="anim-prop"/><rect x="37" y="56" width="4" height="16" class="anim-prop"/><rect x="62" y="50" width="24" height="6" rx="2" class="anim-prop"/><rect x="80" y="30" width="6" height="26" class="anim-prop"/><rect x="79" y="56" width="4" height="16" class="anim-prop"/>',
    degrau:    '<rect x="38" y="68" width="34" height="5" rx="2" class="anim-prop"/>',
    parede:    '<rect x="78" y="8" width="5" height="64" rx="2" class="anim-prop"/>',
    toalha:    '<rect x="78" y="69" width="22" height="4" rx="2" class="anim-prop"/>'
  };

  function anim(attr, va, vb, dur, lento) {
    if (reduzido || va === vb) return '';
    var tempos = lento ? '0;0.75;1' : '0;0.5;1';
    var splines = lento ? '0.3 0 0.6 1;0.4 0 0.6 1' : '0.42 0 0.58 1;0.42 0 0.58 1';
    return '<animate attributeName="' + attr + '" values="' + va + ';' + vb + ';' + va +
      '" keyTimes="' + tempos + '" calcMode="spline" keySplines="' + splines +
      '" dur="' + dur + 's" repeatCount="indefinite"/>';
  }
  function linha(cena, j1, j2, classe) {
    var a = cena.a, b = cena.b;
    return '<line class="' + classe + '" x1="' + a[j1][0] + '" y1="' + a[j1][1] +
      '" x2="' + a[j2][0] + '" y2="' + a[j2][1] + '">' +
      anim('x1', a[j1][0], b[j1][0], cena.dur, cena.lento) +
      anim('y1', a[j1][1], b[j1][1], cena.dur, cena.lento) +
      anim('x2', a[j2][0], b[j2][0], cena.dur, cena.lento) +
      anim('y2', a[j2][1], b[j2][1], cena.dur, cena.lento) + '</line>';
  }
  function peso(cena, junta, classe, w, h, dx, dy) {
    var a = cena.a[junta], b = cena.b[junta];
    return '<rect class="' + classe + '" x="' + (a[0] + dx) + '" y="' + (a[1] + dy) +
      '" width="' + w + '" height="' + h + '" rx="3">' +
      anim('x', a[0] + dx, b[0] + dx, cena.dur, cena.lento) +
      anim('y', a[1] + dy, b[1] + dy, cena.dur, cena.lento) + '</rect>';
  }

  function svg(id) {
    var cena = CENAS[id];
    if (!cena) return '';
    var props = (cena.props || '').split(' ');
    var tem = function (n) { return props.indexOf(n) >= 0; };
    var s = '<svg viewBox="0 0 120 84" role="img" aria-label="Animação: ' + cena.rotulo + '">';
    s += '<line class="anim-chao" x1="6" y1="72" x2="114" y2="72"/>';
    ['sofa', 'sofaLargo', 'cadeira', 'cadeiras', 'degrau', 'parede', 'toalha'].forEach(function (n) {
      if (tem(n)) s += PROPS[n];
    });
    if (tem('rolo')) { // cabo + corda + sacola que sobe e desce
      s += '<line class="anim-prop-forte" x1="62" y1="33" x2="80" y2="33"/>';
      s += '<line class="anim-corda" x1="71" y1="33" x2="71" y2="64">' +
        (reduzido ? '' : '<animate attributeName="y2" values="64;40;64" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" dur="' + cena.dur + 's" repeatCount="indefinite"/>') + '</line>';
      s += '<rect class="anim-peso" x="64" y="64" width="14" height="9" rx="3">' +
        (reduzido ? '' : '<animate attributeName="y" values="64;40;64" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.42 0 0.58 1;0.42 0 0.58 1" dur="' + cena.dur + 's" repeatCount="indefinite"/>') + '</rect>';
    }
    if (tem('toalhaPe')) s += linha(cena, 'mao', 'pe', 'anim-corda');
    // membros de trás (apagados), tronco, membros da frente, cabeça
    s += linha(cena, 'omb', 'cot2', 'anim-longe') + linha(cena, 'cot2', 'mao2', 'anim-longe');
    s += linha(cena, 'qua', 'joe2', 'anim-longe') + linha(cena, 'joe2', 'pe2', 'anim-longe');
    s += linha(cena, 'omb', 'qua', 'anim-tronco' + (cena.destaque === 'tronco' ? ' anim-destaque' : ''));
    s += linha(cena, 'qua', 'joe', 'anim-membro' + (cena.destaque === 'perna' ? ' anim-destaque' : ''));
    s += linha(cena, 'joe', 'pe', 'anim-membro' + (cena.destaque === 'perna' ? ' anim-destaque' : ''));
    s += linha(cena, 'omb', 'cot', 'anim-membro' + (cena.destaque === 'braco' ? ' anim-destaque' : ''));
    s += linha(cena, 'cot', 'mao', 'anim-membro' + (cena.destaque === 'braco' ? ' anim-destaque' : ''));
    s += '<circle class="anim-cabeca" r="5.5" cx="' + cena.a.cab[0] + '" cy="' + cena.a.cab[1] + '">' +
      anim('cx', cena.a.cab[0], cena.b.cab[0], cena.dur, cena.lento) +
      anim('cy', cena.a.cab[1], cena.b.cab[1], cena.dur, cena.lento) + '</circle>';
    if (tem('mochilaMao')) s += peso(cena, 'mao', 'anim-peso', 13, 11, -6, -2);
    if (tem('garrafa')) s += peso(cena, 'mao', 'anim-garrafa', 6, 11, -3, -3);
    if (tem('mochilaPeito')) s += peso(cena, 'omb', 'anim-peso', 13, 12, 2, 4);
    if (tem('mochilaPeitoDeitado')) s += peso(cena, 'omb', 'anim-peso', 13, 12, -2, -15);
    if (tem('mochilaCostas')) s += peso(cena, 'omb', 'anim-peso', 12, 14, -14, 2);
    if (tem('mochilaQuadril')) s += peso(cena, 'qua', 'anim-peso', 14, 10, -7, -11);
    return s + '</svg>';
  }

  var css = document.createElement('style');
  css.textContent =
    '.ex-anim{display:flex;align-items:center;gap:12px;margin:10px 0 2px;padding:8px 12px;' +
    'border-radius:14px;background:var(--acc-soft,rgba(116,64,219,.08))}' +
    '.ex-anim svg{width:118px;height:82px;flex:0 0 auto}' +
    '.ex-anim .anim-rotulo{font-size:13px;line-height:1.4;color:var(--t-muted,#93807a)}' +
    '.ex-anim line{stroke-linecap:round}' +
    '.anim-chao{stroke:var(--t-line,#e5d5de);stroke-width:2}' +
    '.anim-prop{fill:var(--t-realce,#f2e8fa)}' +
    '.anim-prop-forte{stroke:var(--t-muted,#93807a);stroke-width:3}' +
    '.anim-corda{stroke:var(--t-muted,#93807a);stroke-width:1.6;stroke-dasharray:3 2}' +
    '.anim-longe{stroke:var(--t-muted,#93807a);stroke-width:4;opacity:.4}' +
    '.anim-tronco{stroke:var(--t-ink,#5f4650);stroke-width:6}' +
    '.anim-membro{stroke:var(--t-ink,#5f4650);stroke-width:4.5}' +
    '.anim-destaque{stroke:var(--t-accent,#7440DB)}' +
    '.anim-cabeca{fill:var(--t-ink,#5f4650)}' +
    '.anim-peso{fill:var(--t-accent,#7440DB);opacity:.85}' +
    '.anim-garrafa{fill:#4aa3c7;opacity:.9}' +
    '@media (prefers-reduced-motion: reduce){.ex-anim svg *{animation:none!important}}';
  document.head.appendChild(css);

  window.animacaoExercicioHTML = function (id) {
    var cena = CENAS[id];
    if (!cena) return '';
    return '<div class="ex-anim" aria-hidden="false">' + svg(id) +
      '<span class="anim-rotulo">' + cena.rotulo + '</span></div>';
  };
  window.ANIMACOES_TREINO = Object.keys(CENAS);

  /* Pausa as animações fora da tela (economia de bateria/processamento).
     Os cards são re-renderizados; um MutationObserver registra os novos. */
  if (!reduzido && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var el = e.target;
        if (el.pauseAnimations) { e.isIntersecting ? el.unpauseAnimations() : el.pauseAnimations(); }
      });
    }, { rootMargin: '80px' });
    var registrar = function (raiz) {
      raiz.querySelectorAll && raiz.querySelectorAll('.ex-anim svg').forEach(function (el) {
        if (!el.dataset.animObs) { el.dataset.animObs = '1'; io.observe(el); }
      });
    };
    new MutationObserver(function () { registrar(document); })
      .observe(document.documentElement, { childList: true, subtree: true });
  }
})();
