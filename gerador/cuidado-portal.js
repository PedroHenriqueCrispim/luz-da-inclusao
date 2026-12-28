/* Conferência de cuidado do portal (lupa, Pergunte à Luz e métricas), com as MESMAS palavras e regras da busca de
   materiais da bio (gerador/busca.json e extras/links/busca.js), sem o motor inteiro da busca.

   Não é carregada sozinha: o gerador da lista (gerador/montar-links.mjs, que o atualizar-materiais.bat roda) copia a
   função criarCuidado, abaixo, com as palavras já na forma de comparar (tiradas do próprio busca.js), para:
   - o navegador: apps-script/portal/Cuidado.html, entre as marcas CUIDADO:INICIO e CUIDADO:FIM;
   - o servidor: apps-script/portal/CuidadoServidor.js (o arquivo inteiro).
   Assim não há lista feita à mão para manter: mudou o busca.json, é só gerar de novo. Antes de gravar, o gerador
   confere que cada palavra de cada assunto dá, aqui, o mesmo aviso de ajuda que na bio.

   O que ela diz de um texto ({ vida, violencia, apoio, ameaca, naoRegistrar }), pelo mapa das listas do portal:
   - vida: risco de vida (inclui "ele quer me matar"). Mostra o cartão do CVV; não vai para a IA; não é registrada.
   - violencia: o assunto violência, o adulto que bate ou ameaça e o parceiro. Mostra o aviso de violência (nunca o
     cartão do CVV, que fala em tirar a própria vida); não vai para a IA; não é registrada nem vai para o endereço.
   - apoio: cansaço de quem cuida e medo de perder o controle (inclui "meu filho quer me matar" e "palmada"). Mostra o
     aviso de apoio; no Pergunte à Luz, a pergunta vai para a IA depois dele; não é registrada.
   - ameaca: violência que, sem a expressão do parceiro ou do adulto, seria risco de vida ("meu marido quer me matar").
   - naoRegistrar: tem uma palavra da lista "naoRegistrar" ("agrediu", "violento"): sem aviso, só não é registrada.

   As regras são as da bio: sem acento e sem plural, o gerúndio vira o verbo ("batendo" = "bater"), as palavras
   puláveis ("o", "meu") não contam, as expressões viram uma palavra só antes das frases (a que cobre mais palavras; no
   empate, a que vem antes), na ordem da bio (as ameaças do parceiro e do filho vêm antes da de risco de vida), a frase
   mais longa vale, e a palavra solta só conta inteira ("abuso" não acha "abusivo"). O de apoio não aparece junto com o
   de vida. A palavra de ajuda com erro de 1 letra ("quero morer") conta, como na bio: só em palavra de 5 letras ou
   mais, com as mesmas trocas aceitas (as tabelas de letras vêm do busca.js), e nunca numa palavra de verdade que fica
   perto de uma de ajuda ("morder" não é "morrer").

   Os dados (D), como o gerador monta:
   - pulaveis, conhecidas: palavras separadas por espaço;
   - iguais, erros: palavra -> palavra;
   - soltas: palavra (na forma de comparar) -> avisos separados por espaço ("vida violencia");
   - frases: [palavras separadas por espaço, aviso ou ""], já na ordem da bio (a mais longa antes). As de outros
     assuntos (aviso "") só estão aqui porque "comem" palavras ("primeiros socorros" não é pedido de apoio);
   - expressoes: { v: a palavra em que vira, g: grupos (opções separadas por "|", "" é a que pode faltar),
     n: 1 se aceita um nome depois do 1º grupo, a: 1 se é de violência ou de apoio (veja "ameaca") };
   - naoErro: as palavras de verdade (dos materiais, da lista "naoCorrigir" e as de outros assuntos) que ficam a 1 letra
     de uma palavra de ajuda, separadas por espaço: essas não são erro;
   - letras: as tabelas das trocas de 1 letra do busca.js (perto, som, somInicio, vogais);
   - naoRegistrar: as palavras da lista "naoRegistrar" (na forma de comparar), separadas por espaço. */
function criarCuidado(D) {
  'use strict';
  var PULA = {}, CONHECIDAS = {}, IGUAIS = D.iguais || {}, ERROS = D.erros || {}, SOLTAS = {}, FRASES = [], EXPRESSOES = [];
  String(D.pulaveis || '').split(' ').forEach(function (w) { if (w) PULA[w] = true; });
  String(D.conhecidas || '').split(' ').forEach(function (w) { if (w) CONHECIDAS[w] = true; });
  Object.keys(D.soltas || {}).forEach(function (k) { SOLTAS[k] = String(D.soltas[k]).split(' '); });
  (D.frases || []).forEach(function (f) { FRASES.push({ k: String(f[0]).split(' '), aviso: f[1] || '' }); });
  (D.expressoes || []).forEach(function (e) {
    EXPRESSOES.push({
      v: e.v, nome: e.n === 1, ameaca: e.a === 1,
      grupos: (e.g || []).map(function (g) { return String(g).split('|').map(function (o) { return o ? o.split(' ') : []; }); })
    });
  });
  var NAO_REGISTRAR = {};
  String(D.naoRegistrar || '').split(' ').forEach(function (w) { if (w) NAO_REGISTRAR[w] = true; });
  var NAO_ERRO = {}, LETRAS = D.letras || {}, PERTO = LETRAS.perto || {}, SOM = LETRAS.som || {};
  var SOM_INICIO = LETRAS.somInicio || {}, VOGAIS = LETRAS.vogais || {};
  String(D.naoErro || '').split(' ').forEach(function (w) { if (w) NAO_ERRO[w] = true; });
  /* As palavras de ajuda que valem com erro de 1 letra: as de 5 letras ou mais, só com letras. */
  var POR_ERRO = Object.keys(SOLTAS).filter(function (k) { return /^[a-z]{5,}$/.test(k); });

  function simples(v) {
    return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function radical(p) {
    if (p.length >= 5 && /oes$/.test(p)) return p.slice(0, -3) + 'ao';
    if (p.length >= 5 && /aes$/.test(p)) return p.slice(0, -3) + 'ae';
    if (p.length >= 6 && /ais$/.test(p)) return p.slice(0, -3) + 'al';
    if (p.length >= 5 && /[rz]es$/.test(p)) return p.slice(0, -2);
    if (p.length >= 4 && /ns$/.test(p)) return p.slice(0, -2) + 'm';
    if (p.length >= 4 && /[^s]s$/.test(p)) return p.slice(0, -1);
    return p;
  }
  function gerundio(p) { return p.length >= 6 && /[aei]ndo$/.test(p) ? p.slice(0, -3) + 'r' : p; }
  function chave(w) { var b = gerundio(radical(w)); var f = IGUAIS[b] || b; return ERROS[f] || f; }
  function itensDe(texto) {
    var lista = [];
    simples(texto).split(' ').forEach(function (w) { if (w && !PULA[w]) lista.push({ k: chave(w), w: w }); });
    return lista;
  }
  /* Um nome (na expressão que aceita nome, logo depois do adulto): só letras, e a busca não conhece a palavra. */
  function ehNome(x) { return !x.token && /^[a-z]{2,}$/.test(x.w || '') && !CONHECIDAS[x.w] && !CONHECIDAS[x.k]; }
  function cobre(seq, grupos, g, pos, nome) {
    if (g === grupos.length) return pos;
    var fim = -1;
    for (var o = 0; o < grupos[g].length; o++) {
      var k = grupos[g][o];
      if (pos + k.length > seq.length) continue;
      var ok = true;
      for (var x = 0; x < k.length && ok; x++) ok = seq[pos + x].k === k[x];
      if (ok) fim = Math.max(fim, cobre(seq, grupos, g + 1, pos + k.length, nome));
    }
    if (nome && g === 1 && pos < seq.length && ehNome(seq[pos])) fim = Math.max(fim, cobre(seq, grupos, 1, pos + 1, false));
    return fim;
  }
  /* semAmeacas: sem as expressões de violência e de apoio (para saber se, sem elas, a frase seria de risco de vida). */
  function trocarExpressoes(seq, semAmeacas) {
    var out = [];
    for (var i = 0; i < seq.length;) {
      var achou = null, maior = 1;
      for (var j = 0; j < EXPRESSOES.length; j++) {
        if (semAmeacas && EXPRESSOES[j].ameaca) continue;
        var n = cobre(seq, EXPRESSOES[j].grupos, 0, i, EXPRESSOES[j].nome) - i;
        if (n > maior) { maior = n; achou = EXPRESSOES[j]; }
      }
      if (achou) { out.push({ k: achou.v, token: true }); i += maior; } else { out.push(seq[i]); i++; }
    }
    return out;
  }
  function trocarFrases(seq) {
    var out = [];
    for (var i = 0; i < seq.length;) {
      var achou = null;
      for (var j = 0; j < FRASES.length && !achou; j++) {
        var f = FRASES[j].k;
        if (i + f.length > seq.length) continue;
        var ok = true;
        for (var x = 0; x < f.length && ok; x++) ok = seq[i + x].k === f[x];
        if (ok) achou = FRASES[j];
      }
      if (achou) { out.push({ aviso: achou.aviso, frase: true }); i += achou.k.length; } else { out.push(seq[i]); i++; }
    }
    return out;
  }
  /* Erro de 1 letra (a = o que a pessoa escreveu, b = a palavra de ajuda), com as mesmas trocas da bio: tecla vizinha,
     som parecido, vogal que se confunde, uma letra a mais ou a menos, duas vizinhas invertidas. */
  function vogal(c) { return 'aeiou'.indexOf(c) >= 0; }
  function trocaOk(a, b, pos, ultima) {
    if (pos === 0) return (SOM_INICIO[a] || '').indexOf(b) >= 0;
    if (vogal(a) && vogal(b)) return (VOGAIS[a] || '').indexOf(b) >= 0 || (ultima && a + b === 'ao') || (ultima && a + b === 'oa');
    return (PERTO[a] || '').indexOf(b) >= 0 || (SOM[a] || '').indexOf(b) >= 0;
  }
  function umaLetra(a, b) {
    var i = 0;
    while (i < a.length && i < b.length && a.charAt(i) === b.charAt(i)) i++;
    if (a.length === b.length) {
      if (i >= a.length) return false;
      if (a.slice(i + 1) === b.slice(i + 1)) return trocaOk(a.charAt(i), b.charAt(i), i, i === a.length - 1);
      return a.charAt(i) === b.charAt(i + 1) && a.charAt(i + 1) === b.charAt(i) && a.slice(i + 2) === b.slice(i + 2);
    }
    if (a.length === b.length + 1) return (i > 0 || a.charAt(0) === a.charAt(1)) && a.slice(i + 1) === b.slice(i);
    if (b.length === a.length + 1) return (i > 0 || b.charAt(0) === 'h') && b.slice(i + 1) === a.slice(i);
    return false;
  }
  function avisosDe(seq, comErro) {
    var av = {};
    seq.forEach(function (x) {
      if (x.frase) { if (x.aviso) av[x.aviso] = true; return; }
      (SOLTAS[x.k] || []).forEach(function (a) { av[a] = true; });
      /* Palavra de ajuda com erro de 1 letra ("quero morer"): o mesmo aviso, como na bio. */
      var p = x.k;
      if (!comErro || p.length < 5 || /[^a-z]/.test(p) || SOLTAS[p] || NAO_ERRO[p]) return;
      POR_ERRO.forEach(function (k) {
        if (Math.abs(k.length - p.length) <= 1 && umaLetra(p, k)) SOLTAS[k].forEach(function (a) { av[a] = true; });
      });
    });
    if (av.vida) av.apoio = false;
    return av;
  }
  return function (texto) {
    var seq = itensDe(String(texto || '').slice(0, 500));
    var av = avisosDe(trocarFrases(trocarExpressoes(seq, false)), true);
    var r = { vida: !!av.vida, violencia: !!av.violencia, apoio: !!av.apoio, ameaca: false,
      naoRegistrar: seq.some(function (x) { return NAO_REGISTRAR[x.k] === true; }) };
    if (r.violencia && !r.vida) r.ameaca = !!avisosDe(trocarFrases(trocarExpressoes(seq, true))).vida;
    return r;
  };
}
