/* Regras da busca de "Materiais para imprimir" (/links/materiais/). O MESMO arquivo serve à página e ao gerador
   (o gerador do site roda este código para montar o índice): não há duas cópias das regras para manter.
   As PALAVRAS (comuns, iguais, frases, assuntos, avisos) chegam prontas, num bloco de dados que o gerador põe na
   página; aqui fica só o jeito de comparar. Roda só no aparelho: nada do que a pessoa digita vai para algum servidor. Sem biblioteca. */
(function (raiz) {
  'use strict';

  /* Minúsculas e sem acento: "oração" e "oracao" são a mesma palavra. */
  function simples(v) {
    return String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }
  /* Plural para singular: "rotinas" acha "rotina", "emoções" acha "emoção". */
  function radical(p) {
    if (p.length >= 5 && /oes$/.test(p)) return p.slice(0, -3) + 'ao';
    if (p.length >= 5 && /aes$/.test(p)) return p.slice(0, -3) + 'ae';
    if (p.length >= 6 && /ais$/.test(p)) return p.slice(0, -3) + 'al';
    if (p.length >= 5 && /[rz]es$/.test(p)) return p.slice(0, -2);
    if (p.length >= 4 && /ns$/.test(p)) return p.slice(0, -2) + 'm';
    if (p.length >= 4 && /[^s]s$/.test(p)) return p.slice(0, -1);
    return p;
  }
  /* Gerúndio vira o verbo: "batendo" acha "bater", "dormindo" acha "dormir". Só com 6 letras ou mais ("lindo" fica). */
  function gerundio(p) {
    return p.length >= 6 && /[aei]ndo$/.test(p) ? p.slice(0, -3) + 'r' : p;
  }

  /* ---- Erro de digitação: troca aceita entre teclas vizinhas no teclado do celular, entre letras de som parecido
     (s/z, s/c, c/k, q/k, g/j, x/s, x/z, l/u, m/n) e entre as vogais que se confundem (e/i, o/u, e as vizinhas i/o, i/u).
     a/o só na última letra, que é o feminino ("agitada" acha "agitado"). Assim "autismu" vira "autismo", mas "cantar"
     não vira "contar", nem "morde" vira "morte" (d e t não são vizinhas). A 1ª letra quase nunca sai errada: nela,
     só a troca de som ("saqueu"), a letra dobrada ("aautismo") e o h que não se ouve ("istoria"). ---- */
  var TECLAS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  var PERTO = {};
  TECLAS.forEach(function (linha, r) {
    for (var i = 0; i < linha.length; i++) {
      var cima = TECLAS[r - 1] || '', baixo = TECLAS[r + 1] || '';
      PERTO[linha[i]] = (linha[i - 1] || '') + (linha[i + 1] || '') + (cima[i] || '') + (cima[i + 1] || '') +
        (baixo[i - 1] || '') + (baixo[i] || '');
    }
  });
  var SOM = { s: 'zcx', z: 'sx', c: 'sk', k: 'cq', q: 'k', g: 'j', j: 'g', x: 'sz', l: 'u', u: 'l', m: 'n', n: 'm' };
  var SOM_INICIO = { s: 'zcx', z: 'sx', c: 'sk', k: 'cq', q: 'k', g: 'j', j: 'g', x: 'sz' };
  var VOGAIS = { e: 'i', i: 'eou', o: 'ui', u: 'oi' };
  function vogal(c) { return 'aeiou'.indexOf(c) >= 0; }
  function trocaOk(a, b, pos, ultima) {
    if (pos === 0) return (SOM_INICIO[a] || '').indexOf(b) >= 0;
    if (vogal(a) && vogal(b)) return (VOGAIS[a] || '').indexOf(b) >= 0 || (ultima && a + b === 'ao') || (ultima && a + b === 'oa');
    return (PERTO[a] || '').indexOf(b) >= 0 || (SOM[a] || '').indexOf(b) >= 0;
  }
  /* A 1 letra de distância (a = busca, b = palavra dos materiais): uma letra a mais, uma a menos, uma trocada (como
     acima) ou duas vizinhas invertidas. */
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
  /* Palavra da busca "bate" com o nome de uma aba ou de uma parte do Luz Kids: igual, ou o mesmo começo de 5 letras
     ou mais com diferença só no fim ("professora" e "professores", "atividade" e "atividades"). */
  function bate(q, g) {
    if (q === g) return true;
    if (q.length < 5 || g.length < 5) return false;
    var i = 0;
    while (i < q.length && i < g.length && q.charAt(i) === g.charAt(i)) i++;
    return i >= 5 && i >= Math.min(q.length, g.length) - 2;
  }

  function conjunto(lista) {
    var c = {};
    (lista || []).forEach(function (p) { var s = simples(p); if (s) c[s] = true; });
    return c;
  }

  /* As regras com as palavras da busca (as que a página recebe do gerador). */
  function criar(dados) {
    dados = dados || {};
    var COMUNS = conjunto(dados.comuns), PULA = conjunto(dados.pulaveis), SOZINHAS = conjunto(dados.sozinhas);
    var IGUAIS = {}, ERROS = {}, GRAFIA_ERROS = {}, VIZINHAS = {};
    Object.keys(dados.iguais || {}).forEach(function (k) { IGUAIS[simples(k)] = simples(dados.iguais[k]); });
    Object.keys(dados.erros || {}).forEach(function (k) {
      ERROS[simples(k)] = simples(dados.erros[k]);
      GRAFIA_ERROS[simples(dados.erros[k])] = dados.erros[k];
    });

    function base(w) { return gerundio(radical(w)); }
    /* A forma de comparar uma palavra: sem plural, sem gerúndio e com a palavra igual ("autista" vale "autismo"). */
    function forma(w) { var b = base(w); return IGUAIS[b] || b; }
    /* ...e com o erro comum já corrigido ("tdh" vale "tdah"). */
    function chave(w) { var f = forma(w); return ERROS[f] || f; }
    Object.keys(dados.vizinhas || {}).forEach(function (k) { VIZINHAS[forma(simples(k))] = forma(simples(dados.vizinhas[k])); });
    var NAO_CORRIGIR = {};
    (dados.naoCorrigir || []).forEach(function (p) { var s = simples(p); if (s) { NAO_CORRIGIR[s] = true; NAO_CORRIGIR[forma(s)] = true; } });

    /* Frases: a sequência de palavras (sem as "puláveis", cada uma na forma de comparar) vira uma palavra só. Vale a
       frase mais longa; uma palavra que já entrou numa frase do assunto não entra em outra. */
    function itensDe(texto) {
      var lista = [];
      simples(texto).split(' ').forEach(function (w) {
        if (w && !PULA[w]) lista.push({ k: chave(w), w: w, b: base(w), f: forma(w) });
      });
      return lista;
    }
    function trocarFrases(seq, frases, fim) {
      var out = [];
      for (var i = 0; i < seq.length;) {
        var achou = null;
        for (var j = 0; j < frases.length && !achou; j++) {
          var f = frases[j].k;
          if (i + f.length > seq.length) continue;
          var ok = true;
          for (var x = 0; x < f.length && ok; x++) ok = !seq[i + x].fim && seq[i + x].k === f[x];
          if (ok) achou = frases[j];
        }
        if (achou) { out.push({ k: achou.vira, token: true, fim: !!fim }); i += achou.k.length; } else { out.push(seq[i]); i++; }
      }
      return out;
    }
    function porTamanho(a, b) { return b.k.length - a.k.length; }
    /* "combinar": uma palavra de cada grupo, nessa ordem; "" é a palavra que pode faltar. [["pai", "mãe"], ["", "me"],
       ["bate"]] vale "pai bate", "pai me bate", "mãe bate" e "mãe me bate". Esta lista de frases serve só ao gerador,
       para conferir cada uma: a busca não monta as combinações (veja abaixo). */
    function frasesDaExpressao(e) {
      var feitas = [''];
      (e.combinar || []).forEach(function (g) {
        var novas = [];
        feitas.forEach(function (a) { (g || []).forEach(function (p) { novas.push(p ? (a ? a + ' ' + p : p) : a); }); });
        feitas = novas;
      });
      return (e.frases || []).concat(e.combinar ? feitas.filter(Boolean) : []);
    }
    /* As expressões são comparadas grupo por grupo, sem montar todas as combinações: com os adultos, os lugares ("da
       igreja") e os verbos, seriam dezenas de milhares de frases, e o celular demoraria para abrir a página. Cada grupo
       guarda as suas opções já na forma de comparar ([] é a palavra que pode faltar); a frase escrita é um grupo de uma
       opção só. O resultado é o mesmo das frases montadas. */
    function chavesDe(f) { return itensDe(f).map(function (x) { return x.k; }); }
    /* As palavras que a busca conhece: as das regras destas palavras da busca (comuns, puláveis, iguais, erros, vizinhas,
       as que não se corrigem, as das expressões que aceitam nome e dos lugares, a palavra solta de um assunto e as de
       "juntas"). A que só aparece dentro de uma frase de assunto não conta ("maria", de "maria da penha"), nem a dos
       materiais (nomes da Bíblia, como "João"), nem a das outras expressões: senão cada expressão nova tiraria nomes e
       sobrenomes ("cruz", de "morreu na cruz"; "coelho", do luto) e "o pastor Cruz bateu no meu filho" perderia o aviso.
       Serve só à expressão com "aceitaNome" (abaixo). */
    var CONHECIDAS = {};
    function conhecer(p) {
      simples(p).split(' ').forEach(function (w) { if (w) { CONHECIDAS[w] = true; CONHECIDAS[chave(w)] = true; } });
    }
    [dados.comuns, dados.pulaveis, dados.sozinhas, dados.naoCorrigir].forEach(function (l) { (l || []).forEach(conhecer); });
    [dados.iguais, dados.erros, dados.vizinhas].forEach(function (o) {
      Object.keys(o || {}).forEach(function (k) { conhecer(k); conhecer(o[k]); });
    });
    (dados.expressoes || []).forEach(function (e) {
      if (e.aceitaNome !== true) return;
      (e.frases || []).forEach(conhecer);
      (e.combinar || []).forEach(function (g) { (g || []).forEach(conhecer); });
    });
    Object.keys(dados.lugares || {}).forEach(function (nome) { (dados.lugares[nome].palavras || []).forEach(conhecer); });
    (dados.assuntos || []).forEach(function (a) {
      (a.palavras || []).forEach(function (p) { if (itensDe(p).length === 1) conhecer(p); });
      (a.juntas || []).forEach(function (g) { (g || []).forEach(conhecer); });
    });
    /* Um nome: só letras (2 ou mais), e a busca não conhece a palavra. */
    function ehNome(x) { return !x.token && /^[a-z]{2,}$/.test(x.w || '') && !CONHECIDAS[x.w] && !CONHECIDAS[x.k]; }
    var EXPRESSOES = [];
    (dados.expressoes || []).forEach(function (e) {
      (e.frases || []).forEach(function (f) { EXPRESSOES.push({ grupos: [[chavesDe(f)]], vira: e.vira }); });
      if (e.combinar) EXPRESSOES.push({ grupos: e.combinar.map(function (g) { return (g || []).map(chavesDe); }), vira: e.vira, nome: e.aceitaNome === true });
    });
    /* Até onde a expressão vai na sequência, a partir de pos (a combinação mais longa; -1 se nenhuma). Com "aceitaNome",
       logo depois do 1º grupo (o adulto) pode vir um nome, uma palavra só: "o pastor João bateu no meu filho" vale como
       "o pastor bateu no meu filho". "meu filho João bateu no primo" não vale: "filho" não está no 1º grupo. */
    function cobre(seq, grupos, g, pos, nome) {
      if (g === grupos.length) return pos;
      var fim = -1;
      for (var o = 0; o < grupos[g].length; o++) {
        var k = grupos[g][o];
        if (pos + k.length > seq.length) continue;
        var ok = true;
        for (var x = 0; x < k.length && ok; x++) ok = !seq[pos + x].fim && seq[pos + x].k === k[x];
        if (ok) fim = Math.max(fim, cobre(seq, grupos, g + 1, pos + k.length, nome));
      }
      if (nome && g === 1 && pos < seq.length && !seq[pos].fim && ehNome(seq[pos])) fim = Math.max(fim, cobre(seq, grupos, 1, pos + 1, false));
      return fim;
    }
    /* Em cada ponto vale a expressão que cobre mais palavras (2 ou mais); no empate, a que vem antes no busca.json. */
    function trocarExpressoes(seq) {
      var out = [];
      for (var i = 0; i < seq.length;) {
        var achou = null, maior = 1;
        for (var j = 0; j < EXPRESSOES.length; j++) {
          var n = cobre(seq, EXPRESSOES[j].grupos, 0, i, EXPRESSOES[j].nome) - i;
          if (n > maior) { maior = n; achou = EXPRESSOES[j]; }
        }
        if (achou) { out.push({ k: achou.vira, token: true, fim: false }); i += maior; } else { out.push(seq[i]); i++; }
      }
      return out;
    }
    function chavesDaFrase(texto) {
      return trocarExpressoes(itensDe(texto)).map(function (x) { return x.k; });
    }

    /* Assuntos (as linhas de "assuntos" das palavras da busca): palavra solta, frase, frase que só ordena e "juntas". */
    var LINHAS = {}, FRASES = [], ORDENA = [], JUNTAS = [], GATILHO = {};
    function gatilho(k, id) {
      var l = GATILHO[k] || (GATILHO[k] = []);
      if (l.indexOf(id) < 0) l.push(id);
    }
    (dados.assuntos || []).forEach(function (a) {
      var L = { id: a.id, token: '_' + a.id, aviso: a.aviso || null, lugar: a.lugar || null, soltas: [], vocab: {} };
      LINHAS[a.id] = L;
      gatilho(L.token, a.id);
      (a.palavras || []).forEach(function (p) {
        var k = chavesDaFrase(p);
        k.forEach(function (w) { L.vocab[w] = true; });
        if (k.length === 1) { gatilho(k[0], a.id); if (L.soltas.indexOf(k[0]) < 0) L.soltas.push(k[0]); } else if (k.length > 1) FRASES.push({ k: k, vira: L.token, linha: a.id });
      });
      (a.ordena || []).forEach(function (p) { var k = chavesDaFrase(p); if (k.length) ORDENA.push({ k: k, linha: a.id }); });
      if (a.juntas) {
        JUNTAS.push({
          linha: a.id, vira: L.token,
          grupos: a.juntas.map(function (g) { var c = {}; g.forEach(function (p) { chavesDaFrase(p).forEach(function (k) { c[k] = true; }); }); return c; })
        });
      }
    });
    FRASES.sort(porTamanho);
    ORDENA.sort(porTamanho);
    var LUGARES = {}, DE_LUGAR = {};
    Object.keys(dados.lugares || {}).forEach(function (nome) {
      var L = dados.lugares[nome];
      var c = {};
      (L.palavras || []).forEach(function (p) { chavesDaFrase(p).forEach(function (k) { c[k] = true; }); });
      LUGARES[nome] = { palavras: c, crise: L.crise || null, rotina: L.rotina || null };
      Object.keys(c).forEach(function (k) { DE_LUGAR[k] = true; });
    });
    var AVISOS = dados.avisos || {};
    var ORDEM_AVISOS = Object.keys(AVISOS);
    /* Os avisos na ordem das chaves de "avisos". O de apoio (cansaço) não repete o de vida: os dois têm o 188. */
    function ordenarAvisos(avisos) {
      avisos.sort(function (a, b) { return ORDEM_AVISOS.indexOf(a) - ORDEM_AVISOS.indexOf(b); });
      if (avisos.indexOf('vida') >= 0) avisos = avisos.filter(function (a) { return a !== 'apoio'; });
      return avisos;
    }
    /* Palavra de ajuda agora ("guardar": false): a busca não fica guardada no histórico da aba. */
    function deAjuda(a) { return !!(AVISOS[a] && AVISOS[a].guardar === false); }

    /* Fica a palavra? Sai a que sozinha não diz o assunto ("para", "filho", "não"); dentro de uma frase ela já valeu. */
    function fica(x) { return x.token || !(COMUNS[x.w] || COMUNS[x.b]); }
    /* "criança", "menino": comuns quando vêm com outra palavra ("criança autista" busca "autismo"), mas, sozinhas na
       busca, são a busca ("criança" acha o que é para criança). Por isso ficam no índice dos materiais. */
    function sozinha(x) { return !x.token && (SOZINHAS[x.w] || SOZINHAS[x.b]); }
    function unicos(l) { return l.filter(function (p, i) { return l.indexOf(p) === i; }); }

    /* Índice de um material (o gerador usa): as palavras do texto, já na forma de comparar. As frases dos assuntos não
       entram aqui: quem diz a que assunto o material pertence são as linhas de busca.json. */
    function indice(texto) {
      return unicos(trocarExpressoes(itensDe(texto)).filter(function (x) { return fica(x) || sozinha(x); })
        .map(function (x) { return x.k; }));
    }

    /* A busca da pessoa: as palavras que valem, os assuntos que ela chama, os avisos e o lugar (escola, igreja). */
    function analisar(texto) {
      var trocas = {};
      var seq = itensDe(texto);
      seq.forEach(function (x) { if (x.k !== x.f) trocas[x.f] = x.k; });
      seq = trocarExpressoes(seq);
      seq = trocarFrases(seq, FRASES, true);
      var ordena = [];
      ORDENA.forEach(function (o) {
        for (var i = 0; i + o.k.length <= seq.length; i++) {
          var ok = true;
          for (var x = 0; x < o.k.length && ok; x++) ok = seq[i + x].k === o.k[x];
          if (ok && ordena.indexOf(o.linha) < 0) { ordena.push(o.linha); break; }
        }
      });
      JUNTAS.forEach(function (J) {
        var usados = [];
        J.grupos.forEach(function (g) {
          for (var i = 0; i < seq.length; i++) {
            if (!seq[i].fim && g[seq[i].k] && usados.indexOf(i) < 0) { usados.push(i); return; }
          }
          usados.push(-1);
        });
        if (usados.indexOf(-1) >= 0) return;
        seq = seq.filter(function (x, i) { return usados.indexOf(i) < 0; });
        seq.push({ k: J.vira, token: true, fim: true });
      });
      var ficam = seq.filter(fica);
      if (!ficam.length) ficam = seq.filter(sozinha);
      var q = completar(unicos(ficam.map(function (x) { return x.k; })));
      q.trocas = trocas;
      q.ordena = ordena;
      return q;
    }
    /* Das palavras que valem: os assuntos chamados, os avisos e o lugar. (A correção de digitação usa de novo.) */
    function completar(termos) {
      var linhas = [];
      termos.forEach(function (t) { (GATILHO[t] || []).forEach(function (id) { if (linhas.indexOf(id) < 0) linhas.push(id); }); });
      var avisos = [];
      linhas.forEach(function (id) { var a = LINHAS[id].aviso; if (a && AVISOS[a] && avisos.indexOf(a) < 0) avisos.push(a); });
      avisos = ordenarAvisos(avisos);
      var lugares = [];
      Object.keys(LUGARES).forEach(function (nome) {
        if (termos.some(function (t) { return LUGARES[nome].palavras[t]; })) lugares.push(nome);
      });
      return {
        termos: termos, trocas: {}, linhas: linhas, ordena: [], avisos: avisos, lugares: lugares,
        /* Palavra de ajuda agora (vida, violência, apoio): a busca não fica guardada no histórico da aba. */
        guardar: !avisos.some(deAjuda)
      };
    }

    /* Nota de cada material. itens: { conj, palavras, tit, doTitulo, fr, chave, destaque, href, min, max, copia }.
       Cada palavra achada vale 1 (a vizinha, meio). A expressão inteira do campo "palavras" vale 1 a mais; a palavra no
       título desempata. Na busca parcial (nenhum material tem todas), a palavra do assunto (campo "palavras" e linhas)
       vale 2: pesa mais que a do título. O material da linha do assunto vem antes de todos, na ordem da linha (linha:
       10 - posição, por palavra): "ele morde os amigos" traz o termômetro, e não "Os amigos que abriram o telhado".
       Material sem idade (rotina, prancha) serve para qualquer idade, mas só entra quando há outra palavra. */
    function comeco(palavras, t) {
      if (t.length < 4) return false;
      for (var i = 0; i < palavras.length; i++) if (palavras[i].lastIndexOf(t, 0) === 0) return true;
      return false;
    }
    function casa(conj, palavras, t, inteira) {
      if (inteira ? conj[t] : comeco(palavras, t)) return 1;
      var v = VIZINHAS[t];
      return v && conj[v] ? 0.5 : 0;
    }
    function calcular(itens, q, idade, vocab, parcial) {
      var t = q.termos;
      var inteira = t.map(function (p) { return !!vocab[p]; });
      var frases = [];
      for (var a = 0; a < t.length; a++) {
        for (var b = a + 2; b <= Math.min(t.length, a + 4); b++) frases.push(t.slice(a, b).join('_'));
      }
      /* Lugar: com "escola" na busca, o Conheça o aluno; com "culto", o Guia (crise) ou o Roteiro do culto (rotina). */
      var doLugar = {};
      q.lugares.forEach(function (nome) {
        var L = LUGARES[nome];
        q.linhas.forEach(function (id) {
          var tipo = LINHAS[id].lugar, href = tipo && L[tipo];
          if (href) (doLugar[href] = doLugar[href] || { linhas: {}, palavras: {} }).linhas[id] = true;
          if (href) Object.keys(L.palavras).forEach(function (k) { doLugar[href].palavras[k] = true; });
        });
      });
      var total = 0;
      var notas = itens.map(function (m) {
        if (m.copia) return null;
        var achou = 0, pontos = 0, noTitulo = false, linha = 0;
        var lugar = doLugar[m.href];
        /* Palavra de lugar ("colega", "aula", "culto") só muda a ordem: o material do assunto chamado continua na lista
           mesmo sem ela ("ele mordeu o colega" traz os termômetros, com o Conheça o aluno em 1º). */
        var doAssunto = q.linhas.some(function (id) { return m.destaque[id] !== undefined; });
        /* Palavra das frases do próprio assunto ("rotina", de "mudou a rotina") também não tira da lista o material do
           assunto: "não aceita mudança de rotina" traz os 3 da linha, e não só os 2 que dizem "rotina". */
        var vocab = q.linhas.filter(function (id) { return m.destaque[id] !== undefined || (lugar && lugar.linhas[id]); })
          .map(function (id) { return LINHAS[id].vocab; });
        t.forEach(function (p, i) {
          var v = casa(m.conj, m.palavras, p, inteira[i]);
          var melhor = null;
          (GATILHO[p] || []).forEach(function (id) {
            var r = m.destaque[id];
            if (lugar && lugar.linhas[id]) r = 0;
            if (r !== undefined && (melhor === null || r < melhor)) melhor = r;
          });
          if (melhor !== null) { linha += 10 - Math.min(melhor, 9); if (!v) v = 1; }
          if (!v && ((lugar && lugar.palavras[p]) || (doAssunto && DE_LUGAR[p]))) v = 1;
          if (!v && vocab.some(function (c) { return c[p]; })) v = 1;
          if (v) { achou++; pontos += parcial && v === 1 && m.chave[p] ? 2 : v; }
          if (casa(m.tit, m.doTitulo, p, inteira[i])) noTitulo = true;
        });
        q.ordena.forEach(function (id) { var r = m.destaque[id]; if (r !== undefined) linha += 10 - Math.min(r, 9); });
        frases.forEach(function (f) { if (m.fr[f]) pontos++; });
        var naIdade = idade !== null && m.min !== null && m.min <= idade && idade <= m.max;
        var idadeOk = idade === null || naIdade || (m.min === null && t.length > 0);
        /* Na idade, a faixa mais estreita desempata: em "5 anos", o de 4 a 7 anos vem antes do guia de 2 a 12. Vale
           no máximo 0,2, menos que qualquer palavra. */
        var justa = naIdade ? Math.max(0, 20 - (m.max - m.min)) / 100 : 0;
        var x = {
          todas: achou === t.length && idadeOk, achou: achou + (naIdade ? 1 : 0), linha: linha,
          nota: linha * 100 + (pontos + (naIdade ? 1 : 0)) * 2 + (noTitulo ? 1 : 0) + justa
        };
        if (x.todas) total++;
        return x;
      });
      return { notas: notas, total: total, parcial: false };
    }

    /* Nenhum material tem a palavra, nem começa por ela, e ela tem 5 letras ou mais: busca a palavra escolhida a 1
       letra de distância (a que está em mais materiais). Palavra curta não é corrigida ("laudo" não vira "lado"); palavra
       de assunto ou de aviso também não ("suicídio" não vira outra coisa). */
    function corrigir(t, vocab, vocabLista, alvos) {
      var trocas = {}, mudou = false;
      var novos = t.map(function (p) {
        if (p.length < 5 || vocab[p] || NAO_CORRIGIR[p] || GATILHO[p] || /[^a-z]/.test(p)) return p;
        if (vocabLista.some(function (w) { return w.lastIndexOf(p, 0) === 0; })) return p;
        var melhor = null;
        alvos.forEach(function (w) {
          if (w.length < 5 || Math.abs(w.length - p.length) > 1 || /[^a-z]/.test(w) || !umaLetra(p, w)) return;
          if (!melhor || vocab[w] > vocab[melhor] || (vocab[w] === vocab[melhor] && w < melhor)) melhor = w;
        });
        if (!melhor) return p;
        trocas[p] = melhor;
        mudou = true;
        return melhor;
      });
      if (!mudou) return null;
      return { termos: unicos(novos), trocas: trocas };
    }

    /* A palavra corrigida, escrita como nos materiais (com acento; em minúscula quando aparece assim): o gerador manda
       essas grafias junto com as palavras. */
    var GRAFIAS = dados.grafias || {};
    function grafia(w) { return GRAFIAS[w] || GRAFIA_ERROS[w] || w; }
    /* O que a pessoa escreveu, com as palavras trocadas. Troca só de a/o no fim ("agitada" e "agitado") não aparece. */
    function comoFicou(texto, trocas) {
      return String(texto || '').split(/\s+/).map(function (pal) {
        var r = forma(simples(pal));
        var w = trocas[r];
        if (!w || (w.slice(0, -1) === r.slice(0, -1) && /[ao]$/.test(w) && /[ao]$/.test(r))) return pal;
        return grafia(w);
      }).join(' ');
    }

    /* Texto de um aviso em pedaços, com os links (só tel: e o site do CVV). */
    function pedacosDoAviso(id) {
      var a = AVISOS[id];
      if (!a) return [];
      var texto = String(a.texto || ''), links = a.links || {}, pedacos = [];
      var marcas = Object.keys(links).map(function (t) { return { t: t, i: texto.indexOf(t) }; })
        .filter(function (m) { return m.i >= 0 && /^(tel:\d{3}|https:\/\/cvv\.org\.br\/)$/.test(links[m.t]); })
        .sort(function (x, y) { return x.i - y.i; });
      var pos = 0;
      marcas.forEach(function (m) {
        if (m.i < pos) return;
        if (m.i > pos) pedacos.push({ texto: texto.slice(pos, m.i) });
        pedacos.push({ texto: m.t, href: links[m.t] });
        pos = m.i + m.t.length;
      });
      if (pos < texto.length) pedacos.push({ texto: texto.slice(pos) });
      return pedacos;
    }
    /* O botão grande de ligar do aviso ("Ligar 188"), só com tel: de 3 números. */
    function botaoDoAviso(id) {
      var b = AVISOS[id] && AVISOS[id].botao;
      if (!b || !String(b.texto || '').trim() || !/^tel:\d{3}$/.test(String(b.href || ''))) return null;
      return { texto: String(b.texto).trim(), href: b.href };
    }

    /* ---- A busca inteira, do texto da pessoa até a lista: a página usa esta função, e os testes também (assim o teste
       roda o mesmo código da página). ctx: { itens, vocab, vocabLista, alvos }, como a página monta. Em ordem:
       1. os materiais que têm todas as palavras;
       2. palavra de ajuda agora com erro de 1 letra ("quero morer"): mostra o aviso, a busca não fica no histórico e não
          vira outra palavra ("morder");
       3. a correção de 1 letra, se ela acha material com todas as palavras;
       4. sem a palavra de lugar ("aula sobre Noé" vira "Noé"), se a outra palavra está no título de um material achado;
       5. os que têm parte das palavras (a correção vale se acha mais), nunca embaixo de um aviso de ajuda agora. ---- */
    function unir(a, b) { return a.concat(b.filter(function (x) { return a.indexOf(x) < 0; })); }
    var AJUDA = null;
    function ajudaPorErro(t, q, vocab) {
      if (!AJUDA) {
        AJUDA = Object.keys(GATILHO).filter(function (k) {
          return /^[a-z]{5,}$/.test(k) && GATILHO[k].some(function (id) { return deAjuda(LINHAS[id].aviso); });
        });
      }
      var achou = false;
      t.forEach(function (p) {
        /* Palavra de verdade da lista "naoCorrigir" não é erro: "depressa" não é "depressão", e "morre de medo" não é
           pedido de ajuda ("quero morre" está na lista de vida). */
        if (p.length < 5 || vocab[p] || NAO_CORRIGIR[p] || GATILHO[p] || /[^a-z]/.test(p)) return;
        AJUDA.forEach(function (k) {
          if (Math.abs(k.length - p.length) > 1 || !umaLetra(p, k)) return;
          achou = true;
          GATILHO[k].forEach(function (id) { var a = LINHAS[id].aviso; if (a && AVISOS[a] && q.avisos.indexOf(a) < 0) q.avisos.push(a); });
        });
      });
      if (achou) { q.avisos = ordenarAvisos(q.avisos); q.guardar = false; }
      return achou;
    }
    /* A lista "chegam perto" (parte das palavras) não aparece embaixo de aviso de ajuda agora, só no que tem "parcial". */
    function comParcial(q) {
      return !q.avisos.some(function (a) { return deAjuda(a) && AVISOS[a].parcial !== true; });
    }
    function parcial(itens, q, idade, vocab) {
      var r = calcular(itens, q, idade, vocab, true);
      r.notas.forEach(function (x) { if (x && x.achou > 0) { x.todas = true; r.total++; } });
      r.parcial = r.total > 0;
      return r;
    }
    /* Palavra de lugar só ordena: sem material com todas as palavras, tenta sem "aula", "escola", "culto"... Só vale se
       uma das outras palavras está no título de um material achado: "levar meu filho na igreja" não vira só "levar". */
    function semLugar(itens, q, t, idade, vocab) {
      if (!q.guardar) return null;
      var resto = t.filter(function (p) { return !DE_LUGAR[p]; });
      if (!resto.length || resto.length >= t.length) return null;
      var q3 = completar(resto);
      q3.trocas = q.trocas; q3.ordena = q.ordena; q3.lugares = q.lugares; q3.linhas = unir(q.linhas, q3.linhas);
      var r3 = calcular(itens, q3, idade, vocab, false);
      var peloTitulo = r3.notas.some(function (x, i) {
        return x && x.todas && resto.some(function (p) { return itens[i].tit && itens[i].tit[p]; });
      });
      return r3.total && peloTitulo ? { q: q3, t: resto, r: r3 } : null;
    }
    function buscar(texto, ctx) {
      texto = String(texto || '').trim();
      var itens = ctx.itens, vocab = ctx.vocab;
      var q = analisar(texto);
      var t = q.termos.slice(), idade = null;
      /* "3 anos": vira filtro de idade (o material diz "de 2 a 9 anos"), e não a palavra "3". */
      for (var k = 0; k < t.length - 1; k++) {
        if (/^\d{1,2}$/.test(t[k]) && t[k + 1] === 'ano') { idade = Number(t[k]); t.splice(k, 2); break; }
      }
      /* Pedaço de 1 ou 2 letras que não é palavra de nenhum material ("au", no meio de "autismo") fica de fora: ele não
         acharia nada e só faria aparecer "nada encontrado" enquanto a pessoa ainda escreve. */
      t = t.filter(function (p, i) { return t.indexOf(p) === i && (p.length >= 3 || vocab[p]); });
      q.termos = t;
      /* Sem nenhuma palavra que ajude (só emoji, sinais ou "para", "material"): é a dica, e não "nada encontrado". */
      var dica = texto.length > 0 && !t.length && idade === null;
      var buscando = texto.length > 0 && !dica;
      var r = { notas: [], total: 0, parcial: false }, troca = null, porErro = false;
      if (buscando) {
        var mais = idade !== null ? 1 : 0;
        r = calcular(itens, q, idade, vocab, false);
        porErro = ajudaPorErro(t, q, vocab);
        var c = null, q2 = null;
        /* A correção só vale se acha material com todas as palavras ("como evito birra" não vira "egito"). */
        if (!r.total && !porErro) {
          c = corrigir(t, vocab, ctx.vocabLista || Object.keys(vocab), ctx.alvos || []);
          if (c) {
            q2 = completar(c.termos);
            q2.trocas = q.trocas;
            q2.ordena = q.ordena;
            var r2 = calcular(itens, q2, idade, vocab, false);
            q2.linhas = unir(q.linhas, q2.linhas);
            if (r2.total) { q = q2; t = c.termos; r = r2; troca = c; q2 = null; }
          }
        }
        if (!r.total) {
          var s = semLugar(itens, q, t, idade, vocab);
          if (!s && q2) { s = semLugar(itens, q2, c.termos, idade, vocab); if (s) troca = c; }
          if (s) { q = s.q; t = s.t; r = s.r; q2 = null; }
        }
        /* Nenhum tem todas: os que têm parte delas (o que tem mais palavras vem antes). Com a palavra corrigida, se ela
           acha mais ("autsmo leve" traz os de autismo). */
        if (!r.total && t.length + mais > 1 && comParcial(q)) {
          r = parcial(itens, q, idade, vocab);
          if (q2 && comParcial(q2)) {
            var pc = parcial(itens, q2, idade, vocab);
            if (pc.total > r.total) { q = q2; t = c.termos; r = pc; troca = c; }
          }
        }
      }
      return { q: q, termos: t, idade: idade, dica: dica, buscando: buscando, r: r, troca: troca, porErro: porErro };
    }

    return {
      simples: simples, radical: radical, gerundio: gerundio, forma: forma, chave: chave, chavesDaFrase: chavesDaFrase,
      indice: indice, analisar: analisar, completar: completar, calcular: calcular, corrigir: corrigir, bate: bate, umaLetra: umaLetra,
      grafia: grafia, comoFicou: comoFicou, pedacosDoAviso: pedacosDoAviso, botaoDoAviso: botaoDoAviso,
      buscar: buscar, ajudaPorErro: ajudaPorErro, unir: unir, frasesDaExpressao: frasesDaExpressao,
      linhas: LINHAS, gatilhos: GATILHO, frases: FRASES, avisos: AVISOS, lugares: LUGARES, comuns: COMUNS,
      /* As tabelas das regras, para o gerador montar a mesma conferência no portal (sem cópia feita à mão). */
      expressoes: EXPRESSOES, conhecidas: CONHECIDAS, pulaveis: PULA, iguais: IGUAIS, erros: ERROS,
      naoCorrigir: NAO_CORRIGIR, sozinhas: SOZINHAS, juntas: JUNTAS,
      letras: { perto: PERTO, som: SOM, somInicio: SOM_INICIO, vogais: VOGAIS }
    };
  }

  raiz.LuzBusca = { criar: criar, simples: simples };
})(typeof window !== 'undefined' ? window : this);
