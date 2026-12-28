/* Bio do Instagram do Projeto Luz da Inclusão (/links/) e "Materiais para imprimir" (/links/materiais/):
   acessibilidade, abas por público e busca. Sem biblioteca, sem rastreador e sem falar com nenhum outro site.
   Sem JavaScript, as páginas funcionam: a lista aparece inteira e cada aba vira um link para a sua parte
   (só o botão "Acessibilidade" e a busca ficam escondidos). As regras da busca de "Materiais para imprimir" ficam
   em busca.js (o mesmo arquivo que o gerador usa) e as palavras, numa cópia que o gerador põe no fim da página. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  raiz.classList.add('js');

  /* ---- Preferências de acessibilidade: a mesma memória do portal (fica só no aparelho da pessoa). ---- */
  var CHAVE = 'luz_acessibilidade_v1';
  var prefs = {};
  try { prefs = JSON.parse(window.localStorage.getItem(CHAVE) || '{}') || {}; } catch (e) { prefs = {}; }
  function aplicarPrefs() {
    var f = Number(prefs.fonte) || 0;
    [1, 2, 3].forEach(function (n) { raiz.classList.toggle('a11y-fonte-' + n, f === n); });
    raiz.classList.toggle('a11y-contraste', !!prefs.contraste);
    raiz.classList.toggle('a11y-daltonismo', !!prefs.daltonismo);
    raiz.classList.toggle('a11y-sem-animacao', !!prefs.semAnimacao);
    raiz.classList.toggle('a11y-espaco', !!prefs.espaco);
    raiz.classList.toggle('a11y-links', !!prefs.links);
  }
  aplicarPrefs();

  function salvar() {
    try { window.localStorage.setItem(CHAVE, JSON.stringify(prefs)); } catch (e) { /* sem memória: vale só nesta visita */ }
  }
  function semMovimento() {
    return raiz.classList.contains('a11y-sem-animacao') ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function lista(nos) { return Array.prototype.slice.call(nos); }

  /* ---- Toque duplo. Quem toca duas vezes por costume (como no clique duplo do computador) não pode ter o 2º toque
     caindo no que apareceu no lugar do botão: uma opção ligada sem ver, o painel fechado na hora, um PDF aberto sem
     querer. Depois de um toque que muda a tela, um 2º toque no mesmo ponto (até 30 px) em meio segundo é ignorado.
     Teclado e leitor de tela não armam a trava (neles o clique chega com e.detail = 0). ---- */
  var trava = null;
  function segurarToque(e) {
    if (e && e.detail > 0) trava = { ate: Date.now() + 500, x: e.clientX, y: e.clientY };
  }
  document.addEventListener('click', function (e) {
    if (!trava) return;
    if (Date.now() > trava.ate) { trava = null; return; }
    if (Math.abs(e.clientX - trava.x) < 30 && Math.abs(e.clientY - trava.y) < 30) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  function iniciar() {
    /* O que só funciona com JavaScript aparece agora (o botão "Acessibilidade" e a busca). */
    lista(document.querySelectorAll('[data-com-js]')).forEach(function (el) { el.hidden = false; });
    /* O resumo que abre e fecha uma lista ("Materiais gratuitos") também arma a trava do toque duplo. */
    lista(document.querySelectorAll('summary')).forEach(function (s) { s.addEventListener('click', segurarToque); });

    /* Chaves do painel. "Letra maior" usa o nível 3 do portal (140%); as outras ligam e desligam. */
    var bts = lista(document.querySelectorAll('[data-pref]'));
    var pintar = function () {
      bts.forEach(function (b) {
        b.setAttribute(b.getAttribute('role') === 'switch' ? 'aria-checked' : 'aria-pressed', String(!!prefs[b.dataset.pref]));
      });
    };
    bts.forEach(function (b) {
      b.addEventListener('click', function (e) {
        segurarToque(e);
        var p = b.dataset.pref;
        if (p === 'fonte') prefs.fonte = Number(prefs.fonte) > 0 ? 0 : 3;
        else prefs[p] = !prefs[p];
        salvar(); aplicarPrefs(); pintar();
      });
    });
    pintar();

    /* Painel "Acessibilidade": abre como janela (dialog). Esc, o X ou um toque fora fecham; o foco volta ao botão. */
    var painel = document.getElementById('painel-a11y');
    if (painel) {
      var quemAbriu = null;
      var nativo = typeof painel.showModal === 'function';
      var aoFechar = function () { if (quemAbriu) { quemAbriu.focus(); quemAbriu = null; } };
      var fechar = function () { if (nativo) painel.close(); else { painel.removeAttribute('open'); aoFechar(); } };
      lista(document.querySelectorAll('[data-abre-painel]')).forEach(function (b) {
        b.addEventListener('click', function (e) {
          segurarToque(e);
          quemAbriu = b;
          if (nativo) painel.showModal();
          else { painel.setAttribute('open', ''); painel.querySelector('button').focus(); }
        });
      });
      lista(painel.querySelectorAll('[data-fecha-painel]')).forEach(function (b) {
        b.addEventListener('click', function (e) { segurarToque(e); fechar(); });
      });
      painel.addEventListener('close', aoFechar);
      if (!nativo) painel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); fechar(); } });
      painel.addEventListener('click', function (e) {
        if (e.target !== painel) return;
        var r = painel.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { segurarToque(e); fechar(); }
      });
    }

    iniciarMateriais();
  }


  /* ---- "Materiais para imprimir": uma aba por vez, busca em todas e "Ver todos" no Luz Kids. As regras da busca ficam
     em busca.js (as mesmas do gerador) e as palavras chegam numa cópia, no fim do HTML (bloco "busca-dados"). ---- */
  function motorDaBusca() {
    try {
      var bloco = document.getElementById('busca-dados');
      if (!bloco || !window.LuzBusca) return null;
      return window.LuzBusca.criar(JSON.parse(bloco.textContent));
    } catch (e) { return null; }
  }

  function iniciarMateriais() {
    var paineis = document.querySelector('.paineis');
    if (!paineis) return;
    var nav = document.querySelector('.abas');
    var abas = lista(document.querySelectorAll('.aba[data-aba]'));
    var grupos = lista(paineis.querySelectorAll('.grupo'));
    var subs = lista(paineis.querySelectorAll('.sub'));
    var campo = document.getElementById('busca');
    var limpar = document.querySelector('.busca__limpar');
    var status = document.getElementById('achados');
    var caixaAviso = document.getElementById('busca-aviso');
    var textoAviso = caixaAviso && (caixaAviso.querySelector('.busca__aviso-tx') || caixaAviso);
    var vazio = document.querySelector('.vazio');
    var vazioTit = vazio && vazio.querySelector('.vazio__tit');
    var vazioQ = vazio && vazio.querySelector('.vazio__q');
    var pontes = document.querySelector('.pontes');
    /* Na busca sem resultado, a caixa "não achei" já tem "Tirar uma dúvida": nas pontes, fica só o WhatsApp. */
    var ponteDuvida = pontes ? lista(pontes.querySelectorAll('.pontes__lista > li')).filter(function (li) {
      return li.querySelector('a[href="/pergunte/"]');
    })[0] : null;
    var soAba = lista(document.querySelectorAll('[data-so-aba]'));
    if (!abas.length || !grupos.length) return;
    var ids = abas.map(function (a) { return a.dataset.aba; });
    /* doLink: a busca veio do endereço (?q=) e a pessoa ainda não mexeu no campo. O texto dela fica só dentro do campo:
       a página nunca o repete em outro lugar ("Mostrando resultados para…", "Ainda não temos material com…"), para um
       link não pôr na página oficial um recado de outra pessoa. */
    var estado = { aba: ids[0], q: '', doLink: false };
    /* Sem as regras (busca.js não carregou): as abas continuam; a busca fica escondida, como sem JavaScript. */
    var semRegras = !window.LuzBusca || !document.getElementById('busca-dados');
    var motor = null, motorFeito = semRegras;
    function esconderBusca() {
      var caixaBusca = document.querySelector('.busca');
      if (caixaBusca) caixaBusca.hidden = true;
    }
    if (semRegras) {
      esconderBusca();
      campo = null;
    }
    /* As regras são montadas uma vez só, quando a busca vai ser usada: no 1º toque no campo, numa busca que veio no
       endereço (?q=) ou no "voltar", ou quando o navegador fica livre depois de mostrar a página. Assim a lista aparece
       sem esperar por elas (no celular simples, montar as regras leva uns décimos de segundo). Se der errado, a busca
       fica escondida e as abas continuam. */
    function pegarMotor() {
      if (!motorFeito) {
        motorFeito = true;
        motor = motorDaBusca();
        if (!motor) esconderBusca();
      }
      return motor;
    }
    var simples = semRegras ? function (v) { return String(v || ''); } : window.LuzBusca.simples;
    /* O que a busca atual pede: guardar = false nas palavras de ajuda agora (não ficam no histórico da aba). */
    var atual = { guardar: true };

    /* Cada cartão com o seu índice (montado pelo gerador, na forma de comparar). Em data-busca, antes do "|", as
       palavras do assunto (campo "palavras", extras e linhas de busca.json), que valem mais na busca parcial. data-frases:
       as expressões inteiras do campo "palavras" ("deficiencia_visual"). data-destaque: a posição do material em cada
       linha de assunto ("sono:2"). vocab: em quantos materiais cada palavra aparece. */
    var vocab = {};
    var itens = lista(paineis.querySelectorAll('.mat')).map(function (el) {
      var todas = (el.getAttribute('data-busca') || '').split(' ').filter(Boolean);
      var corte = todas.indexOf('|');
      var palavras = todas.filter(function (p) { return p !== '|'; });
      var doTitulo = (el.getAttribute('data-titulo') || '').split(' ').filter(Boolean);
      var frases = (el.getAttribute('data-frases') || '').split(' ').filter(Boolean);
      var idade = /^(\d+)-(\d+)$/.exec(el.getAttribute('data-idade') || '');
      var copia = el.classList.contains('mat--tambem');
      var link = el.querySelector('.mat__link');
      var conj = {}, tit = {}, fr = {}, chave = {}, destaque = {};
      palavras.forEach(function (p) {
        if (!conj[p] && !copia) vocab[p] = (vocab[p] || 0) + 1;
        conj[p] = true;
      });
      (corte >= 0 ? todas.slice(0, corte) : []).forEach(function (p) { chave[p] = true; });
      doTitulo.forEach(function (p) { tit[p] = true; });
      frases.forEach(function (p) { fr[p] = true; });
      (el.getAttribute('data-destaque') || '').split(' ').forEach(function (d) {
        var m = /^([a-z0-9_]+):(\d+)$/.exec(d);
        if (m) destaque[m[1]] = Number(m[2]);
      });
      return {
        el: el, palavras: palavras, conj: conj, doTitulo: doTitulo, tit: tit, fr: fr, chave: chave, destaque: destaque,
        href: link ? link.getAttribute('href') : '', min: idade ? Number(idade[1]) : null, max: idade ? Number(idade[2]) : null,
        copia: copia, nota: null, linha: 0
      };
    });
    var vocabLista = Object.keys(vocab);
    /* Para onde um erro de digitação pode ser corrigido: só as palavras escolhidas (título, "palavras", tipo, abas e
       linhas de assunto), que o gerador põe em data-corrige. O texto livre dos cartões ("contar", "sente") fica de fora. */
    var alvos = (paineis.getAttribute('data-corrige') || '').split(' ').filter(function (w) { return vocab[w]; });
    /* O que a busca precisa saber dos cartões (as regras da busca ficam no busca.js: motor.buscar). */
    var ctxBusca = { itens: itens, vocab: vocab, vocabLista: vocabLista, alvos: alvos };

    function nomeDa(id) {
      var a = abas[ids.indexOf(id)];
      return a ? a.textContent.trim() : '';
    }
    /* Espaço que não quebra entre o número e "materiais": "16 materiais" nunca se separa na linha. */
    function contar(n) { return n === 1 ? '1 material' : n + ' materiais'; }
    function juntar(l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' ou ' + l[l.length - 1] : l.join(''); }

    /* Busca sem resultado: o leitor de tela ouve o que a caixa mostra, com as saídas. */
    var sugestoes = vazio ? lista(vazio.querySelectorAll('.sugestao')).map(function (b) { return b.textContent.trim(); }) : [];
    var saidas = vazio ? lista(vazio.querySelectorAll('.vazio__acoes .botao')).map(function (b) { return '“' + b.textContent.trim() + '”'; }) : [];
    function tituloVazio(texto, doLink) {
      return doLink ? 'Ainda não temos material para essa busca.' : 'Ainda não temos material com “' + texto + '”.';
    }
    function falaVazio(texto, doLink) {
      return tituloVazio(texto, doLink) +
        (sugestoes.length ? ' Tente uma destas palavras: ' + juntar(sugestoes) + '.' : '') +
        (saidas.length ? ' Ou escolha ' + juntar(saidas) + '.' : '');
    }
    /* O título da caixa "não achei", com a palavra da pessoa entre aspas (montado com texto, nunca com HTML). Veio do
       link: sem a palavra. */
    var vazioMarca = null;
    function pintarVazio(texto, doLink) {
      if (!vazioTit) return;
      var marca = doLink ? '' : '|' + texto;
      if (marca === vazioMarca) return;
      vazioMarca = marca;
      if (doLink) { vazioTit.textContent = tituloVazio(texto, true); return; }
      vazioTit.textContent = 'Ainda não temos material com “';
      if (vazioQ) { vazioQ.textContent = texto; vazioTit.appendChild(vazioQ); } else vazioTit.appendChild(document.createTextNode(texto));
      vazioTit.appendChild(document.createTextNode('”.'));
    }

    /* Ordem da busca. Em cada lista, vem antes o material com a nota maior. Entre as abas, vem antes a que tem o 1º
       material da linha de assunto ("não dorme": a da Rotina visual); depois, a que tem o nome buscado ("professora" leva
       "Professores e voluntários" para cima; "atividades", a aba Luz Kids com a parte Atividades na frente) e, por fim,
       a que tem o melhor resultado. A ordem muda no próprio HTML, e não só na tela: o teclado e o leitor de tela seguem a
       ordem que se vê. Sem busca, tudo volta à ordem de sempre. */
    var listasMat = lista(paineis.querySelectorAll('.mats')).map(function (ul) {
      return { ul: ul, itens: itens.filter(function (m) { return m.el.parentNode === ul; }) };
    });
    var blocos = [];
    subs.forEach(function (s) {
      var b = blocos.filter(function (x) { return x.pai === s.parentNode; })[0];
      if (!b) { b = { pai: s.parentNode, filhos: [] }; blocos.push(b); }
      b.filhos.push(s);
    });
    /* Os nomes das abas e das partes, na forma de comparar: montados na 1ª busca, que é quem os usa. */
    var nomes = null;
    function temNome(id, t) {
      if (!nomes) {
        nomes = {};
        grupos.forEach(function (g) { var h = g.querySelector('.grupo__tit'); nomes[g.id] = motor.indice(h ? h.textContent : ''); });
        subs.forEach(function (s) {
          var n = s.id.replace(/^[^-]+-/, '');
          if (n !== 'outros' && n !== 'tambem') nomes[s.id] = motor.indice(n);
        });
      }
      var ns = nomes[id] || [];
      return t.some(function (q) {
        return q.length >= 3 && q.indexOf('_') < 0 && ns.some(function (g) { return motor.bate(q, g); });
      });
    }
    function melhorDe(el, campoNota) {
      var melhor = -1;
      itens.forEach(function (m) { if (m.nota !== null && m[campoNota] > melhor && el.contains(m.el)) melhor = m[campoNota]; });
      return melhor;
    }
    function reordenar(pai, ordem) {
      var atualOrdem = lista(pai.children).filter(function (el) { return ordem.indexOf(el) >= 0; });
      if (atualOrdem.length === ordem.length && ordem.every(function (el, i) { return el === atualOrdem[i]; })) return;
      var ativo = document.activeElement;
      ordem.forEach(function (el) { pai.appendChild(el); });
      if (ativo && ativo !== document.activeElement && raiz.contains(ativo)) ativo.focus({ preventScroll: true });
    }
    function porNota(a, b) { return (b.linha - a.linha) || (b.bonus - a.bonus) || (b.melhor - a.melhor) || (a.i - b.i); }
    function ordenar(buscando, t) {
      listasMat.forEach(function (L) {
        var ordem = L.itens.map(function (m, i) { return { el: m.el, i: i, linha: 0, bonus: 0, melhor: m.nota === null ? -1 : m.nota }; });
        if (buscando) ordem.sort(porNota);
        reordenar(L.ul, ordem.map(function (x) { return x.el; }));
      });
      /* As partes do Luz Kids sobem pela linha de assunto ("não dorme": a Rotina em figuras, em Atividades) ou pelo nome
         ("atividades"), e não pela nota: "história da Bíblia" levaria o caça-palavras para antes dos livrinhos. */
      var comNome = {};
      blocos.forEach(function (b) {
        var ordem = b.filhos.map(function (s, i) {
          var bonus = buscando && !s.hidden && temNome(s.id, t) ? 1 : 0;
          if (bonus) comNome[s.id] = true;
          return { el: s, i: i, linha: buscando && !s.hidden ? Math.max(0, melhorDe(s, 'linha')) : 0, bonus: bonus, melhor: 0 };
        });
        if (buscando) ordem.sort(porNota);
        reordenar(b.pai, ordem.map(function (x) { return x.el; }));
      });
      var ordemG = grupos.map(function (g, i) {
        var bonus = buscando && !g.hidden && (temNome(g.id, t) ||
          subs.some(function (s) { return comNome[s.id] && g.contains(s); })) ? 1 : 0;
        return { el: g, i: i, linha: buscando ? Math.max(0, melhorDe(g, 'linha')) : 0, bonus: bonus, melhor: buscando ? melhorDe(g, 'nota') : 0 };
      });
      if (buscando) ordemG.sort(porNota);
      reordenar(paineis, ordemG.map(function (x) { return x.el; }));
    }

    /* Avisos da busca (cuidado e ajuda agora), logo abaixo do campo, com os números como links de ligar. Montados com
       texto e elementos, nunca com HTML. */
    function pintarAvisos(lista_) {
      if (!caixaAviso) return;
      var marca = lista_.join(' ');
      if (caixaAviso.getAttribute('data-avisos') === marca) return;
      caixaAviso.setAttribute('data-avisos', marca);
      textoAviso.textContent = '';
      /* Com número para ligar, a luzinha mostra o telefone; sem número (birra), a lâmpada. */
      var ligar = false;
      var fone = caixaAviso.querySelector('.busca__aviso-fone');
      lista_.forEach(function (id) {
        var p = document.createElement('p');
        motor.pedacosDoAviso(id).forEach(function (pd) {
          if (!pd.href) { p.appendChild(document.createTextNode(pd.texto)); return; }
          var a = document.createElement('a');
          a.href = pd.href;
          a.textContent = pd.texto;
          /* Link comprido ("180 (Central de Atendimento à Mulher)") só fica numa linha quando a coluna é larga. */
          if (pd.texto.length > 24) a.className = 'busca__link-longo';
          if (pd.href.indexOf('https:') === 0) a.rel = 'noopener';
          p.appendChild(a);
          ligar = true;
        });
        textoAviso.appendChild(p);
        /* Aviso de vida: o botão "Ligar 188", de 48 px, logo abaixo do texto (o número do texto continua link). */
        var bt = motor.botaoDoAviso(id);
        if (bt) {
          var b = document.createElement('a');
          b.className = 'botao botao--marinho busca__ligar';
          b.href = bt.href;
          if (fone) {
            var ic = fone.cloneNode(true);
            ic.setAttribute('class', 'ic');
            ic.setAttribute('aria-hidden', 'true');
            b.appendChild(ic);
          }
          b.appendChild(document.createTextNode(bt.texto));
          textoAviso.appendChild(b);
          ligar = true;
        }
      });
      caixaAviso.classList.toggle('busca__aviso--ligar', ligar);
      caixaAviso.hidden = !lista_.length;
    }
    /* A linha de resultado: a palavra corrigida (1ª linha, mais leve) e o número (2ª linha). O aviso entra antes, só para
       o leitor de tela (ele já está à mostra, abaixo do campo), para ser ouvido junto com o resultado. */
    var ultimoStatus = null;
    function pintarStatus(aviso, troca, msg, soLeitor) {
      var marca = [aviso, troca, msg, soLeitor].join('|');
      status.classList.toggle('so-leitor', soLeitor);
      if (marca === ultimoStatus) return;
      ultimoStatus = marca;
      status.textContent = '';
      function parte(classe, texto) {
        var s = document.createElement('span');
        s.className = classe;
        s.textContent = texto;
        status.appendChild(s);
      }
      if (aviso) parte('so-leitor', aviso + ' ');
      if (troca) parte('achados__troca', troca + ' ');
      if (msg) parte('achados__n', msg);
    }

    var adiado = null;
    function mostrar(imediato) {
      window.clearTimeout(adiado);
      var texto = String(estado.q || '').trim();
      /* A busca inteira (todas as palavras, aviso com erro de digitação, correção, lugar e "chegam perto") fica no
         busca.js (motor.buscar), o mesmo código que os testes rodam. Sem busca.js, não há campo: a busca é vazia. Com o
         campo vazio, as regras não são chamadas: a busca vazia dá a lista de sempre, como abaixo. */
      var b = texto && pegarMotor() ? motor.buscar(texto, ctxBusca) : null;
      var q = b ? b.q : { termos: [], trocas: {}, linhas: [], ordena: [], avisos: [], lugares: [], guardar: true };
      var t = b ? b.termos : [];
      /* dica: nenhuma palavra que ajude (só emoji, sinais ou "para", "material"). A aba continua na tela, e uma dica à
         mostra diz o que escrever. */
      var dica = !!(b && b.dica), buscando = !!(b && b.buscando);
      var r = b ? b.r : { notas: [], total: 0, parcial: false }, troca = b ? b.troca : null;
      atual = { guardar: q.guardar };
      var semNada = buscando && r.total === 0;
      var ajudaAgora = !q.guardar;
      /* Nada encontrado e a última palavra tem até 3 letras: a pessoa pode estar no meio dela ("aut", de "autismo").
         A caixa "não achei" espera um pouco antes de aparecer, para não piscar a cada letra. */
      if (semNada && !imediato && !q.avisos.length && /(^| )[a-z0-9]{1,3}$/.test(simples(texto))) {
        adiado = window.setTimeout(function () { mostrar(true); }, 450);
        return;
      }
      paineis.classList.toggle('buscando', buscando);
      itens.forEach(function (m, i) {
        var x = r.notas[i];
        var ok = !buscando || !!(x && x.todas);
        m.el.classList.toggle('mat--fora', !ok);
        m.nota = buscando && ok ? x.nota : null;
        m.linha = buscando && ok ? x.linha : 0;
      });
      subs.forEach(function (s) { s.hidden = buscando && !s.querySelector('.mat:not(.mat--fora)'); });
      grupos.forEach(function (g) {
        g.hidden = buscando ? !g.querySelector('.mat:not(.mat--fora)') : g.id !== estado.aba;
      });
      ordenar(buscando, t);
      abas.forEach(function (a) {
        if (!buscando && a.dataset.aba === estado.aba) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      var avisos = buscando ? q.avisos : [];
      pintarAvisos(avisos);
      /* Sem material e com aviso, fica só o aviso (sem "Ainda não temos material com…"): ajuda agora, letra... */
      if (vazio) vazio.hidden = !semNada || avisos.length > 0;
      pintarVazio(texto, estado.doLink);
      /* "Precisa de outra coisa?" (dúvida e WhatsApp) aparece também na busca sem resultado; some sempre que há aviso de
         ajuda agora (vida, violência, apoio) na tela, mesmo com material: o WhatsApp do projeto não é atendimento de
         crise, e quem precisa de ajuda fica só com os números do aviso. Com a caixa "não achei" (que já tem "Tirar uma
         dúvida"), fica só o WhatsApp. */
      if (pontes) {
        pontes.hidden = ajudaAgora && avisos.length > 0;
        if (ponteDuvida) ponteDuvida.hidden = !!(vazio && !vazio.hidden);
      }
      soAba.forEach(function (el) { el.hidden = buscando || el.getAttribute('data-so-aba') !== estado.aba; });
      if (limpar) limpar.hidden = !estado.q;
      if (status) {
        var falaAviso = avisos.map(function (id) { return motor.avisos[id].texto; }).join(' ');
        var linhaTroca = '';
        /* Palavra corrigida (erro de digitação ou erro comum, como "TDH"): diz qual foi usada. O campo continua com o
           que a pessoa escreveu. Sem frase quando nada muda (só o a/o do fim, como "agitada") e quando a busca veio do
           link (doLink). */
        var trocas = {};
        Object.keys(q.trocas).forEach(function (w) { trocas[w] = q.trocas[w]; });
        if (troca) Object.keys(troca.trocas).forEach(function (w) { trocas[w] = troca.trocas[w]; });
        if (buscando && !semNada && !estado.doLink && Object.keys(trocas).length) {
          var ficou = motor.comoFicou(texto, trocas);
          if (simples(ficou) !== simples(texto)) linhaTroca = 'Mostrando resultados para “' + ficou + '”.';
        }
        if (dica) pintarStatus('', '', 'Escreva o assunto que procura, como rotina, autismo ou colorir.', false);
        else if (semNada) pintarStatus(falaAviso, '', avisos.length ? '' : falaVazio(texto, estado.doLink), true);
        else if (buscando) {
          /* "chegam perto", e não "Nenhum material…": quem lê devagar não para no "nenhum" achando que não achou. */
          pintarStatus(falaAviso, linhaTroca, r.parcial ? 'Estes materiais chegam perto do que você escreveu:'
            : contar(r.total) + (r.total === 1 ? ' encontrado' : ' encontrados'), false);
        } else pintarStatus('', '', '', true);
      }
    }

    function anunciarAba() {
      if (!status) return;
      var g = document.getElementById(estado.aba);
      var n = g ? g.querySelectorAll('.mat').length : 0;
      ultimoStatus = null;
      status.textContent = nomeDa(estado.aba) + ': ' + contar(n) + '.';
    }

    /* ---- Guardar o lugar da pessoa (aba, busca, listas abertas e onde ela estava), para voltar do PDF no mesmo
       ponto. Fica no histórico desta aba do navegador, e só nele: não vai para nenhum servidor. A busca de ajuda agora
       (vida, violência) não é guardada: ela voltaria no "voltar" de um celular dividido. ---- */
    var CHAVE_LUGAR = 'luzLugar';
    function ancora() {
      for (var i = 0; i < itens.length; i++) {
        var el = itens[i].el;
        if (!el.offsetParent) continue;
        var r = el.getBoundingClientRect();
        if (r.bottom > 0) return { i: i, dy: Math.round(r.top) };
      }
      return null;
    }
    function gravar(comLugar) {
      var anterior = (window.history.state && window.history.state[CHAVE_LUGAR]) || {};
      var lugar = {
        aba: estado.aba, q: atual.guardar ? estado.q : '', doLink: atual.guardar && estado.q ? estado.doLink : false,
        abertos: subs.filter(function (s) { return s.classList.contains('sub--aberto'); }).map(function (s) { return s.id; }),
        y: comLugar ? Math.round(window.scrollY || window.pageYOffset || 0) : anterior.y || 0,
        ancora: comLugar ? ancora() : anterior.ancora || null
      };
      try {
        var st = {};
        var atualSt = window.history.state;
        if (atualSt && typeof atualSt === 'object') Object.keys(atualSt).forEach(function (k) { st[k] = atualSt[k]; });
        st[CHAVE_LUGAR] = lugar;
        /* Só o caminho e a aba: um ?q= ou ?para= antigo sai do endereço (quem copiar o link leva a aba certa). */
        window.history.replaceState(st, '', window.location.pathname + '#' + estado.aba);
      } catch (e) { /* sem histórico: só não guarda o lugar */ }
    }

    /* Tocar numa aba (até na que já está escolhida) leva a pessoa até a lista: as abas ficam no alto da tela, com o
       começo da lista logo abaixo. */
    function levarAteLista() {
      if (!nav) return;
      var topo = nav.getBoundingClientRect().top;
      if (topo >= 0 && topo <= 24) return;
      nav.scrollIntoView({ block: 'start', behavior: semMovimento() ? 'auto' : 'smooth' });
    }

    function escolher(id, rolar) {
      if (ids.indexOf(id) < 0) return;
      estado.aba = id;
      if (campo) campo.value = '';
      estado.q = '';
      estado.doLink = false;
      mostrar(true);
      anunciarAba();
      gravar(false);
      if (rolar) levarAteLista();
    }

    abas.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        segurarToque(e);
        escolher(a.dataset.aba, true);
      });
    });

    /* "Ver todos" do Luz Kids: abre o resto do bloco e leva o foco ao primeiro cartão que apareceu. Além da trava do
       toque duplo, por 0,6 s os cartões novos não recebem toque nem seleção de texto. */
    subs.forEach(function (s) {
      var bt = s.querySelector('.vermais');
      if (!bt) return;
      bt.hidden = false;
      bt.addEventListener('click', function (e) {
        segurarToque(e);
        s.classList.add('sub--aberto', 'sub--abrindo');
        bt.hidden = true;
        window.setTimeout(function () { s.classList.remove('sub--abrindo'); }, 600);
        var primeiro = s.querySelector('.mat--mais .mat__link');
        if (primeiro) primeiro.focus();
        gravar(false);
      });
    });

    /* Atalhos do Luz Kids (Livrinhos, Colorir, Atividades): rolam até o bloco e levam o foco ao título dele. */
    lista(document.querySelectorAll('.atalho')).forEach(function (a) {
      a.addEventListener('click', function (e) {
        var alvo = document.getElementById((a.getAttribute('href') || '').slice(1));
        if (!alvo) return;
        e.preventDefault();
        segurarToque(e);
        alvo.scrollIntoView({ block: 'start', behavior: semMovimento() ? 'auto' : 'smooth' });
        var tit = alvo.querySelector('.sub__tit');
        if (tit) tit.focus({ preventScroll: true });
      });
    });

    /* imediato: a pessoa terminou (Buscar, sugestão, limpar). Enquanto ela digita, a caixa "não achei" de uma palavra
       de até 3 letras espera um pouco (veja mostrar). */
    function buscarAgora(valor, imediato) {
      estado.q = valor;
      mostrar(imediato);
      gravar(false);
    }
    if (campo) {
      var espera;
      /* 1º toque no campo: as regras ficam prontas enquanto o teclado abre (se o navegador ainda não as montou). */
      campo.addEventListener('focus', function () { pegarMotor(); });
      campo.addEventListener('input', function () {
        /* A pessoa mexeu no campo: o texto agora é dela, e a página pode repeti-lo. */
        estado.doLink = false;
        window.clearTimeout(espera);
        espera = window.setTimeout(function () { buscarAgora(campo.value, false); }, 150);
      });
      /* "Buscar" no teclado do celular: fecha o teclado e mostra o começo do resultado, se estiver longe. Com aviso, o
         começo é o aviso: a página não rola para a lista e deixa o aviso (e o 188) fora da tela. */
      campo.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        window.clearTimeout(espera);
        buscarAgora(campo.value, true);
        campo.blur();
        var alvo = caixaAviso && !caixaAviso.hidden ? caixaAviso
          : (status && !status.classList.contains('so-leitor') ? status : (vazio && !vazio.hidden ? vazio : null));
        /* O aviso aparece inteiro: se a base dele passa da tela, ele sobe para o alto (com o scroll-margin-top). */
        var caixa = alvo ? alvo.getBoundingClientRect() : null;
        if (caixa && (alvo === caixaAviso ? caixa.bottom > window.innerHeight || caixa.top < 0 : caixa.top > window.innerHeight * 0.6)) {
          alvo.scrollIntoView({ block: 'start', behavior: semMovimento() ? 'auto' : 'smooth' });
        }
      });
    }
    if (limpar) limpar.addEventListener('click', function (e) { segurarToque(e); if (!campo) return; campo.value = ''; estado.doLink = false; buscarAgora('', true); anunciarAba(); campo.focus(); });

    /* Busca sem resultado: as sugestões fazem a busca na hora; "Ver materiais para famílias" limpa a busca e abre a
       aba Pais e cuidadores. */
    if (vazio) {
      lista(vazio.querySelectorAll('.sugestao')).forEach(function (b) {
        b.addEventListener('click', function (e) {
          segurarToque(e);
          if (!campo) return;
          campo.value = b.textContent.trim();
          estado.doLink = false;
          buscarAgora(campo.value, true);
          if (status) status.focus();
        });
      });
      var verFamilias = vazio.querySelector('.vazio__bt');
      if (verFamilias) verFamilias.addEventListener('click', function (e) {
        segurarToque(e);
        escolher('pais', true);
        var a = abas[ids.indexOf('pais')];
        if (a) a.focus({ preventScroll: true });
      });
    }

    /* ?q= que parece recado, e não busca (telefone, PIX, doação, site, e-mail ou mais de 6 palavras), é ignorado: a
       página abre sem busca. Um link assim não põe "Doe no PIX…" no campo da página oficial. O ?q= que abre aviso de
       ajuda agora (vida, violência, apoio) também: um link não põe na página um pedido de ajuda, nem uma acusação com
       nome ("o pastor Fulano é abusador"), com o aviso embaixo. O projeto não precisa de link que abra esses avisos
       (para isso há os sites do CVV e do governo). */
    function qDoLinkServe(v) {
      v = String(v || '');
      var s = simples(v);
      if (s.split(' ').filter(Boolean).length > 6) return false;
      if ((v.match(/\d/g) || []).length >= 5) return false;
      if (/https?:|www\.|\.(com|br|org|net|me|ly)\b|@/i.test(v)) return false;
      if (/(^| )(pix|doe|doem|doar|doacao|doacoes|deposito|transferencia)( |$)/.test(s)) return false;
      var b = pegarMotor() ? motor.buscar(v.slice(0, 60).trim(), ctxBusca) : null;
      return !!b && !(b.q && b.q.guardar === false);
    }
    /* Endereço vindo de um post: /links/materiais/#kids, #kids-atividades ou ?para=kids (aba) e ?q=rotina (busca). */
    var alvoInicial = null;
    try {
      var params = new URLSearchParams(window.location.search);
      var marca = decodeURIComponent((window.location.hash || '').slice(1)).toLowerCase();
      var pedida = marca.split('-')[0] || (params.get('para') || '').toLowerCase();
      if (ids.indexOf(pedida) >= 0) {
        estado.aba = pedida;
        alvoInicial = (marca && document.getElementById(marca)) || document.getElementById(pedida);
      }
      var q = params.get('q');
      if (q && campo && qDoLinkServe(q)) { campo.value = q.slice(0, 60); estado.q = campo.value; estado.doLink = true; }
    } catch (e) { /* endereço sem parâmetros */ }

    /* Voltou do PDF (ou recarregou): a página volta como estava. */
    var salvo = null;
    try { salvo = window.history.state && window.history.state[CHAVE_LUGAR]; } catch (e) { salvo = null; }
    if (salvo) {
      if (ids.indexOf(salvo.aba) >= 0) estado.aba = salvo.aba;
      if (campo && typeof salvo.q === 'string') { campo.value = salvo.q.slice(0, 60); estado.q = campo.value; estado.doLink = !!salvo.doLink; }
      (salvo.abertos || []).forEach(function (id) {
        var s = document.getElementById(id);
        if (!s || !s.classList.contains('sub')) return;
        s.classList.add('sub--aberto');
        var b = s.querySelector('.vermais');
        if (b) b.hidden = true;
      });
    }
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    mostrar(true);
    /* Veio com ?q= ou ?para= no endereço: ele sai na hora (e uma palavra de ajuda agora não fica no histórico). */
    if (window.location.search) gravar(false);
    /* Sem busca no começo, as regras são montadas quando o navegador fica livre, depois de a página carregar (no
       navegador sem requestIdleCallback, logo depois do carregamento). Assim ficam prontas antes da 1ª letra. */
    if (campo && !motorFeito) {
      var prepararRegras = function () {
        if (window.requestIdleCallback) window.requestIdleCallback(function () { pegarMotor(); }, { timeout: 2000 });
        else window.setTimeout(function () { pegarMotor(); }, 200);
      };
      if (document.readyState === 'complete') prepararRegras(); else window.addEventListener('load', prepararRegras);
    }

    var aplicado = -1;
    var irPara = null;
    if (salvo && (salvo.ancora || salvo.y)) {
      irPara = function () {
        var a = salvo.ancora;
        var el = a && itens[a.i] && itens[a.i].el;
        var y = el && el.offsetParent ? el.getBoundingClientRect().top + window.scrollY - a.dy : salvo.y;
        window.scrollTo(0, Math.max(0, Math.round(y)));
        aplicado = window.scrollY;
      };
    } else if (alvoInicial && !estado.q) {
      /* Chegou numa aba: a tela começa no título dela, como o navegador faria com o #kids. */
      irPara = function () { alvoInicial.scrollIntoView({ block: 'start' }); aplicado = window.scrollY; };
    }
    if (irPara) {
      /* No próximo quadro, e não no meio do script: o navegador calcula a tela uma vez só, antes de pintar. */
      window.requestAnimationFrame(irPara);
      /* De novo no fim do carregamento (a letra e as capas podem ter mudado a altura), se a pessoa não rolou. */
      window.addEventListener('load', function () { if (Math.abs(window.scrollY - aplicado) < 2) irPara(); });
    }

    /* Saindo da página (PDF, outro site, fechar): uma busca de ajuda agora é apagada do campo, para não voltar à tela no
       "voltar" (o navegador guarda a página inteira para mostrar de novo). Trocar de app (para ligar) não apaga. */
    window.addEventListener('pagehide', function () {
      if (!atual.guardar && campo) { campo.value = ''; estado.q = ''; mostrar(true); }
      gravar(true);
    });
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') gravar(true); });
    /* Sem internet, o toque no material abriria a página de erro do navegador: fica no cartão, com uma frase. Ela sai
       quando a internet volta. */
    var SEM_REDE = 'Sem internet agora. O material abre quando a internet voltar.';
    function tirarSemRede() { lista(paineis.querySelectorAll('.mat__semrede')).forEach(function (p) { p.parentNode.removeChild(p); }); }
    paineis.addEventListener('click', function (e) {
      var link = e.target && e.target.closest && e.target.closest('.mat__link');
      if (!link) return;
      if (navigator.onLine === false) {
        e.preventDefault();
        var tx = link.closest('.mat__tx') || link.parentNode;
        if (tx.querySelector('.mat__semrede')) return;
        tirarSemRede();
        var aviso = document.createElement('p');
        aviso.className = 'mat__semrede';
        aviso.setAttribute('role', 'status');
        tx.appendChild(aviso);
        /* O texto entra depois que a caixa já existe: assim o leitor de tela anuncia a frase. */
        window.setTimeout(function () { aviso.textContent = SEM_REDE; }, 50);
        return;
      }
      gravar(true);
    });
    window.addEventListener('online', tirarSemRede);

    /* Voltar e avançar do navegador, ou um link para #kids na própria página. */
    window.addEventListener('hashchange', function () {
      var marca2 = (window.location.hash || '').slice(1).toLowerCase();
      var id = marca2.split('-')[0];
      if (ids.indexOf(id) < 0) return;
      if (id !== estado.aba || estado.q) escolher(id, !document.getElementById(marca2) || marca2 === id);
      var sub = marca2 !== id && document.getElementById(marca2);
      if (sub) sub.scrollIntoView({ block: 'start', behavior: semMovimento() ? 'auto' : 'smooth' });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
