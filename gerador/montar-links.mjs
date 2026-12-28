/**
 * Monta as páginas feitas à mão da bio do Instagram (as duas usam o extras/links/bio.css e o extras/links/links.js):
 *  - "Materiais para imprimir" (extras/links/materiais/index.html, que vai ao ar em /links/materiais/), a partir da
 *    lista extras/links/materiais.json;
 *  - a lista "Materiais gratuitos" da bio (extras/links/index.html, que vai ao ar em /links/), da mesma lista;
 *  - o símbolo (a lâmpada) nas duas páginas da bio (/links/ e /links/materiais/), copiado do desenho único
 *    extras/estilo/simbolo.svg. Para trocar o símbolo: mude só o simbolo.svg e rode este arquivo.
 * O robô do site NÃO roda este arquivo: as páginas já saem prontas daqui.
 *
 * Como usar: dê dois cliques em atualizar-materiais.bat (ou rode: node gerador/montar-links.mjs).
 * Só para conferir a lista, sem gravar nada: node gerador/montar-links.mjs --conferir
 *
 * O que ele faz:
 *  1. Lê a lista e confere cada item (campos, categoria, se o PDF existe mesmo no repositório).
 *     A lista vai ao ar como está (/links/materiais.json), então ele RECUSA qualquer campo fora de CAMPOS_PUBLICOS:
 *     anotação interna (revisão, quem revisou, instruções) fica em documentacao/materiais.md, nunca na lista.
 *     Também avisa, sem parar, quando a frase "serve" passa de 15 palavras ou quando falta o campo "palavras".
 *  2. Pede ao gerador/capas-pdf.py a miniatura da capa de cada PDF (extras/links/capas/). Precisa de Python com
 *     PyMuPDF e Pillow; se faltar, avisa e o cartão fica com a folha neutra (extras/links/capas/_folha.svg).
 *     O PDF que nunca tem capa (CAPA_ESPERA e CAPA_NEUTRA) nem é aberto: não tem miniatura, e a que sobrou de antes
 *     é apagada sem abrir.
 *     As capas só aparecem nas listas com CAPAS_NA_LISTA = true (veja a explicação lá); com false, todo material
 *     aparece com a folha neutra. Para uma rodada só, sem mudar o arquivo: --com-capas ou --sem-capas. Cada cartão
 *     decide a sua capa: só aparece a capa que uma pessoa conferiu (CAPAS_CONFERIDAS, com o md5 da imagem); o PDF
 *     que não pode mostrá-la (CAPA_ESPERA e CAPA_NEUTRA) ou que ainda espera a conferência fica com a folha neutra.
 *     Antes de gravar, o gerador PARA se uma página usar capa fora de CAPAS_CONFERIDAS (a cena feita à mão também).
 *  3. Escreve na página de materiais, entre as marcas:
 *     - ABAS:INICIO e ABAS:FIM: as 4 abas por público (Pais e cuidadores, Professores e voluntários, Igreja e
 *       líderes, Luz Kids), cada uma com a cor do seu público (campo "tema" de CATEGORIAS). Sem JavaScript, cada aba é
 *       um link para a sua parte da página.
 *     - MATERIAIS:INICIO e MATERIAIS:FIM: uma parte por aba. Primeiro vêm os materiais da categoria; depois, os que
 *       também servem para ela (campo "tambem"), com a classe mat--tambem (a busca esconde essas cópias).
 *       No Luz Kids, atalhos no topo (Livrinhos, Colorir, Atividades) e os materiais separados por tipo, com os 4
 *       primeiros de cada tipo à mostra e o botão "Ver todos".
 *     Cada cartão é um link só (o título), com a capa, a frase "para que serve", o que é adaptado (campo
 *     "adaptado"), para quem é e "Baixar · 3 páginas". O índice da busca (data-busca) junta as palavras do material, o
 *     campo "palavras" (as palavras que as famílias digitam), as palavras e os assuntos de gerador/busca.json e
 *     sinônimos da aba e do tipo, já na forma de comparar (com as regras de extras/links/busca.js, as mesmas da
 *     página). As expressões inteiras do campo "palavras" ("deficiência visual") vão em data-frases, para virem antes
 *     na busca; a posição do material em cada assunto de busca.json ("sono:2"), em data-destaque.
 *     - BUSCA:INICIO e BUSCA:FIM: as palavras da busca (busca.json, sem as anotações), que a página lê.
 *     O link do WhatsApp da lista (data-whatsapp) é copiado da bio: para trocar o número, mude só na bio (todos os
 *     links de WhatsApp da bio precisam ter o mesmo número; o copiado é o marcado com data-whatsapp).
 *     Na bio, entre BIO-MATERIAIS:INICIO e BIO-MATERIAIS:FIM: os materiais do portal (os PDFs da raiz do site; os do
 *     Luz Kids ficam na lista completa), na ordem da lista, com a capa, o nome, a frase "serve" e "Baixar PDF"; no fim,
 *     o link "Ver todos os materiais" para a página de materiais, com um leque de 3 capas.
 *  4. Troca o símbolo entre as marcas <!-- SIMBOLO:luz -->, <!-- SIMBOLO:pequeno --> ou <!-- SIMBOLO:completo --> e
 *     <!-- /SIMBOLO --> nas duas páginas ("luz" é o cartão da noite: as ondas, o brilho e a lâmpada). Nada mais da bio é
 *     tocado. A página do Pedro (pedro-crispim/) também não.
 *  5. Refaz as imagens de compartilhamento das duas páginas (extras/links/imagem-compartilhamento.png e
 *     extras/links/materiais/imagem-compartilhamento.png, 1200 x 630) com o Chrome sem janela, o bio.css (as fontes
 *     vão dentro) e o mesmo cartão da lâmpada das páginas. Sem o Chrome (ou o Edge), avisa e mantém as que já existem.
 *  6. Refaz a arte do site, do mesmo desenho: o favicon redondo (favicon.png e favicon.ico), o ícone da tela de
 *     início do iPhone (icone-180.png) e a cena do Luz Kids da home do portal (extras/estilo/cena-kids.svg). Os PNGs
 *     do Chrome são regravados sem perda (os mesmos pixels, em menos bytes).
 *  7. Monta a conferência de cuidado do portal (vida, violência e apoio: o cartão do CVV, o que não é registrado), com
 *     as MESMAS palavras e regras da busca, e grava em apps-script/portal/Cuidado.html (entre CUIDADO:INICIO e
 *     CUIDADO:FIM) e em apps-script/portal/CuidadoServidor.js (a função fica em gerador/cuidado-portal.js). O
 *     CuidadoServidor.js sai como está no ar: só cuidado_ e montarCuidado_ (o ehCrise_ fica no Assistente.gs). Antes,
 *     confere que cada palavra de cada assunto dá o mesmo aviso de ajuda no portal e na bio. Sem a pasta do portal
 *     (ela fica só no computador), pula. O portal muda no ar só quando for enviado ao Apps Script.
 *     A régua (gerador/regua-cuidado.mjs) também roda antes de gravar, na bio e no portal: o que as listas antigas do
 *     portal pegavam (55 termos de crise e 31 de violência) continua dando o mesmo aviso. Se falhar, nada muda.
 *     Trava do Apps Script, antes de gravar qualquer arquivo e em todos os modos: nada do que o CuidadoServidor.js
 *     declara pode existir em outro .js de apps-script/portal (lá os arquivos dividem os mesmos nomes, e uma função
 *     repetida ganha da outra sem aviso). Se falhar, nada muda, e ele diz o nome e o arquivo.
 * Só o símbolo e a arte do site (sem mexer na lista, nas capas nem nas imagens de compartilhamento):
 *   node gerador/montar-links.mjs --so-arte
 * Só a lista e a busca (passos 1, 3, 4 e 7, sem as capas e sem o Chrome; serve para mudar palavras do busca.json):
 *   node gerador/montar-links.mjs --so-lista
 * Visual: o do portal novo (papel creme, cartão da noite com a lâmpada e as ondas, faixa de 5 cores), no bio.css, e,
 * desde 27/12, as pessoas e as capas sobre os blocos de cor, no pessoas.css. A página não mostra
 * número de materiais.
 * Se algo estiver errado, ele avisa e NÃO muda nada.
 * Sem bibliotecas externas: só Node.js (e o Python só para as capas).
 */

import { readFile, writeFile, access, readdir, mkdtemp, rm } from 'node:fs/promises';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import { inflateSync, deflateSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { conferirRegua, tamanhoDaRegua } from './regua-cuidado.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LISTA = join(RAIZ, 'extras', 'links', 'materiais.json');
const PAGINA = join(RAIZ, 'extras', 'links', 'materiais', 'index.html');
const NOME_PAGINA = 'extras/links/materiais/index.html';
const BIO = join(RAIZ, 'extras', 'links', 'index.html');
const NOME_BIO = 'extras/links/index.html';
const SIMBOLO = join(RAIZ, 'extras', 'estilo', 'simbolo.svg');
const SO_CONFERIR = process.argv.includes('--conferir');
const SO_ARTE = process.argv.includes('--so-arte');
const SO_LISTA = process.argv.includes('--so-lista');
const CAPAS = join(RAIZ, 'extras', 'links', 'capas');
/** /kids/livrinho-b01.pdf -> kids--livrinho-b01.webp (o mesmo nome que o capas-pdf.py grava). */
const nomeCapa = (arquivo) => arquivo.replace(/^\//, '').replace(/\//g, '--').replace(/\.pdf$/, '.webp');

/**
 * As capas dos PDFs nas listas (a da bio e a da página de materiais). A miniatura é a 1ª página do PDF: só entra quando
 * o PDF estiver sem laranja (as cores do site não têm laranja). Com false, as duas listas mostram a folha neutra
 * (capas/_folha.svg) no lugar de todas as capas.
 * Quando os PDFs novos estiverem no repositório: rode este arquivo uma vez (o capas-pdf.py refaz as miniaturas dos
 * PDFs que mudaram), confira as capas e ponha cada uma em CAPAS_CONFERIDAS (o aviso mostra o md5).
 * Desde 27/12: true. As 12 capas dos materiais do portal foram conferidas por uma pessoa; o que não pode
 * mostrar a capa (CAPA_ESPERA e CAPA_NEUTRA) fica com a folha neutra na página de materiais.
 */
const CAPAS_NA_LISTA = true;
const COM_CAPAS = process.argv.includes('--com-capas') ? true : process.argv.includes('--sem-capas') ? false : CAPAS_NA_LISTA;
/**
 * Mesmo com as capas ligadas, estes materiais continuam com a folha neutra: o PDF ainda tem laranja (e a capa viria
 * com ele).
 * São os PDFs com texto bíblico, que a troca de cores por script não abre: os livrinhos da Bíblia (b01 a b25), o
 * termômetro da calma e a rotina visual do Luz Kids, o checklist da igreja inclusiva e o roteiro visual do culto.
 * O capas-pdf.py nem abre estes PDFs (nem os de CAPA_NEUTRA). Tire daqui o que for refeito sem laranja.
 */
const CAPA_ESPERA = [
  /^\/kids\/livrinho-b\d+\.pdf$/,
  /^\/kids\/termometro-da-calma\.pdf$/,
  /^\/kids\/rotina-visual-kids\.pdf$/,
  /^\/checklist-igreja-inclusiva\.pdf$/,
  /^\/roteiro-visual-do-culto\.pdf$/,
];
/**
 * As capas do Luz Kids ainda não foram conferidas por uma pessoa (podem ter texto bíblico): até a conferência, a
 * folha neutra fica no lugar delas. Tire daqui depois de conferir.
 */
const CAPA_NEUTRA = [/^\/kids\//];
/**
 * As capas que uma pessoa já conferiu (sem laranja e sem texto bíblico), com o começo do md5 da imagem que ela viu.
 * Só estas aparecem: a capa que não está aqui, ou que mudou depois da conferência (o PDF mudou e o capas-pdf.py refez
 * a miniatura), fica com a folha neutra, e o gerador avisa com o md5 de agora. Antes de gravar, o gerador confere
 * também toda capa que as páginas prontas usam, inclusive as da cena feita à mão na página de materiais, e PARA se
 * uma delas estiver fora daqui ou tiver mudado (conferirCapasDasPaginas).
 * Para pôr uma capa (2 passos): abra a imagem em extras/links/capas, confira (sem laranja e sem texto bíblico) e
 * acrescente aqui o nome e os 8 primeiros caracteres do md5 que o aviso mostrou; depois, a linha "!<nome>.webp" em
 * extras/links/capas/.gitignore (lista de permissão). Sem o segundo passo, a capa passa na trava, mas o git ignora a
 * imagem e ela sai quebrada no site.
 * Desde 27/12: as 12 capas dos materiais do portal, conferidas por uma pessoa.
 */
const CAPAS_CONFERIDAS = new Map([
  ['cartao-como-me-ajudar.webp', 'a39e147a'],
  ['cartaz-como-falar.webp', 'e00ebd45'],
  ['cartoes-comunicacao-culto.webp', '339d73d2'],
  ['checklist-sala-inclusiva.webp', '76133611'],
  ['conheca-o-aluno.webp', '67586367'],
  ['ficha-de-acolhimento.webp', '69b05eb0'],
  ['guia-voluntarios-ministerio-infantil.webp', '21fa11c2'],
  ['placas-inclusao.webp', 'ddece1c2'],
  ['prancha-comunicacao.webp', '8f6d1ac8'],
  ['quadro-primeiro-depois.webp', '0c79e79f'],
  ['rotina-visual.webp', 'b870ca10'],
  ['termometro-das-emocoes.webp', '53ecb78a'],
]);
const md5Curto = (arquivo) => createHash('md5').update(readFileSync(arquivo)).digest('hex').slice(0, 8);
/** 'ok' (conferida e igual à imagem conferida), 'falta' (não há imagem), 'nova:<md5>' (fora da lista) ou
    'mudou:<md5>' (está na lista, mas a imagem mudou). Guardada por rodada; o gerarCapas() limpa depois de rodar. */
const SITUACAO_CAPA = new Map();
function situacaoDaCapa(nome) {
  if (!SITUACAO_CAPA.has(nome)) {
    const arquivo = join(CAPAS, nome);
    let s = 'falta';
    if (existsSync(arquivo)) {
      const md5 = md5Curto(arquivo);
      s = !CAPAS_CONFERIDAS.has(nome) ? `nova:${md5}` : CAPAS_CONFERIDAS.get(nome) === md5 ? 'ok' : `mudou:${md5}`;
    }
    SITUACAO_CAPA.set(nome, s);
  }
  return SITUACAO_CAPA.get(nome);
}
/** O PDF nunca mostra a capa (CAPA_ESPERA e CAPA_NEUTRA), com as capas ligadas ou não. */
const semCapaNunca = (arquivo) => [...CAPA_ESPERA, ...CAPA_NEUTRA].some((r) => r.test(arquivo));
const podeTerCapa = (m) => COM_CAPAS && !semCapaNunca(m.arquivo);
const temCapa = (m) => podeTerCapa(m) && situacaoDaCapa(nomeCapa(m.arquivo)) === 'ok';
/** kids--livrinho-b01.webp -> /kids/livrinho-b01.pdf (o caminho do PDF que daria essa miniatura, o contrário do nomeCapa). */
const pdfDaCapa = (capa) => '/' + capa.toLowerCase().replace(/\.(webp|png|jpe?g|avif|gif|svg)$/, '.pdf').replace(/--/g, '/');

/**
 * A trava das capas, antes de gravar: toda imagem de extras/links/capas que as páginas prontas usam (cartões, leque da
 * bio e a cena feita à mão) tem de estar em CAPAS_CONFERIDAS, igual à imagem conferida; se não, PARA. A miniatura de
 * um PDF que nunca mostra a capa (CAPA_ESPERA e CAPA_NEUTRA) PARA sempre, mesmo que alguém a ponha em
 * CAPAS_CONFERIDAS: pelo nome dos PDFs da lista e, para o que não está na lista, pelo caminho que o nome dá. Depois
 * avisa, sem parar, dos materiais que ficaram com a folha neutra esperando a conferência da capa.
 */
function conferirCapasDasPaginas(paginas, itens) {
  const erros = [];
  const proibidas = new Set(itens.filter((m) => semCapaNunca(m.arquivo)).map((m) => nomeCapa(m.arquivo).toLowerCase()));
  for (const [nome, html] of paginas) {
    const usadas = new Set([...html.matchAll(/capas\/([^"'\s)?#]+)/g)].map((x) => x[1]).filter((n) => n !== '_folha.svg'));
    for (const capa of usadas) {
      if (proibidas.has(capa.toLowerCase()) || semCapaNunca(pdfDaCapa(capa))) {
        erros.push(`${nome} usa capas/${capa}, que é de um PDF que nunca mostra a capa (CAPA_ESPERA ou CAPA_NEUTRA): não entra nem conferida.`);
        continue;
      }
      const s = situacaoDaCapa(capa);
      if (s === 'ok') continue;
      erros.push(`${nome} usa capas/${capa}, ` + (s === 'falta' ? 'que não existe.'
        : s.startsWith('nova:') ? `que ninguém conferiu (md5 ${s.slice(5)}).`
        : `que mudou depois da conferência (md5 ${s.slice(6)}; o conferido era ${CAPAS_CONFERIDAS.get(capa)}).`));
    }
  }
  if (erros.length) {
    throw new Error('Capa sem conferência nas páginas:\n- ' + erros.join('\n- ')
      + '\nConfira a imagem em extras/links/capas (sem laranja e sem texto bíblico) e ponha o nome e o md5 em CAPAS_CONFERIDAS'
      + ' (gerador/montar-links.mjs), ou tire a capa da página (a de CAPA_ESPERA ou CAPA_NEUTRA, só tirando).'
      + ' Até lá, não suba a pasta extras/links/capas.');
  }
  const esperando = [...new Set(itens.filter(podeTerCapa).map((m) => nomeCapa(m.arquivo)))]
    .map((capa) => [capa, situacaoDaCapa(capa)]).filter(([, s]) => s !== 'ok' && s !== 'falta');
  if (esperando.length) {
    console.log('Aviso: capas esperando conferência (até lá, a folha neutra no lugar delas):');
    for (const [capa, s] of esperando) console.log(`  - ${capa}: ${s.startsWith('nova:') ? `nova, md5 ${s.slice(5)}` : `mudou, md5 ${s.slice(6)} (o conferido era ${CAPAS_CONFERIDAS.get(capa)})`}`);
  }
}

/** Os únicos campos que a lista pode ter (ela é pública). "pb" é o aviso de "imprime bem em preto e branco". */
const CAMPOS_PUBLICOS = ['arquivo', 'titulo', 'serve', 'para', 'categoria', 'tambem', 'tipo', 'paginas', 'resumo', 'palavras', 'adaptado', 'pb'];

/**
 * As abas, na ordem em que aparecem. O "id" é o endereço da aba (/links/materiais/#pais ou ?para=pais) e o valor do
 * campo "categoria" da lista. "busca" são outras palavras que as pessoas usam para quem é a aba (entram no índice).
 * "tema" é a cor do público: pais em vermelho, professores em azul, igreja em violeta e o Luz Kids em verde, como o
 * cartão dele na bio (desde 27/12, o amarelo fica só na lâmpada). A aba escolhida ganha um fio no tom do bloco
 * do público (pessoas.css), e não mais o azul forte, que sumiria na aba azul.
 * Desde 27/12 as abas são só texto (sem ícone).
 */
const CATEGORIAS = [
  {
    id: 'pais', nome: 'Pais e cuidadores', desc: 'Para usar em casa, no dia a dia.', tema: 'vermelho',
    busca: 'pai mãe mamãe papai família cuidador cuidadora responsável avó avô vovó vovô neto neta filho filha casa',
  },
  {
    id: 'professores', nome: 'Professores e voluntários', desc: 'Para a sala de aula e o ministério infantil.', tema: 'azul',
    busca: 'professor professora escola sala de aula aluno aluna voluntário voluntária tia tio educador educadora ministério infantil',
  },
  {
    id: 'igreja', nome: 'Igreja e líderes', desc: 'Para o culto, a recepção e a liderança.', tema: 'violeta',
    busca: 'igreja culto pastor pastora líder liderança recepção templo congregação ministério',
  },
  {
    id: 'kids', nome: 'Luz Kids', desc: 'Livrinhos da Bíblia, desenhos e atividades para as crianças.', tema: 'verde',
    busca: 'criança crianças infantil Bíblia bíblica história',
  },
];

/** Luz Kids: um bloco por tipo, nesta ordem. Tipo que não estiver aqui vai para "Outros materiais", no fim.
 *  "atalho" é o nome curto do botão no topo da aba; "busca", outras palavras para esse tipo. */
const TIPOS_KIDS = [
  { tipo: 'livrinho', id: 'livrinhos', nome: 'Livrinhos da Bíblia', atalho: 'Livrinhos', mais: 'Ver todos os livrinhos',
    busca: 'livro livrinho historinha história bíblica leitura ler junto escola dominical domingo' },
  { tipo: 'colorir', id: 'colorir', nome: 'Desenhos para colorir', atalho: 'Colorir', mais: 'Ver todos os desenhos',
    busca: 'colorir pintar pintura desenho escola dominical domingo' },
  { tipo: 'atividade', id: 'atividades', nome: 'Atividades', atalho: 'Atividades', mais: 'Ver todas as atividades',
    busca: 'atividade jogo brincadeira passatempo escola dominical domingo' },
];
const OUTROS_KIDS = { id: 'outros', nome: 'Outros materiais', mais: 'Ver todos' };
/** Quantos cartões de cada tipo do Luz Kids aparecem antes do botão "Ver todos". */
const VISIVEIS = 4;

/** Lucide "download". */
const ICONE_BAIXAR = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg>';
const svg = (miolo) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${miolo}</svg>`;
/** Lucide "chevron-down": o "Ver todos" abre mais cartões logo abaixo. */
const ICONE_ABRIR = svg('<path d="m6 9 6 6 6-6"/>');
/** Lucide "arrow-down": os atalhos do Luz Kids levam a um bloco mais abaixo na página. */
const ICONE_DESCER = svg('<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>');
/** Aspas retas viram aspas curvas só na página (o materiais.json e o portal continuam com o texto original). */
const aspas = (v) => String(v ?? '').replace(/"([^"]+)"/g, '\u201C$1\u201D');
/**
 * Nenhuma palavra sozinha na última linha (a regra do visual da bio): palavra de 1 letra vai junto com a seguinte; de
 * 2 letras, só se a seguinte for curta; as duas últimas ficam juntas se a última tiver até 8 letras e o par couber em
 * 16 (assim, com a letra grande, nenhum bloco fica comprido a ponto de quebrar a palavra).
 */
function cola(texto, limite = 16) {
  const p = String(texto ?? '').split(' ');
  if (p.length < 3) return p.join(' ');
  const tam = (w) => w.replace(/^[,.;:]+|[,.;:]+$/g, '').length;
  return p.map((w, i) => {
    if (i === p.length - 1) return w;
    const prox = p[i + 1];
    const junta = tam(w) === 1 || (tam(w) === 2 && tam(prox) <= 7)
      || (i === p.length - 2 && tam(prox) <= 8 && w.length + 1 + prox.length <= limite);
    return w + (junta ? '\u00A0' : ' ');
  }).join('');
}


const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
/** Texto de busca: minúsculas e sem acento, para "oracao" achar "oração". */
const simples = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/* Espaço que não quebra (\u00A0) entre número e palavra: "3 páginas" nunca se separa na linha. */
const paginas = (n) => (n === 1 ? '1\u00A0página' : `${n}\u00A0páginas`);

/* ---- Busca. As regras ficam em extras/links/busca.js, o MESMO arquivo que a página usa (o gerador roda ele aqui), e
   as palavras, em gerador/busca.json, o único lugar delas (as da revisão de conteúdo, as variações e o "não corrigir").
   Ele fica aqui no gerador, fora de extras/ (que vai inteira para o ar), porque guarda as anotações de trabalho; a
   página recebe só a cópia limpa, sem elas (blocoDaBusca). Assim o
   índice de cada cartão sai com as mesmas regras da busca da página: sem plural, sem gerúndio ("batendo" = "bater"),
   com as palavras iguais ("autista" = "autismo"), sem as palavras comuns ("para", "filho", "não") e com as expressões
   que viram uma palavra só ("lição de casa" acha a rotina, e não a "lição" da escola dominical). Na página, a busca
   compara a palavra inteira ("noe" acha Noé e não acha Noemi). ---- */
const BUSCA_JSON = join(RAIZ, 'gerador', 'busca.json');
const NOME_BUSCA = 'gerador/busca.json';
const BUSCA_JS = join(RAIZ, 'extras', 'links', 'busca.js');
let BUSCA = null; /* o busca.json */
let MOTOR = null; /* as regras do busca.js com as palavras do busca.json */
async function lerBusca() {
  try { BUSCA = JSON.parse(await readFile(BUSCA_JSON, 'utf8')); } catch (e) { throw new Error(`${NOME_BUSCA} não abriu (${e.message}).`); }
  const ctx = { window: {} };
  runInNewContext(await readFile(BUSCA_JS, 'utf8'), ctx, { timeout: 5000, filename: 'extras/links/busca.js' });
  if (!ctx.window.LuzBusca) throw new Error('extras/links/busca.js não criou as regras da busca (LuzBusca).');
  MOTOR = ctx.window.LuzBusca.criar(BUSCA);
}
const unicos = (lista) => [...new Set(lista)];
/** Palavras de um ou mais textos, na forma de comparar. Cada texto à parte: uma expressão não junta dois textos. */
const termos = (...textos) => unicos(textos.flat().flatMap((t) => [...MOTOR.indice(String(t ?? ''))]));
/* Palavras de uma frase: cada pedaço entre espaços que tem letra ou número ("4" conta; "—" não). */
const MAX_PALAVRAS_SERVE = 15;
const contarPalavras = (v) => String(v || '').trim().split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;

/** Palavras da aba (e das outras abas em que ele aparece) e do tipo. O tipo do Luz Kids só vale para material do Luz
 *  Kids: uma história social da aba Pais, do tipo "Livrinho", não herda "historinha" nem "escola dominical". */
function dasAbas(m) {
  const tipo = m.categoria === 'kids' ? TIPOS_KIDS.find((t) => t.tipo === simples(m.tipo)) : null;
  return [...[m.categoria, ...(m.tambem || [])].map((id) => { const c = CATEGORIAS.find((x) => x.id === id); return c ? `${c.nome} ${c.busca}` : ''; }),
    tipo ? tipo.busca : '',
    m.adaptado ? 'adaptado adaptada adaptação adaptar acessível' : ''];
}
/** Palavras do busca.json só para este material ("extras": o materiais.json tem dona; as da busca ficam lá). */
const extrasDe = (m) => (BUSCA.extras || {})[m.arquivo] || [];

/**
 * Assuntos de busca.json (as linhas da revisão de conteúdo) de cada material, com a posição dele na linha (1 = o primeiro).
 * "tipo:livrinho" vale os livrinhos do Luz Kids que a linha ainda não citou, todos na posição dele.
 * Devolve: arquivo -> [{ id, pos, soltas, token }].
 */
function assuntosPorMaterial(itens) {
  const mapa = new Map();
  for (const a of BUSCA.assuntos || []) {
    const linha = MOTOR.linhas[a.id];
    const citados = (a.materiais || []).filter((r) => !r.startsWith('tipo:'));
    const lista = [];
    (a.materiais || []).forEach((ref, i) => {
      const doTipo = ref.startsWith('tipo:') ? simples(ref.slice(5)) : null;
      const alvos = doTipo ? itens.filter((m) => m.categoria === 'kids' && simples(m.tipo) === doTipo && !citados.includes(m.arquivo)).map((m) => m.arquivo) : [ref];
      for (const arquivo of alvos) if (!lista.some((x) => x.arquivo === arquivo)) lista.push({ arquivo, pos: i + 1 });
    });
    for (const x of lista) {
      if (!mapa.has(x.arquivo)) mapa.set(x.arquivo, []);
      mapa.get(x.arquivo).push({ id: a.id, pos: x.pos, soltas: [...linha.soltas], token: linha.token });
    }
  }
  return mapa;
}
let ASSUNTOS = new Map();

/** Índice de busca de um material. Antes do "|": as palavras do assunto (campo "palavras", "extras" e as das linhas
 *  de busca.json, com a marca da linha, como "_sono"), que valem mais quando nenhum material tem todas as palavras.
 *  Depois: o texto dele e as palavras da aba e do tipo. */
function indice(m) {
  const assuntos = ASSUNTOS.get(m.arquivo) || [];
  const chave = unicos([...termos(m.palavras, extrasDe(m)), ...assuntos.flatMap((x) => [...x.soltas, x.token])]);
  const resto = termos(m.titulo, m.serve, m.para, m.tipo, m.resumo, m.adaptado, ...dasAbas(m)).filter((p) => !chave.includes(p));
  return [...chave, '|', ...resto];
}
/** Para onde a página pode corrigir um erro de digitação (data-corrige): só as palavras escolhidas (título, "palavras",
 *  "extras", tipo e abas), de 5 letras ou mais. O texto livre ("serve", "para", "resumo") fica de fora: de lá viriam
 *  "contar", "sente" e "forte", e "cantar", "dentes" e "corte" seriam trocados por elas. As palavras das linhas de
 *  busca.json também ficam de fora: "mordeu" não pode virar "morreu". */
function alvosDaCorrecao(itens) {
  const alvos = new Set();
  for (const m of itens) {
    for (const p of termos(m.titulo, m.palavras, m.tipo, ...dasAbas(m), extrasDe(m))) if (/^[a-z]{5,}$/.test(p)) alvos.add(p);
  }
  return [...alvos].sort();
}
/** Expressões inteiras do campo "palavras" ("deficiência visual" vira "deficiencia_visual"). Na busca, quem tem a
 *  expressão inteira que a pessoa escreveu vem antes de quem só tem as palavras soltas. */
function frases(m) {
  return unicos(String(m.palavras || '').split(',').map((p) => termos(p)).filter((ws) => ws.length >= 2).map((ws) => ws.join('_')));
}

/** Como mostrar a palavra corrigida ("Mostrando resultados para “insônia”"): como ela aparece nos materiais, com
 *  acento. Só as que a página pode corrigir.
 *  - Maiúscula só para nome próprio: a palavra aparece com maiúscula no campo "palavras" (que é todo em minúscula,
 *    menos os nomes: "Moisés, bebê, cesto") ou no meio de uma frase, e nunca em minúscula nos materiais. A maiúscula do
 *    começo do título ("Ficha de acolhimento") não conta: "a ficha", e não "a Ficha". As linhas do busca.json, todas
 *    em minúscula, só ajudam com o acento.
 *  - A própria palavra vence o plural dela. Quando só existe o plural, vale a forma sem o "s" ("figuras" → "figura"),
 *    menos nos nomes próprios, que ficam como estão ("Moisés", "Pentecostes", "Libras", "Golias"; tirar o "s" dava
 *    "Moisé"), e no fim em vogal + "i" ("depois", e não "depoi"). */
function singular(w) {
  const regras = [[/ões$/, 'ão'], [/ães$/, 'ão'], [/ais$/, 'al'], [/([rz])es$/, '$1'], [/ns$/, 'm'], [/([^s])s$/, '$1']];
  for (const [re, por] of regras) if (re.test(w)) return w.replace(re, por);
  return w;
}
function grafias(itens, alvos) {
  const quer = new Set(alvos);
  const textos = [];
  for (const m of itens) {
    textos.push([m.palavras, 'palavras']);
    for (const t of [m.titulo, m.tipo, m.serve, m.para, ...dasAbas(m), ...extrasDe(m)]) textos.push([t, 'texto']);
  }
  for (const a of BUSCA.assuntos || []) for (const p of a.palavras || []) textos.push([p, 'busca']);
  const vistas = {};
  for (const [texto, fonte] of textos) {
    /* split com parênteses: as posições ímpares são o que separa as palavras (espaço, vírgula, ponto...). */
    const partes = String(texto || '').split(/([^\p{L}\p{N}]+)/u);
    let comeco = true;
    partes.forEach((w, i) => {
      if (i % 2) { if (/[.!?:…]/u.test(w)) comeco = true; return; }
      if (!w) return;
      const noComeco = comeco;
      comeco = false;
      const s = simples(w);
      if (!s || s.includes(' ')) return;
      const k = MOTOR.chave(s);
      if (!quer.has(k)) return;
      const exata = s === k;
      if (!exata && simples(singular(w)) !== k) return;
      const maiuscula = w !== w.toLocaleLowerCase('pt-BR');
      (vistas[k] = vistas[k] || []).push({ w, exata, maiuscula, nome: maiuscula && (fonte === 'palavras' || (fonte === 'texto' && !noComeco)), minuscula: !maiuscula && fonte !== 'busca' });
    });
  }
  const melhor = {};
  for (const [k, lista] of Object.entries(vistas)) {
    const exatas = lista.filter((x) => x.exata);
    const usar = exatas.length ? exatas : lista;
    const nome = usar.find((x) => x.nome);
    if (nome && !usar.some((x) => x.minuscula)) { melhor[k] = nome.w; continue; }
    const w = (usar.find((x) => !x.maiuscula) || usar[0]).w.toLocaleLowerCase('pt-BR');
    if (exatas.length) { melhor[k] = w; continue; }
    const s = singular(w);
    melhor[k] = /[aeiouáéíóúâêôãõ]i$/.test(s) ? w : s;
  }
  return Object.fromEntries(Object.keys(melhor).sort().filter((k) => melhor[k] !== k).map((k) => [k, melhor[k]]));
}

/** As palavras da busca que a página recebe (no fim do HTML, entre BUSCA:INICIO e BUSCA:FIM): o busca.json sem as
 *  anotações, sem "extras" (já estão no índice) e sem os materiais e os nomes das linhas (já estão em data-destaque).
 *  Vai como dado (type="application/json"), que o navegador não roda: a regra de segurança do site continua igual. */
function blocoDaBusca(itens, alvos) {
  const dados = {};
  // A lista "naoRegistrar" vale só no portal: não vai para a página.
  for (const [k, v] of Object.entries(BUSCA)) if (!k.startsWith('_') && k !== 'extras' && k !== 'naoRegistrar') dados[k] = v;
  dados.assuntos = (BUSCA.assuntos || []).map(({ assunto, materiais, ...resto }) => resto);
  dados.grafias = grafias(itens, alvos);
  const json = JSON.stringify(dados).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return `<script type="application/json" id="busca-dados">${json}</script>`;
}

/** Confere o busca.json: material que não existe, frase repetida em dois assuntos, palavra que nunca conta e link de
 *  aviso fora do permitido (só tel: e o site do CVV). Erro aqui = nada muda. */
function conferirBusca(itens) {
  const erros = [];
  const onde = NOME_BUSCA;
  const arquivos = new Set(itens.map((m) => m.arquivo));
  const avisos = BUSCA.avisos || {};
  const existe = (lugar, ref) => {
    if (typeof ref !== 'string') { erros.push(`${onde}, ${lugar}: material sem endereço.`); return; }
    if (ref.startsWith('tipo:')) {
      if (!itens.some((m) => m.categoria === 'kids' && simples(m.tipo) === simples(ref.slice(5)))) erros.push(`${onde}, ${lugar}: "${ref}" não tem nenhum material do Luz Kids.`);
    } else if (!arquivos.has(ref)) erros.push(`${onde}, ${lugar}: o material ${ref} não está no materiais.json.`);
  };
  const nunca = (lugar, p) => { if (!termos(p).length) erros.push(`${onde}, ${lugar}: "${p}" sozinha nunca conta na busca (é palavra comum). Use numa frase.`); };
  for (const [ref] of Object.entries(BUSCA.extras || {})) existe('extras', ref);
  /* naoRegistrar (só no portal): uma palavra por item, que não seja palavra de ajuda (essa já não é registrada). */
  if (BUSCA.naoRegistrar !== undefined && !Array.isArray(BUSCA.naoRegistrar)) erros.push(`${onde}: "naoRegistrar" precisa ser uma lista.`);
  for (const p of BUSCA.naoRegistrar || []) {
    const k = MOTOR.chavesDaFrase(String(p));
    if (typeof p !== 'string' || k.length !== 1) erros.push(`${onde}, naoRegistrar: "${p}" precisa ser uma palavra só (que não seja palavra comum).`);
    else if ((MOTOR.gatilhos[k[0]] || []).some((id) => ['vida', 'violencia', 'apoio'].includes(MOTOR.linhas[id].aviso))) erros.push(`${onde}, naoRegistrar: "${p}" já é palavra de ajuda.`);
  }
  for (const [nome, L] of Object.entries(BUSCA.lugares || {})) {
    for (const tipo of ['crise', 'rotina']) if (L[tipo]) existe(`lugar "${nome}"`, L[tipo]);
    for (const p of L.palavras || []) if (MOTOR.chavesDaFrase(p).length === 1) nunca(`lugar "${nome}"`, p);
  }
  const ids = new Set();
  const frasesVistas = new Map();
  for (const a of BUSCA.assuntos || []) {
    const lugar = `assunto "${a.id}"`;
    if (!/^[a-z0-9_]+$/.test(String(a.id || ''))) erros.push(`${onde}: o assunto "${a.id}" precisa de id em minúsculas, sem acento nem espaço.`);
    if (ids.has(a.id)) erros.push(`${onde}: o id "${a.id}" aparece duas vezes.`);
    ids.add(a.id);
    if (a.aviso && !avisos[a.aviso]) erros.push(`${onde}, ${lugar}: o aviso "${a.aviso}" não existe em "avisos".`);
    if (a.lugar && !['crise', 'rotina'].includes(a.lugar)) erros.push(`${onde}, ${lugar}: "lugar" é "crise" ou "rotina".`);
    for (const r of a.materiais || []) existe(lugar, r);
    for (const p of a.palavras || []) {
      /* Nome de expressão ("morto_vida") não vai nas palavras do assunto: a busca lê "morto vida", que ninguém escreve, e
         a expressão nunca daria aviso. Escreva a frase como a pessoa escreve ("queria estar morto"). */
      if (String(p).includes('_')) { erros.push(`${onde}, ${lugar}: "${p}" tem "_" (nome de expressão não vai nas palavras do assunto; escreva a frase como a pessoa escreve).`); continue; }
      const k = MOTOR.chavesDaFrase(p);
      if (!k.length) { erros.push(`${onde}, ${lugar}: "${p}" não tem nenhuma palavra que conte.`); continue; }
      if (k.length === 1) { nunca(lugar, p); continue; }
      const chave = k.join(' ');
      const outra = frasesVistas.get(chave);
      if (outra && outra !== a.id) erros.push(`${onde}: a frase "${p}" está em dois assuntos ("${outra}" e "${a.id}").`);
      frasesVistas.set(chave, a.id);
    }
    for (const p of a.ordena || []) if (!MOTOR.chavesDaFrase(p).length) erros.push(`${onde}, ${lugar}: "ordena" tem "${p}", sem palavra que conte.`);
    for (const g of a.juntas || []) if (!g.some((p) => MOTOR.chavesDaFrase(p).length)) erros.push(`${onde}, ${lugar}: um grupo de "juntas" está vazio.`);
    if (!(a.palavras || []).length && !(a.juntas || []).length) erros.push(`${onde}, ${lugar}: sem "palavras" nem "juntas", ninguém chega nele.`);
  }
  for (const [id, av] of Object.entries(avisos)) {
    const texto = String(av.texto || '');
    if (!texto.trim()) erros.push(`${onde}: o aviso "${id}" está sem texto.`);
    for (const [trecho, href] of Object.entries(av.links || {})) {
      if (!texto.includes(trecho)) erros.push(`${onde}: no aviso "${id}", o link "${trecho}" não está no texto.`);
      if (!/^(tel:\d{3}|https:\/\/cvv\.org\.br\/)$/.test(href)) erros.push(`${onde}: no aviso "${id}", o link "${href}" não é permitido (só tel: de 3 números ou https://cvv.org.br/).`);
    }
    if (av.guardar !== undefined && typeof av.guardar !== 'boolean') erros.push(`${onde}: no aviso "${id}", "guardar" é true ou false.`);
    if (av.parcial !== undefined && typeof av.parcial !== 'boolean') erros.push(`${onde}: no aviso "${id}", "parcial" é true ou false.`);
    if (av.botao !== undefined) {
      const b = av.botao || {};
      const txt = String(b.texto || '').trim();
      if (!txt || txt.length > 30) erros.push(`${onde}: no aviso "${id}", o "botao" precisa de "texto" (até 30 letras).`);
      if (!/^tel:\d{3}$/.test(String(b.href || ''))) erros.push(`${onde}: no aviso "${id}", o "botao" só liga para tel: de 3 números ("tel:188").`);
    }
  }
  /* Expressões: "vira" em minúsculas, e cada frase (escrita ou de "combinar") com 2 palavras ou mais, sem contar as
     "pulaveis" (a busca ignora expressão de uma palavra só). A busca compara grupo por grupo, sem montar as
     combinações (busca.js, trocarExpressoes): o que pesa no celular é o número de opções (frases escritas e palavras
     dos grupos) e o de grupos, não o de combinações. */
  const pula = new Set((BUSCA.pulaveis || []).map((p) => simples(p)));
  const palavrasDe = (f) => simples(f).split(' ').filter((w) => w && !pula.has(w)).length;
  let opcoes = 0;
  for (const e of BUSCA.expressoes || []) {
    const nome = `expressão "${e.vira}"`;
    if (!/^[a-z0-9_]+$/.test(String(e.vira || ''))) erros.push(`${onde}: a ${nome} precisa de "vira" em minúsculas, sem acento nem espaço.`);
    if (e.combinar !== undefined && (!Array.isArray(e.combinar) || !e.combinar.length || !e.combinar.every((g) => Array.isArray(g) && g.length && g.every((p) => typeof p === 'string')))) {
      erros.push(`${onde}: na ${nome}, "combinar" é uma lista de grupos de palavras ([["pai", "mãe"], ["bate"]]).`);
      continue;
    }
    if ((e.combinar || []).length > 6) erros.push(`${onde}: na ${nome}, "combinar" tem ${e.combinar.length} grupos (o limite é 6).`);
    if (e.aceitaNome !== undefined && (typeof e.aceitaNome !== 'boolean' || (e.combinar || []).length < 2)) erros.push(`${onde}: na ${nome}, "aceitaNome" é true ou false e só vale com "combinar" de 2 grupos ou mais.`);
    const lista = MOTOR.frasesDaExpressao(e);
    if (!lista.length) erros.push(`${onde}: a ${nome} não tem "frases" nem "combinar".`);
    /* A expressão de ajuda (_vida, _apoio, _violencia) só serve se alguma palavra de assunto vira ela (sozinha ou dentro de
       uma frase): senão a frase de risco nunca dá o aviso e vai para a IA. */
    if (/_(vida|apoio|violencia)$/.test(String(e.vira || '')) && !(MOTOR.gatilhos[e.vira] || []).length && !MOTOR.frases.some((f) => f.k.includes(e.vira))) {
      erros.push(`${onde}: a ${nome} não chama nenhum assunto (nenhuma palavra de assunto vira "${e.vira}"): ela nunca daria o aviso.`);
    }
    opcoes += (e.frases || []).length + (e.combinar || []).reduce((n, g) => n + g.length, 0);
    const curtas = lista.filter((f) => palavrasDe(f) < 2);
    if (curtas.length) erros.push(`${onde}: na ${nome}, "${curtas[0]}" tem uma palavra só (use "iguais")${curtas.length > 1 ? `; e mais ${curtas.length - 1} assim` : ''}.`);
  }
  if (opcoes > 3000) erros.push(`${onde}: as expressões somam ${opcoes} opções (o limite é 3000, para a busca continuar rápida no celular).`);
  return erros;
}

/* ---- A conferência de cuidado do portal (lupa, Pergunte à Luz e métricas): vida (o cartão do CVV), violência e apoio
   (a busca não é registrada nem vai para o endereço), com as MESMAS palavras e regras desta busca. As tabelas saem do
   próprio busca.js (as expressões e as frases na ordem da bio, as palavras soltas, as palavras conhecidas) e a função é
   a de gerador/cuidado-portal.js. Vão para o navegador (apps-script/portal/Cuidado.html, entre CUIDADO:INICIO e
   CUIDADO:FIM) e para o servidor (apps-script/portal/CuidadoServidor.js, como está no ar: só cuidado_ e
   montarCuidado_): nenhuma lista feita à mão.
   Antes de gravar, confere: cada palavra de cada assunto dá, no portal, o mesmo aviso de ajuda que na bio. A pasta
   apps-script/ fica só no computador (não vai para o GitHub); sem ela, este passo é pulado. O portal só muda no ar
   depois de enviado ao Apps Script, com o "pode" do dono. ---- */
const PORTAL = join(RAIZ, 'apps-script', 'portal');
const CUIDADO_FONTE = join(RAIZ, 'gerador', 'cuidado-portal.js');
const CUIDADO_HTML = join(PORTAL, 'Cuidado.html');
const CUIDADO_SERVIDOR = join(PORTAL, 'CuidadoServidor.js');
const CUIDADO_INICIO = '/* CUIDADO:INICIO (gerado com as palavras da busca de materiais: não mude à mão) */';
const CUIDADO_FIM = '/* CUIDADO:FIM */';
const AJUDA = ['vida', 'violencia', 'apoio'];
/* Erro de 1 letra numa palavra de ajuda ("quero morer"), como na bio (ajudaPorErro no busca.js): vale nas palavras de
   ajuda de 5 letras ou mais. Perto = a 1 letra de uma delas. */
const porErro = () => Object.keys(MOTOR.gatilhos).filter((k) => /^[a-z]{5,}$/.test(k) && MOTOR.gatilhos[k].some((id) => AJUDA.includes(MOTOR.linhas[id].aviso)));
const pertoDeAjuda = (p, chaves) => /^[a-z]{5,}$/.test(p) && chaves.some((k) => Math.abs(k.length - p.length) <= 1 && MOTOR.umaLetra(p, k));
/** As palavras de todos os materiais (o vocabulário que a bio usa para não tomar palavra de verdade por erro). */
function vocabulario(itens) {
  const v = {};
  for (const m of itens) for (const p of indice(m)) if (p !== '|') v[p] = true;
  return v;
}
function dadosDoCuidado(vocab) {
  const avisoDe = (id) => { const L = MOTOR.linhas[id]; return L && AJUDA.includes(L.aviso) ? L.aviso : ''; };
  /* Palavra solta (ou expressão inteira, como "ele quer me matar") -> os avisos de ajuda dela. */
  const soltas = {};
  for (const [k, ids] of Object.entries(MOTOR.gatilhos)) {
    if (k.startsWith('_')) continue;   // o "_assunto" de uma frase
    const av = AJUDA.filter((a) => ids.some((id) => avisoDe(id) === a));
    if (av.length) soltas[k] = av.join(' ');
  }
  const todas = MOTOR.frases.map((f) => [f.k, avisoDe(f.linha)]);   // na ordem da bio (a mais longa antes)
  /* As palavras da ajuda: as soltas, as das frases de ajuda e as das expressões que viram ajuda. A frase ou a expressão
     de outro assunto só entra se divide uma palavra com elas: só assim ela pode "comer" uma palavra de ajuda
     ("primeiros socorros", "se corta o cabelo"); as outras não mudam nada. */
  const daAjuda = new Set(Object.keys(soltas));
  todas.forEach(([k, a]) => { if (a) k.forEach((w) => daAjuda.add(w)); });
  const expAjuda = (e) => daAjuda.has(e.vira);
  MOTOR.expressoes.forEach((e) => { if (expAjuda(e)) e.grupos.forEach((g) => g.forEach((k) => k.forEach((w) => daAjuda.add(w)))); });
  const toca = (k) => k.some((w) => daAjuda.has(w));
  /* A mesma frase duas vezes (o mesmo assunto, escrita de dois jeitos que a busca lê igual): a busca usa sempre a primeira
     (trocarFrases), então a repetida sai sem mudar nada. Duas frases iguais em assuntos diferentes já são erro acima. */
  const vistas = new Set();
  const frases = todas.filter(([k, a]) => a || toca(k)).map(([k, a]) => [k.join(' '), a])
    .filter(([k]) => !vistas.has(k) && vistas.add(k));
  const expressoes = MOTOR.expressoes.filter((e) => expAjuda(e) || e.grupos.some((g) => g.some(toca))).map((e) => {
    const o = { v: e.vira, g: e.grupos.map((g) => [...new Set(g.map((k) => k.join(' ')))].join('|')) };
    if (e.nome) o.n = 1;
    /* a: expressão só da busca (não é palavra que se escreve, como "medo") que vira violência ou apoio, e não vida. */
    const av = new Set((soltas[e.vira] || '').split(' ').filter(Boolean));
    todas.forEach(([k, a]) => { if (a && k.includes(e.vira)) av.add(a); });
    if (MOTOR.simples(e.vira) !== e.vira && !av.has('vida') && (av.has('violencia') || av.has('apoio'))) o.a = 1;
    return o;
  });
  /* As palavras de verdade a 1 letra de uma de ajuda (dos materiais, da lista "naoCorrigir" e as de outros assuntos):
     na bio elas não são erro ("morder" não é "morrer"). Só essas vão para o portal, e não o vocabulário inteiro. */
  const chaves = porErro();
  const naoErro = [...new Set([...Object.keys(vocab), ...Object.keys(MOTOR.naoCorrigir), ...Object.keys(MOTOR.gatilhos)])]
    .filter((p) => !soltas[p] && pertoDeAjuda(p, chaves)).sort();
  const L = MOTOR.letras;
  return {
    pulaveis: Object.keys(MOTOR.pulaveis).sort().join(' '),
    iguais: MOTOR.iguais, erros: MOTOR.erros,
    conhecidas: expressoes.some((e) => e.n) ? Object.keys(MOTOR.conhecidas).filter((w) => /^[a-z]{2,}$/.test(w)).sort().join(' ') : '',
    soltas, frases, expressoes,
    naoErro: naoErro.join(' '),
    /* naoRegistrar (só no portal): a busca vazia com uma destas palavras não é registrada; não mostram aviso. */
    naoRegistrar: [...new Set((BUSCA.naoRegistrar || []).map((p) => MOTOR.chavesDaFrase(String(p))[0]).filter(Boolean))].sort().join(' '),
    letras: { perto: L.perto, som: L.som, somInicio: L.somInicio, vogais: L.vogais }
  };
}
/** Confere a função do portal, com os dados, contra a busca da bio. Erro aqui = nada muda. */
function conferirCuidado(dados, funcao, vocab) {
  const ctx = {};
  runInNewContext(`${funcao}\nthis.conferir = criarCuidado(${JSON.stringify(dados)});`, ctx, { timeout: 5000, filename: 'gerador/cuidado-portal.js' });
  const erros = [];
  const nome = (l) => AJUDA.filter((a) => l.includes(a)).join(' + ') || 'nenhum';
  const frases = new Set();
  for (const a of BUSCA.assuntos || []) for (const p of a.palavras || []) frases.add(p);
  for (const p of frases) {
    const c = ctx.conferir(p);
    const portal = nome(AJUDA.filter((a) => c[a])), bio = nome(MOTOR.analisar(p).avisos);
    if (portal !== bio) erros.push(`"${p}": aviso de ajuda no portal ${portal}, na bio ${bio}.`);
  }
  /* A bio tira da busca a palavra comum e a de "juntas"; o portal não leva essas listas: nenhuma delas pode ser
     palavra solta de ajuda. */
  const juntas = (BUSCA.assuntos || []).flatMap((a) => (a.juntas || []).flat());
  for (const w of [...(BUSCA.comuns || []), ...juntas]) {
    const s = MOTOR.simples(w), f = MOTOR.iguais[s] || s;
    if (dados.soltas[MOTOR.chave(s)] || dados.soltas[MOTOR.erros[f] || f]) erros.push(`"${w}" é palavra comum (ou de "juntas") e palavra de ajuda ao mesmo tempo.`);
  }
  /* Erro de 1 letra. Os avisos de ajuda da bio (os que não ficam no histórico) têm de ser vida, violência e apoio. A bio
     não procura erro na palavra comum, na "sozinha" nem na de "juntas" (elas saem antes); o portal não leva essas
     listas: nenhuma delas pode ficar a 1 letra de uma palavra de ajuda. */
  const deAjuda = Object.keys(MOTOR.avisos).filter((a) => MOTOR.avisos[a].guardar === false).sort();
  if (deAjuda.join(' ') !== [...AJUDA].sort().join(' ')) erros.push(`os avisos de ajuda da bio são ${deAjuda.join(', ')}, e o portal conhece só ${AJUDA.join(', ')}.`);
  const chaves = porErro();
  const doBase = (b) => { const f = MOTOR.iguais[b] || b; return MOTOR.erros[f] || f; };
  const semErro = [...Object.keys(MOTOR.comuns), ...Object.keys(MOTOR.sozinhas)].filter((c) => pertoDeAjuda(MOTOR.chave(c), chaves) || pertoDeAjuda(doBase(c), chaves));
  MOTOR.juntas.forEach((J) => J.grupos.forEach((g) => Object.keys(g).forEach((k) => { if (pertoDeAjuda(k, chaves)) semErro.push(k); })));
  for (const w of semErro) erros.push(`"${w}" é palavra comum (ou "sozinha", ou de "juntas") e fica a 1 letra de uma palavra de ajuda.`);
  /* Cada palavra de ajuda com cada erro de 1 letra (uma a menos, a mais, trocada ou invertida): o mesmo aviso de ajuda
     no portal e na bio (que não toma palavra dos materiais por erro). */
  const ctxBio = { itens: [], vocab, vocabLista: [], alvos: [] };
  const LETRAS = 'abcdefghijklmnopqrstuvwxyz';
  let diferentes = 0;
  for (const k of chaves) {
    const variantes = new Set();
    for (let i = 0; i <= k.length; i++) {
      for (const c of LETRAS) { variantes.add(k.slice(0, i) + c + k.slice(i)); if (i < k.length) variantes.add(k.slice(0, i) + c + k.slice(i + 1)); }
      if (i < k.length) variantes.add(k.slice(0, i) + k.slice(i + 1));
      if (i < k.length - 1) variantes.add(k.slice(0, i) + k[i + 1] + k[i] + k.slice(i + 2));
    }
    for (const v of variantes) {
      const c = ctx.conferir(v), b = MOTOR.buscar(v, ctxBio);
      const portal = nome(AJUDA.filter((a) => c[a])), bio = nome(b.buscando ? b.q.avisos : []);
      if (portal !== bio && ++diferentes <= 10) erros.push(`"${v}" (erro em "${k}"): aviso de ajuda no portal ${portal}, na bio ${bio}.`);
    }
  }
  if (diferentes > 10) erros.push(`e mais ${diferentes - 10} erros de 1 letra com aviso diferente.`);
  /* A régua: o que as listas antigas do portal pegavam continua dando o mesmo aviso no portal. */
  for (const e of conferirRegua({ portal: ctx.conferir })) erros.push(`régua (gerador/regua-cuidado.mjs): ${e}`);
  return erros;
}
/** O Cuidado.html e o CuidadoServidor.js do portal, prontos (ou null sem a pasta do portal). Confere antes. */
async function montarCuidado(itens) {
  if (!existsSync(CUIDADO_HTML)) return null;
  const fonte = (await readFile(CUIDADO_FONTE, 'utf8')).replace(/\r\n/g, '\n');   // com CRLF (git com autocrlf), sai igual
  const funcao = fonte.slice(fonte.indexOf('function criarCuidado(')).trim();
  if (!funcao.startsWith('function criarCuidado(')) throw new Error('gerador/cuidado-portal.js está sem a função criarCuidado.');
  const vocab = vocabulario(itens);
  const dados = dadosDoCuidado(vocab);
  const erros = conferirCuidado(dados, funcao, vocab);
  if (erros.length) throw new Error('A conferência de cuidado do portal não bate com a busca da bio:\n- ' + erros.join('\n- '));
  const limpar = (txt) => txt.replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const json = limpar(JSON.stringify(dados));
  /* Os textos dos avisos de violência e de apoio (os mesmos já revisados do busca.json, em pedaços, com os números
     como links), para o navegador mostrar mesmo antes de a busca da bio chegar. Só no navegador. O "apoio_violencia"
     vai embaixo do cartão de violência: é o de apoio sem a frase da paciência e sem o 192. */
  const textos = {};
  for (const id of ['violencia', 'apoio', 'apoio_violencia']) {
    const pedacos = MOTOR.pedacosDoAviso(id);
    if (!pedacos.length) throw new Error(`O aviso "${id}" sumiu do busca.json: o portal precisa dele.`);
    textos[id] = { pedacos, botao: MOTOR.botaoDoAviso(id) || null };
  }
  const recuar = (txt) => txt.split('\n').map((l) => (l ? '  ' + l : l)).join('\n');
  const html = trocar(await readFile(CUIDADO_HTML, 'utf8'), CUIDADO_INICIO, CUIDADO_FIM,
    `  const DADOS_CUIDADO = ${json};\n  const AVISOS_CUIDADO = ${limpar(JSON.stringify(textos))};\n${recuar(funcao)}`, '  ', 'apps-script/portal/Cuidado.html');
  /* O CuidadoServidor.js sai como está no ar desde a versão 45: só cuidado_ e montarCuidado_. Quem decide é o
     Assistente.gs (ehCrise_ e marcasDeCuidado_) e o Metricas.gs (termoBuscaSeguro_). O gerado de antes trazia também
     ehCrise_ e podeRegistrar_: com o Assistente.gs no ar, ficariam dois ehCrise_ no Apps Script, e um ganha sem aviso.
     O cabeçalho é o do arquivo no ar, letra por letra: com o mesmo busca.json, o arquivo sai igual, byte a byte, ao que
     está no Apps Script (o teste confere pelo md5). Mudar o cabeçalho muda o md5: só junto com uma versão nova do
     portal, mudando também a cópia do Apps Script. */
  const servidor = `/**
 * CuidadoServidor.gs: conserto da versão 45 do portal (24/12/2026), só para o RISCO DE VIDA.
 * MONTADO pelo montar-conserto.cjs a partir do CuidadoServidor.js GERADO pelo gerador/montar-links.mjs (palavras em
 * gerador/busca.json, regra em gerador/cuidado-portal.js): cuidado_ e montarCuidado_ abaixo são os gerados, byte a byte.
 * Não mude à mão: mude o busca.json, rode o gerador e depois o montador.
 * Daqui saem só cuidado_ e montarCuidado_. Quem decide é o ehCrise_ do Assistente.gs (vida: o cartão do CVV, nada vai
 * para a IA) e o termoBuscaSeguro_ do Metricas.gs (vida, violência e apoio não são guardados).
 * O portal novo troca este arquivo pelo gerado inteiro, que traz o próprio ehCrise_: nesse dia, o ehCrise_ do
 * Assistente.gs sai (no Apps Script, duas funções com o mesmo nome não dão erro, e uma delas ganha sem aviso).
 * Tudo aqui termina em "_": o navegador não chama nada deste arquivo.
 */

let cuidadoPronto_ = null;

/** { vida, violencia, apoio, ameaca, naoRegistrar } de um texto (a conferência é montada na 1ª vez que alguém precisa dela). */
function cuidado_(texto) {
  if (!cuidadoPronto_) cuidadoPronto_ = montarCuidado_();
  return cuidadoPronto_(texto);
}

function montarCuidado_() {
  const DADOS = ${json};
${recuar(funcao)}
  return criarCuidado(DADOS);
}
`;
  return { html, servidor, frases: dados.frases.length, expressoes: dados.expressoes.length, bytes: json.length };
}

/* ---- Trava do Apps Script. Lá, todos os .js do portal dividem os mesmos nomes: duas funções com o mesmo nome não dão
   erro (uma delas ganha sem aviso), e um let ou const repetido derruba o portal inteiro. Antes de gravar QUALQUER
   arquivo, em todos os modos, o gerador confere o CuidadoServidor.js que vai ficar na pasta (o novo ou, quando ele não
   é refeito, o que já está lá):
   1. nada do que ele declara no nível de cima pode ser declarado (nem receber valor, nome = …) em outro .js do portal;
   2. o que o CuidadoServidor.js de agora declara e o novo não traz não pode estar em uso noutro .js sem ser declarado
      em algum deles (senão o portal quebraria ao chamar).
   Na dúvida (por exemplo, o nome num comentário ou num texto), ele para: a trava falha fechada. Os arquivos
   são só lidos, e a mensagem leva só os nomes e os arquivos. Se falhar, nada muda. ---- */
/** Os nomes declarados no nível de cima de um .js (a linha começa com function, let, const, var ou class). */
function declaradosNoTopo(js) {
  const nomes = new Set();
  for (const m of js.matchAll(/^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(|^(?:let|const|var|class)\s+([A-Za-z_$][\w$]*)/gm)) nomes.add(m[1] || m[2]);
  return [...nomes];
}
const nomeNaRegex = (nome) => nome.replace(/\$/g, '\\$');
/** O .js declara este nome (function, let, const, var ou class, em qualquer recuo) ou dá um valor a ele (nome = …, em
 *  qualquer ponto: no Apps Script, valor sem declarar vira nome de todos os arquivos)? */
function declara(js, nome) {
  const n = nomeNaRegex(nome);
  return new RegExp(`(?:^|[^\\w$.])function\\s*\\*?\\s*${n}\\s*\\(|(?:^|[^\\w$.])(?:let|const|var|class)\\s+${n}(?![\\w$])|(?:^|[^\\w$.])${n}\\s*=(?![=>])`, 'm').test(js);
}
/** O .js usa este nome (chama, passa adiante, typeof…)? Um comentário ou um texto com o nome também conta: na dúvida,
 *  para. */
const usa = (js, nome) => new RegExp(`(?:^|[^\\w$.])${nomeNaRegex(nome)}(?![\\w$])`).test(js);
/** Os .js do portal (com as subpastas, como o clasp envia), menos o próprio CuidadoServidor.js. */
async function outrosJsDoPortal(pasta = PORTAL, prefixo = '') {
  const lista = [];
  for (const e of await readdir(pasta, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const nome = prefixo + e.name;
    if (e.isDirectory()) lista.push(...await outrosJsDoPortal(join(pasta, e.name), nome + '/'));
    else if (/\.(js|gs)$/i.test(e.name) && nome !== 'CuidadoServidor.js') lista.push(nome);
  }
  return lista.sort();
}
/** A trava: para (e nada muda) se o CuidadoServidor.js que vai ficar na pasta repetir um nome de outro .js do portal. */
async function travaDoPortal(servidorNovo) {
  if (!existsSync(PORTAL)) return;
  const atual = existsSync(CUIDADO_SERVIDOR) ? await readFile(CUIDADO_SERVIDOR, 'utf8') : '';
  const nomes = declaradosNoTopo(servidorNovo ?? atual);
  const tirados = declaradosNoTopo(atual).filter((n) => !nomes.includes(n));
  const outros = [];
  for (const nome of await outrosJsDoPortal()) outros.push([nome, await readFile(join(PORTAL, nome), 'utf8')]);
  const onde = (lista) => lista.map(([a]) => 'apps-script/portal/' + a).join(', ');
  const erros = [];
  for (const n of nomes) {
    const repetem = outros.filter(([, js]) => declara(js, n));
    if (repetem.length) erros.push(`"${n}" do CuidadoServidor.js também está declarado em ${onde(repetem)}.`);
  }
  for (const n of tirados) {
    if (outros.some(([, js]) => declara(js, n))) continue;
    const usam = outros.filter(([, js]) => usa(js, n));
    if (usam.length) erros.push(`"${n}" sai do CuidadoServidor.js, mas aparece em ${onde(usam)}, e nenhum outro .js declara.`);
  }
  if (erros.length) throw new Error('Trava do Apps Script: lá todos os .js do portal dividem os mesmos nomes (função repetida não dá erro, e '
    + 'uma delas ganha sem aviso; let ou const repetido derruba o portal).\n- ' + erros.join('\n- ')
    + '\nDeixe a pasta apps-script/portal igual à que está no ar (ou tire o nome repetido) e rode de novo.');
}

/** O link do WhatsApp da lista é o MESMO da bio (extras/links/index.html): o gerador copia de lá, para uma troca de
 *  número mudar tudo junto. Os links de WhatsApp da bio (um por assunto, cada um com a sua mensagem pronta) precisam
 *  ter o mesmo número; o copiado é o marcado com data-whatsapp (o "Outro assunto"). */
function copiarWhatsApp(html, bio) {
  const naBio = [...bio.matchAll(/<a\b[^>]*\bhref="(https:\/\/wa\.me\/[^"]*)"[^>]*>/g)];
  if (!naBio.length) throw new Error(`A bio (${NOME_BIO}) precisa ter um link de WhatsApp (https://wa.me/...).`);
  for (const [, l] of naBio) if (!/^https:\/\/wa\.me\/\d{10,15}(\?text=[\w%.~-]*)?$/.test(l)) throw new Error(`O link de WhatsApp da bio não parece certo: ${l}`);
  const numeros = unicos(naBio.map((x) => x[1].match(/^https:\/\/wa\.me\/(\d+)/)[1]));
  if (numeros.length !== 1) throw new Error(`Os links de WhatsApp da bio precisam ter o mesmo número; achei ${numeros.length} (${numeros.join(', ')}).`);
  const marcados = naBio.filter((x) => /\sdata-whatsapp[\s>]/.test(x[0]));
  const escolhido = naBio.length === 1 ? naBio[0] : marcados.length === 1 ? marcados[0] : null;
  if (!escolhido) throw new Error(`A bio tem ${naBio.length} links de WhatsApp: marque com data-whatsapp o que a lista de materiais copia (achei ${marcados.length} marcado(s)).`);
  const link = escolhido[1];
  let n = 0;
  const novo = html.replace(/<a\b[^>]*\bdata-whatsapp\b[^>]*>/g, (tag) => {
    n++;
    return /\shref="[^"]*"/.test(tag) ? tag.replace(/\shref="[^"]*"/, ` href="${link}"`) : tag.replace(/>$/, ` href="${link}">`);
  });
  if (!n) throw new Error(`Não achei o link do WhatsApp (data-whatsapp) em ${NOME_PAGINA}.`);
  return novo;
}
/**
 * Palavras de busca que ainda esperam a revisão de conteúdo (documentacao/materiais.md). Já funcionam na busca; o
 * gerador lembra a cada vez, até a revisão confirmar (aí é só tirar daqui) ou pedir para tirar do materiais.json.
 * Vazia desde 05/12/2026: as de agressão (agressivo, bater, morder...) foram confirmadas nos dois termômetros.
 */
const PALAVRAS_A_CONFIRMAR = [];

async function conferir(dados) {
  const erros = [];
  for (const chave of Object.keys(dados)) if (chave !== 'materiais') erros.push(`A lista tem "${chave}" fora de "materiais". Ela é pública: anotações vão em documentacao/materiais.md.`);
  const itens = Array.isArray(dados.materiais) ? dados.materiais : [];
  const ids = CATEGORIAS.map((c) => c.id);
  const vistos = new Set();
  for (const [i, m] of itens.entries()) {
    const onde = `Item ${i + 1} (${m.titulo || m.arquivo || 'sem título'})`;
    for (const campo of Object.keys(m)) if (!CAMPOS_PUBLICOS.includes(campo)) erros.push(`${onde}: o campo "${campo}" não pode ir para o site (a lista é pública). Anotações vão em documentacao/materiais.md.`);
    for (const campo of ['arquivo', 'titulo', 'serve', 'para', 'categoria']) if (!String(m[campo] || '').trim()) erros.push(`${onde}: falta "${campo}".`);
    if (m.categoria && !ids.includes(m.categoria)) erros.push(`${onde}: categoria "${m.categoria}" não existe (use ${ids.join(', ')}).`);
    for (const t of m.tambem || []) if (!ids.includes(t)) erros.push(`${onde}: "tambem" tem "${t}", que não existe.`);
    if ((m.tambem || []).includes(m.categoria)) erros.push(`${onde}: "tambem" repete a própria categoria (${m.categoria}).`);
    if (m.paginas !== undefined && !(Number.isInteger(m.paginas) && m.paginas > 0)) erros.push(`${onde}: "paginas" precisa ser um número inteiro.`);
    for (const campo of ['palavras', 'adaptado']) if (m[campo] !== undefined && typeof m[campo] !== 'string') erros.push(`${onde}: "${campo}" precisa ser um texto.`);
    const a = String(m.arquivo || '');
    if (!/^\/(kids\/)?[a-z0-9-]+\.pdf$/.test(a)) { erros.push(`${onde}: endereço "${a}" inválido (use /nome-do-arquivo.pdf ou /kids/nome.pdf, minúsculas com hífen).`); continue; }
    if (vistos.has(a)) erros.push(`${onde}: o arquivo ${a} aparece duas vezes.`);
    vistos.add(a);
    try { await access(join(RAIZ, a)); } catch { erros.push(`${onde}: o PDF ${a} não está no repositório.`); }
  }
  return erros;
}

/**
 * Um cartão. O título é o único link (o ::after dele cobre o cartão inteiro: um toque em qualquer lugar baixa).
 * Para o leitor de tela, o título diz só o nome (a lista de títulos fica limpa); "PDF e páginas" vêm como descrição
 * do link (aria-describedby). O "Baixar · 3 páginas" que se vê é só desenho (aria-hidden), para não haver dois
 * links por cartão. Sem o tamanho do arquivo: "135 KB" não diz nada para a família (todos são leves).
 */
let SEQ = 0;
function cartao(m, { nivel, tambem, mais, comCapa }) {
  const id = `arq-${++SEQ}`;
  /* Só as páginas: o tipo já está no título ("Ficha de…") ou na capa ("Lista para conferir") e, no Luz Kids, no nome
     do bloco. */
  const arquivo = m.paginas ? paginas(m.paginas) : '';
  const capa = nomeCapa(m.arquivo);
  /* Pilha de folhas: atrás da capa aparecem 1 folha (PDF de 2 ou 3 páginas) ou 2 folhas (4 páginas ou mais).
     Desde 27/12, a folha fica sobre um bloco na cor do público (pessoas.css), sempre: com a capa de
     verdade quando ela pode aparecer (temCapa) e, se não, com a folha neutra (capas/_folha.svg). */
  const folhas = m.paginas >= 4 ? 3 : m.paginas >= 2 ? 2 : 1;
  const figura = `<span class="mat__bloco" aria-hidden="true"><span class="mat__folhas" data-folhas="${folhas}"><img class="mat__capa" `
    + `src="../capas/${comCapa ? esc(capa) : '_folha.svg'}" alt="" width="240" height="340" loading="lazy" decoding="async"></span></span>`;
  const classes = ['mat', tambem ? 'mat--tambem' : '', mais ? 'mat--mais' : ''].filter(Boolean).join(' ');
  /* Idade, para a busca "3 anos" achar só o que serve para 3 anos (e não o livrinho de "Jonas 1 a 3"). */
  const idade = String(m.para).match(/(\d+) a (\d+) anos/);
  /* O índice só vai no cartão principal: a busca esconde as cópias das outras abas (mat--tambem). */
  const fr = tambem ? [] : frases(m);
  const destaque = tambem ? '' : (ASSUNTOS.get(m.arquivo) || []).map((x) => `${x.id}:${x.pos}`).join(' ');
  const dados = tambem ? '' : ` data-busca="${esc(indice(m).join(' '))}" data-titulo="${esc(termos(m.titulo).join(' '))}"`
    + (fr.length ? ` data-frases="${esc(fr.join(' '))}"` : '')
    + (destaque ? ` data-destaque="${esc(destaque)}"` : '')
    + (idade ? ` data-idade="${idade[1]}-${idade[2]}"` : '');
  return `<li class="${classes}"${dados}>${figura}`
    /* a barra fica com a palavra de antes ("Quadro primeiro / depois"): a linha nunca começa com "/" */
    + `<div class="mat__tx"><h${nivel} class="mat__tit"><a class="mat__link" href="${esc(m.arquivo)}" aria-describedby="${id}">${esc(aspas(m.titulo)).replace(/ \/ /g, '&nbsp;/ ')}</a></h${nivel}>`
    + `<span class="so-leitor" id="${id}">PDF${arquivo ? `, ${esc(arquivo)}` : ''}.</span>`
    + `<p class="mat__serve">${esc(aspas(m.serve))}</p>`
    + (m.adaptado ? `<p class="mat__adapt"><b>Adaptado:</b> ${esc(aspas(m.adaptado))}</p>` : '')
    + `<p class="mat__para">Para: ${esc(m.para)}</p></div>`
    + `<p class="mat__acao" aria-hidden="true"><span class="mat__bt">${ICONE_BAIXAR}Baixar</span>`
    + `<span class="mat__arq">${esc(arquivo)}</span></p></li>`;
}

function abas() {
  return CATEGORIAS.map((c) => `      <li><a class="aba" href="#${c.id}" data-aba="${c.id}" data-tema="${c.tema}"><span>${esc(c.nome)}</span></a></li>`).join('\n');
}

/** Uma lista de cartões. Desde 27/12 cada cartão decide a sua capa: todos têm o bloco e a folha, então uma lista com
 *  capa de verdade e folha neutra não fica torta. */
function lista(itens, opcoes) {
  return `<ul class="mats">\n${itens.map((x) => `          ${cartao(x.m, { ...opcoes, ...x, comCapa: temCapa(x.m) })}`).join('\n')}\n        </ul>`;
}

/** Uma parte (aba). Luz Kids: atalhos e um bloco por tipo, com "Ver todos". As outras: uma lista só. */
function grupo(c, itens) {
  const proprios = itens.filter((m) => m.categoria === c.id);
  const deFora = itens.filter((m) => m.categoria !== c.id && (m.tambem || []).includes(c.id));
  let miolo;
  let atalhos = '';
  if (c.id === 'kids') {
    const blocos = [...TIPOS_KIDS.map((t) => ({ ...t, itens: proprios.filter((m) => simples(m.tipo) === t.tipo) })),
      { ...OUTROS_KIDS, itens: proprios.filter((m) => !TIPOS_KIDS.some((t) => t.tipo === simples(m.tipo))) },
      { id: 'tambem', nome: 'Também servem para as crianças', mais: 'Ver todos', itens: deFora, tambem: true }]
      .filter((b) => b.itens.length);
    /* Atalhos para cada tipo: quem quer "Atividades" não precisa rolar 6 telas. */
    const comAtalho = blocos.filter((b) => b.atalho);
    if (comAtalho.length > 1) {
      atalhos = `\n      <nav class="atalhos" aria-label="Ir para uma parte do ${esc(c.nome)}">`
        + comAtalho.map((b) => `<a class="atalho" href="#${c.id}-${b.id}">${esc(b.atalho)}${ICONE_DESCER}</a>`).join('')
        + '</nav>';
    }
    miolo = blocos.map((b) => {
      const marcados = b.itens.map((m, i) => ({ m, tambem: !!b.tambem, mais: i >= VISIVEIS }));
      const botao = b.itens.length > VISIVEIS
        ? `\n        <button class="botao botao--secundario vermais" type="button" hidden>${esc(b.mais)}${ICONE_ABRIR}</button>`
        : '';
      return `      <div class="sub${b.tambem ? ' sub--tambem' : ''}" id="${c.id}-${b.id}">
        <h3 class="sub__tit" tabindex="-1">${esc(b.nome)}</h3>
        ${lista(marcados, { nivel: 4 })}${botao}
      </div>`;
    }).join('\n');
  } else {
    const marcados = [...proprios.map((m) => ({ m, tambem: false })), ...deFora.map((m) => ({ m, tambem: true }))];
    miolo = `      ${lista(marcados, { nivel: 3, mais: false })}`;
  }
  /* No título da parte, o "e" vai junto com a palavra seguinte ("Professores / e voluntários"): nunca um "e" sozinho no
     fim ou no meio. Nas abas, não (lá, "e voluntários" não caberia na aba estreita). */
  return `    <section class="grupo" id="${c.id}" data-tema="${c.tema}" aria-labelledby="g-${c.id}">
      <div class="grupo__topo"><h2 class="grupo__tit" id="g-${c.id}">${esc(c.nome).replace(/ e /g, ' e&nbsp;')}</h2><p class="grupo__desc">${esc(c.desc)}</p>${atalhos}</div>
${miolo}
    </section>`;
}

/* ---- A lista "Materiais gratuitos" da bio (extras/links/index.html, entre BIO-MATERIAIS:INICIO e BIO-MATERIAIS:FIM).
   Entram os materiais do portal: os PDFs da raiz do site, na ordem da lista (os do Luz Kids e os planos de aula da
   pasta /kids/ ficam na lista completa). Cada linha é um link só: a capa sobre o bloco na cor do cartão (pessoas.css),
   o nome, a frase "serve" e "Baixar PDF". O PDF que não pode mostrar a capa (temCapa) fica com a folha neutra, como na
   página de materiais. No fim, "Ver todos os materiais" leva à página de materiais, com a busca, e mostra um leque de 3
   capas (LEQUE_BIO). Desde 27/12. ---- */
const ICONE_BAIXAR_BIO = '<svg viewBox="0 0 24 24" class="ico" aria-hidden="true" focusable="false"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg>';
const SETA_BIO = '<svg viewBox="0 0 24 24" class="ico pdf__seta" aria-hidden="true" focusable="false"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
/** As 3 capas do leque do "Ver todos" (a que falta capa dá lugar à próxima da lista que tiver). */
const LEQUE_BIO = ['/rotina-visual.pdf', '/quadro-primeiro-depois.pdf', '/cartaz-como-falar.pdf'];
/* Na bio, o espaço fixo do cola() fica só entre 2 palavras curtas: uma cadeia de 3 palavras ou mais, ou com 14 letras
   ou mais, volta ao espaço normal (com a letra 200% ela partia a palavra no meio; o text-wrap: pretty da bio já evita a
   palavra sozinha na última linha). */
const solta = (t) => t.replace(/[^\s<>\u00a0]+(?:\u00a0[^\s<>\u00a0]+)+/g, (c) => ((c.match(/\u00a0/g) || []).length >= 2 || c.length >= 14 ? c.replace(/\u00a0/g, ' ') : c));
const daBio = (itens) => itens.filter((m) => m.categoria !== 'kids' && !m.arquivo.startsWith('/kids/'));
function listaDaBio(itens) {
  const lista = daBio(itens);
  const capa = (m) => `<img class="pdf__capa" src="capas/${temCapa(m) ? esc(nomeCapa(m.arquivo)) : '_folha.svg'}" alt="" width="240" height="340" loading="lazy" decoding="async">`;
  const linhas = lista.map((m) => `          <li><a class="pdf" href="${esc(m.arquivo)}"><span class="pdf__bloco" aria-hidden="true">${capa(m)}</span>`
    + `<span class="pdf__txt"><strong>${esc(aspas(m.titulo)).replace(/ \/ /g, '&nbsp;/ ')}</strong><span>${solta(esc(cola(aspas(m.serve))))}</span>`
    + `<span class="pdf__tipo">${ICONE_BAIXAR_BIO}Baixar PDF</span></span></a></li>`);
  const comCapa = lista.filter(temCapa);
  const leque = [...LEQUE_BIO.map((a) => comCapa.find((m) => m.arquivo === a)).filter(Boolean), ...comCapa.filter((m) => !LEQUE_BIO.includes(m.arquivo))].slice(0, 3);
  if (COM_CAPAS && leque.length < 3) console.log(`Aviso: só ${leque.length} capa(s) para o leque do "Ver todos" da bio (a folha neutra completa as 3).`);
  const doLeque = [...leque.map((m) => esc(nomeCapa(m.arquivo))), '_folha.svg', '_folha.svg', '_folha.svg'].slice(0, 3);
  linhas.push(`          <li><a class="pdf pdf--todos" href="/links/materiais/"><span class="pdf__leque" aria-hidden="true">`
    + doLeque.map((capa) => `<img src="capas/${capa}" alt="" width="240" height="340" loading="lazy" decoding="async">`).join('')
    + '</span><span class="pdf__txt"><strong>Ver todos os materiais</strong><span>Com busca e os materiais do Luz Kids</span>'
    + `<span class="pdf__tipo">Abrir a lista ${SETA_BIO}</span></span></a></li>`);
  return { html: linhas.join('\n'), total: lista.length, comCapa: comCapa.length };
}

/**
 * O símbolo vem de um desenho só (extras/estilo/simbolo.svg) e entra no próprio HTML (a CSP do site não deixa
 * carregar SVG de fora para pintar com CSS). "luz" é o cartão da noite das páginas da bio e das imagens de
 * compartilhamento: as ondas, o brilho e a lâmpada com os raios (o desenho do simbolo.svg, sem mudar nada); "completo"
 * é a lâmpada com os raios sozinha; "pequeno" é a lâmpada sem os raios, recortada (selo da barra e do rodapé). As cores
 * e os traços vêm do bio.css (classes lamp-* e luz__*).
 */
const LUZ_ONDAS = '<svg viewBox="0 0 240 270" class="luz__ondas" aria-hidden="true" focusable="false"><circle class="onda-3" cx="120" cy="118" r="262"></circle>'
  + '<circle class="onda-2" cx="120" cy="118" r="200"></circle><circle class="onda-1" cx="120" cy="118" r="146"></circle></svg>';
const LUZ_BRILHO = '<defs><radialGradient id="brilho" cx="50%" cy="50%" r="50%"><stop offset="0%" class="lamp-stop1"></stop>'
  + '<stop offset="100%" class="lamp-stop2"></stop></radialGradient></defs><circle class="lamp-brilho" cx="120" cy="118" r="118" fill="url(#brilho)"></circle>';
async function lerSimbolo() {
  const bruto = (await readFile(SIMBOLO, 'utf8')).replace(/<!--[\s\S]*?-->/g, '').replace(/\r/g, '');
  const svgTag = bruto.match(/<svg\b([^>]*)>([\s\S]*)<\/svg>/);
  if (!svgTag) throw new Error('O símbolo (extras/estilo/simbolo.svg) não tem <svg>.');
  const caixa = (svgTag[1].match(/viewBox="([^"]+)"/) || [])[1];
  if (!caixa) throw new Error('O símbolo (extras/estilo/simbolo.svg) precisa de viewBox.');
  const miolo = svgTag[2].split('\n').map((l) => l.trim()).filter(Boolean).join('');
  if (/<script|<foreignObject|\son\w+\s*=|href\s*=|url\(/i.test(miolo)) throw new Error('O símbolo só pode ter desenho (sem script, link ou imagem de fora).');
  if (!/class="lamp-raios"/.test(miolo)) throw new Error('O símbolo precisa do grupo <g class="lamp-raios"> (os raios da lâmpada).');
  const medida = (vb, alt) => { const [, , w, h] = vb.split(/[\s,]+/).map(Number); return `width="${Math.round(alt * w / h)}" height="${alt}"`; };
  const luz = `${LUZ_ONDAS}<svg viewBox="0 0 240 270" class="luz__lamp" aria-hidden="true" focusable="false">${LUZ_BRILHO}${miolo}</svg>`;
  return {
    luz,
    /* a miniatura da cena (celular, página de materiais): a mesma lâmpada, com outro id no degradê do brilho (o mesmo id
       nas duas faria a lâmpada do computador buscar o da miniatura, que fica escondida) */
    'luz-m': luz.replaceAll('id="brilho"', 'id="brilho-m"').replaceAll('url(#brilho)', 'url(#brilho-m)'),
    completo: `<svg viewBox="${caixa}" ${medida(caixa, 100)} aria-hidden="true" focusable="false">${miolo}</svg>`,
    pequeno: `<svg viewBox="${CAIXA_PEQUENA}" ${medida(CAIXA_PEQUENA, 24)} overflow="visible" aria-hidden="true" focusable="false">${simboloPequeno(bruto)}</svg>`,
  };
}

/**
 * Versão pequena do símbolo, só para o selo de 32 px (e o de 48) e o favicon (DS §8). Sai do mesmo simbolo.svg, com o
 * acabamento para tamanho pequeno: sem os raios; vidro com traço 12 (no desenho principal, 4); a mesma peça do
 * principal, inteira (2 encaixes e 2 furos), na escala 1,3 (no principal, 1,1); e as 3 barras da base, sem se apagar.
 * A caixa é 3:4 ('38.25 41 163.5 218'), centrada na lâmpada, e o SVG sai com overflow="visible" para o vidro nunca
 * ser cortado em 32 px. Com 1,35, o encaixe da direita encostaria no vidro; com 1,3, sobra folga.
 * Nunca fechar os furos nem engordar os encaixes: a peça é a do portal no ar (definitiva). O desenho principal não muda.
 */
const CAIXA_PEQUENA = '38.25 41 163.5 218';
function simboloPequeno(bruto) {
  const vidro = (bruto.match(/<path class="lamp-vidro" d="([^"]+)"/) || [])[1];
  const peca = (bruto.match(/<g class="lamp-miolo"[^>]*>\s*<path transform="[^"]*" d="([^"]+)"/) || [])[1];
  const base = (bruto.match(/<g class="lamp-base"[^>]*>([\s\S]*?)<\/g>/) || [])[1];
  if (!vidro || !peca || !base) throw new Error('O símbolo (extras/estilo/simbolo.svg) precisa do lamp-vidro, da peça no lamp-miolo e da lamp-base.');
  // a mesma peça do desenho principal (com os 2 furos), maior; a base do desenho principal, sem se apagar
  const barras = base.replace(/\s*opacity="[^"]*"/g, '').replace(/\s*\n\s*/g, '');
  return `<path class="lamp-vidro" d="${vidro}" fill="none" stroke="#FFC83D" stroke-width="12" stroke-linejoin="round"/>`
    + `<g class="lamp-miolo" fill="#FFC83D"><path transform="translate(77.85 95.75) scale(1.3)" d="${peca}"/></g>`
    + `<g class="lamp-base" fill="#FFC83D">${barras}</g>`;
}
function porSimbolo(html, simbolo, nome) {
  let n = 0;
  const novo = html.replace(/<!-- SIMBOLO:(luz-m|luz|completo|pequeno) -->[\s\S]*?<!-- \/SIMBOLO -->/g, (_, tipo) => {
    n++;
    return `<!-- SIMBOLO:${tipo} -->${simbolo[tipo]}<!-- /SIMBOLO -->`;
  });
  if (!n) throw new Error(`Não achei a marca <!-- SIMBOLO:luz -->, <!-- SIMBOLO:completo --> ou <!-- SIMBOLO:pequeno --> em ${nome}.`);
  return novo;
}

/** Roda o gerador/capas-pdf.py (Python + PyMuPDF + Pillow). Se não der, avisa e segue: o cartão sem capa fica com a
    folha neutra. Conta as miniaturas que ele mudou, refeitas ou apagadas (a mensagem de erro do fim diz quantas, se o
    gerador parar depois). */
let capasRefeitas = 0;
const retratoDasCapas = () => new Map(!existsSync(CAPAS) ? [] : readdirSync(CAPAS).filter((n) => n.endsWith('.webp')).map((n) => [n, md5Curto(join(CAPAS, n))]));
function gerarCapas(itens) {
  const antes = retratoDasCapas();
  try {
    rodarCapasPdf(itens);
  } finally {
    const depois = retratoDasCapas();
    capasRefeitas = [...new Set([...antes.keys(), ...depois.keys()])].filter((n) => antes.get(n) !== depois.get(n)).length;
    SITUACAO_CAPA.clear();
  }
}
function rodarCapasPdf(itens) {
  const script = join(RAIZ, 'gerador', 'capas-pdf.py');
  /* os PDFs que nunca têm capa vão pela entrada do Python: ele nem abre esses PDFs e apaga, sem abrir, a miniatura que
     tiver sobrado de antes. Sem esta lista, o capas-pdf.py não roda */
  const pedido = JSON.stringify({ sem_capa: itens.filter((m) => semCapaNunca(m.arquivo)).map((m) => m.arquivo) });
  for (const py of ['python', 'py', 'python3']) {
    const r = spawnSync(py, [script], { cwd: RAIZ, encoding: 'utf8', input: pedido, env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    if (r.error) continue;
    if (r.status === 0) { console.log((r.stdout || '').trim()); return; }
    const motivo = (r.stderr || '').trim().split('\n').pop() || 'erro no Python';
    console.log(`Aviso: as capas não foram geradas (${motivo}). Os cartões sem capa ficam com a folha neutra. Para ter as capas: pip install pymupdf pillow`);
    return;
  }
  console.log('Aviso: não achei o Python, então as capas novas não foram geradas. Os cartões sem capa ficam com a folha neutra.');
}

/* ---- Imagens de compartilhamento (WhatsApp, Instagram, Facebook): 1200 x 630, no visual das páginas da bio: papel
   creme com o título à esquerda e, à direita, o mesmo cartão da noite (ondas, brilho e lâmpada) com a faixa de 5 cores.
   Feitas com o Chrome sem janela, com o bio.css e o símbolo de verdade (as fontes vão dentro do arquivo). Mudou o
   símbolo, o bio.css ou um texto daqui? Rode de novo e as imagens acompanham. Sem o Chrome (ou o Edge), avisa e mantém
   as antigas. Só grava quando a imagem muda. Os textos são os das páginas (o og:image:alt de cada uma diz o mesmo). */
const COMPARTILHAR = [
  {
    nome: 'extras/links/imagem-compartilhamento.png', arquivo: join(RAIZ, 'extras', 'links', 'imagem-compartilhamento.png'),
    pre: 'Projeto', titulo: 'Luz da <em>Inclusão</em>',
    linha: 'Para famílias de crianças com deficiência ou autismo, e para igrejas e escolas.',
    selo: 'Fé cristã como base', pe: 'projetoluzdainclusao.com.br/links',
  },
  {
    nome: 'extras/links/materiais/imagem-compartilhamento.png', arquivo: join(RAIZ, 'extras', 'links', 'materiais', 'imagem-compartilhamento.png'),
    pre: 'Projeto Luz da Inclusão', titulo: 'Materiais para <em>imprimir</em>',
    linha: '<strong>Grátis.</strong> Para casa, igreja e escola.',
    apoio: 'Rotinas, pranchas de comunicação, livrinhos da Bíblia e atividades.',
    pe: 'projetoluzdainclusao.com.br/links/materiais',
  },
];
/* Na janela de 1200 px valem as regras de computador do bio.css (o cartão da lâmpada, os traços e o selo da fé). */
const CSS_CARTAO = `html, body { margin: 0; }
body.og { width: 1200px; height: 630px; overflow: hidden; position: relative; background: var(--creme); }
.og__tx { position: absolute; left: 88px; top: 0; bottom: 96px; width: 576px; display: flex; flex-direction: column; justify-content: center; }
.og__pre { font-size: 28px; font-weight: 700; line-height: 1.3; color: var(--suave); }
.og__tit { margin-top: 8px; font-family: var(--fonte-titulo); font-weight: 600; letter-spacing: -0.01em; font-size: 88px; line-height: 1.04;
  color: var(--noite); text-wrap: balance; }
.og__tit em { font-style: normal; color: var(--azul); }
.og__linha { margin-top: 24px; max-width: 17em; font-size: 32px; line-height: 1.42; color: var(--suave); text-wrap: balance; }
.og__linha strong { color: var(--noite); }
.og__apoio { margin-top: 14px; max-width: 21em; font-size: 26px; line-height: 1.42; color: var(--suave); text-wrap: balance; }
.og__pe { position: absolute; left: 88px; bottom: 56px; font-size: 24px; font-weight: 700; color: var(--noite); }
.og .luz { position: absolute; top: 72px; right: 80px; width: 408px; }
.og .luz__cartao { height: 466px; }`;
const SELO_FE = '<span class="luzinha luzinha--p"><svg viewBox="0 0 24 24" class="ico"><path d="M12 3v18M6.5 8.5h11"></path></svg></span>';

function acharChrome() {
  const lista = [process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    join(process.env.LOCALAPPDATA || 'sem-pasta', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'];
  return lista.find((c) => c && existsSync(c)) || '';
}

async function gerarCompartilhamento(simbolo) {
  const chrome = acharChrome();
  if (!chrome) { console.log('Aviso: não achei o Chrome (nem o Edge), então as imagens de compartilhamento não foram refeitas.'); return; }
  let css = await readFile(join(RAIZ, 'extras', 'links', 'bio.css'), 'utf8');
  const fontes = join(RAIZ, 'extras', 'estilo', 'fontes');
  for (const n of await readdir(fontes)) {
    if (!n.endsWith('.woff2')) continue;
    const b64 = (await readFile(join(fontes, n))).toString('base64');
    css = css.split(`url(../estilo/fontes/${n})`).join(`url(data:font/woff2;base64,${b64})`);
  }
  const semFonte = css.match(/url\((?!data:)[^)]*\)/);
  if (semFonte) { console.log(`Aviso: o bio.css pede um arquivo que não está em extras/estilo/fontes (${semFonte[0]}); as imagens de compartilhamento não foram refeitas.`); return; }
  const pasta = await mkdtemp(join(tmpdir(), 'luz-og-'));
  let refeitas = 0;
  try {
    for (const c of COMPARTILHAR) {
      const selo = c.selo ? `<p class="selo-f">${SELO_FE}${c.selo}</p>` : '';
      const html = `<!DOCTYPE html><html lang="pt-BR" class="a11y-sem-animacao"><head><meta charset="utf-8"><style>${css}
${CSS_CARTAO}</style></head><body class="og">
<div class="og__tx"><p class="og__pre">${c.pre}</p><h1 class="og__tit">${c.titulo}</h1><p class="og__linha">${cola(c.linha)}</p>${c.apoio ? `<p class="og__apoio">${cola(c.apoio)}</p>` : ''}</div>
<div class="luz"><div class="luz__cartao">${simbolo.luz}</div><div class="faixa luz__faixa"><i></i><i></i><i></i><i></i><i></i></div>${selo}</div>
<p class="og__pe">${c.pe}</p></body></html>`;
      const pagina = join(pasta, 'cartao.html'), saida = join(pasta, 'cartao.png');
      await writeFile(pagina, html);
      spawnSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
        '--window-size=1200,630', '--virtual-time-budget=5000', `--user-data-dir=${join(pasta, 'perfil')}`,
        `--screenshot=${saida}`, pathToFileURL(pagina).href], { timeout: 60000 });
      if (!existsSync(saida)) { console.log(`Aviso: o Chrome não fez a imagem ${c.nome} (a antiga continua).`); continue; }
      const nova = await readFile(saida);
      const antiga = existsSync(c.arquivo) ? await readFile(c.arquivo) : null;
      if (!antiga || !antiga.equals(nova)) { await writeFile(c.arquivo, nova); refeitas++; }
      await rm(saida, { force: true });
    }
  } finally {
    await rm(pasta, { recursive: true, force: true, maxRetries: 3, retryDelay: 300 });
  }
  console.log(`Imagens de compartilhamento: ${refeitas} refeita(s), ${COMPARTILHAR.length - refeitas} sem mudança.`);
}

/* ---- Arte do site, feita do mesmo desenho (passo 6). Só grava o arquivo que mudou.
   - favicon.png (512 x 512): o selo redondo, disco marinho com os cantos transparentes e a versão pequena do símbolo
     com 75% da altura do disco (a mesma proporção do selo de 32 px, com 4 px de espaço interno);
   - favicon.ico (16, 32 e 48 px): o mesmo selo redondo, para quem pede o /favicon.ico direto (o leitor de PDF);
   - icone-180.png (180 x 180): o mesmo desenho num quadrado marinho, para a tela de início do iPhone (o iPhone pinta
     de preto o que é transparente e arredonda os cantos sozinho);
   - extras/estilo/cena-kids.svg: a cena "Jesus recebe as crianças" (Marcos 10:13-16) do Luz Kids, enquadrada para a
     janela redonda do bloco Luz Kids da home do portal. Sai do desenho de verdade do Kids (apps-script/kids/Cenas.html,
     que só existe neste computador); sem ele, a cena que já está no repositório continua.
     Enquadramento: os três personagens juntos (a criança de cadeira de rodas ao lado de Jesus) num recorte quadrado um
     pouco abaixo do meio da cena. Todos ficam inteiros, a pelo menos 24 px da borda na janela de 300 px (o ponto mais
     perto é o alto da cabeça de Jesus, a 28 px), e o sol e as nuvens ficam fora do círculo, sem nada cortado. O chão
     continua até o pé do recorte. Se mudar a cena ou o recorte, meça de novo nas janelas de 300 e 400 px. */
const CENA_KIDS = 'ceu; p:menino 140 1.0; p:jesus 200 sentado 1.1; cadeira 263 .9';
async function gravarSeMudou(arquivo, conteudo) {
  const antigo = existsSync(arquivo) ? await readFile(arquivo) : null;
  const novo = Buffer.isBuffer(conteudo) ? conteudo : Buffer.from(conteudo, 'utf8');
  if (antigo && antigo.equals(novo)) return false;
  await writeFile(arquivo, novo);
  return true;
}
/** favicon.ico com as imagens em PNG dentro (16, 32 e 48 px), o formato que todos os navegadores atuais leem. */
function montarIco(imagens) {
  const cab = Buffer.alloc(6 + 16 * imagens.length);
  cab.writeUInt16LE(0, 0); cab.writeUInt16LE(1, 2); cab.writeUInt16LE(imagens.length, 4);
  let pos = cab.length;
  imagens.forEach(({ tam, png }, i) => {
    const o = 6 + 16 * i;
    cab.writeUInt8(tam % 256, o); cab.writeUInt8(tam % 256, o + 1);
    cab.writeUInt16LE(1, o + 4); cab.writeUInt16LE(32, o + 6);
    cab.writeUInt32LE(png.length, o + 8); cab.writeUInt32LE(pos, o + 12);
    pos += png.length;
  });
  return Buffer.concat([cab, ...imagens.map((x) => x.png)]);
}
/** O PNG que o Chrome fez, regravado sem perda: os mesmos pixels, as linhas sem filtro e o zlib no nível máximo. No
 *  selo, de cores chapadas, é o que dá menos bytes (favicon.png: de 24 KB para 18 KB; pixels conferidos um a um em
 *  05/12/2026). Só PNG de 8 bits, RGB ou RGBA, sem entrelaçar (é o que o Chrome faz); com outro formato, com erro ou
 *  se não ficar menor, volta o PNG do Chrome. */
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function blocoPng(tipo, dados) {
  const corpo = Buffer.concat([Buffer.from(tipo, 'latin1'), dados]), tam = Buffer.alloc(4), crc = Buffer.alloc(4);
  let c = 0xffffffff;
  for (const b of corpo) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
  tam.writeUInt32BE(dados.length);
  crc.writeUInt32BE((c ^ 0xffffffff) >>> 0);
  return Buffer.concat([tam, corpo, crc]);
}
function paeth(a, b, c) {
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}
function encolherPng(png) {
  try {
    const w = png.readUInt32BE(16), h = png.readUInt32BE(20), bpp = { 2: 3, 6: 4 }[png[25]];
    if (png.toString('latin1', 12, 16) !== 'IHDR' || png[24] !== 8 || png[28] !== 0 || !bpp) return png;
    const outros = [], idat = [];
    for (let p = 8; p + 12 <= png.length;) {
      const n = png.readUInt32BE(p), tipo = png.toString('latin1', p + 4, p + 8);
      if (tipo === 'IDAT') idat.push(png.subarray(p + 8, p + 8 + n));
      else if (tipo !== 'IEND') outros.push(png.subarray(p, p + 12 + n));
      p += 12 + n;
    }
    const lin = w * bpp, f = inflateSync(Buffer.concat(idat));
    if (f.length !== (lin + 1) * h) return png;
    /* Desfaz o filtro de cada linha; o byte do tipo de filtro, na frente da linha, fica 0 ("sem filtro"). */
    const sem = Buffer.alloc(f.length);
    for (let y = 0; y < h; y++) {
      const t = f[y * (lin + 1)], o = y * (lin + 1) + 1, cima = o - (lin + 1);
      if (t > 4) return png;
      for (let x = 0; x < lin; x++) {
        const a = x >= bpp ? sem[o + x - bpp] : 0, b = y ? sem[cima + x] : 0, c = x >= bpp && y ? sem[cima + x - bpp] : 0;
        sem[o + x] = f[o + x] + (t === 0 ? 0 : t === 1 ? a : t === 2 ? b : t === 3 ? (a + b) >> 1 : paeth(a, b, c));
      }
    }
    const novo = Buffer.concat([png.subarray(0, 8), ...outros, blocoPng('IDAT', deflateSync(sem, { level: 9, memLevel: 9 })),
      blocoPng('IEND', Buffer.alloc(0))]);
    return novo.length < png.length ? novo : png;
  } catch {
    return png;
  }
}
async function gerarIcones(simbolo) {
  const chrome = acharChrome();
  if (!chrome) { console.log('Aviso: não achei o Chrome (nem o Edge), então o favicon e o ícone do iPhone não foram refeitos.'); return; }
  const ICONES = [
    { nome: 'favicon.png', tam: 512, redondo: true },
    { nome: 'icone-180.png', tam: 180, redondo: false },
  ];
  /* favicon.ico, redondo como o favicon.png: o leitor de PDF do navegador (e quem não lê o <link rel="icon">) pede o
     /favicon.ico direto. Ele vai ao ar sozinho: o robô copia para o site os arquivos .ico da raiz. */
  const TAMANHOS_ICO = [16, 32, 48];
  const pasta = await mkdtemp(join(tmpdir(), 'luz-icone-'));
  const fotografar = async (tam, redondo) => {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html, body { margin: 0; background: transparent; }
.d { display: grid; place-items: center; width: ${tam}px; height: ${tam}px; background: #0F1B4C; border-radius: ${redondo ? '50%' : '0'}; }
.d svg { width: auto; height: ${Math.round(tam * 0.75)}px; }</style></head><body><div class="d">${simbolo.pequeno}</div></body></html>`;
    const pagina = join(pasta, 'icone.html'), saida = join(pasta, 'icone.png');
    await writeFile(pagina, html);
    spawnSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      '--default-background-color=00000000', `--window-size=${tam},${tam}`, '--virtual-time-budget=3000',
      `--user-data-dir=${join(pasta, 'perfil')}`, `--screenshot=${saida}`, pathToFileURL(pagina).href], { timeout: 60000 });
    if (!existsSync(saida)) return null;
    const png = await readFile(saida);
    await rm(saida, { force: true });
    return encolherPng(png);
  };
  let refeitos = 0;
  try {
    for (const ic of ICONES) {
      const png = await fotografar(ic.tam, ic.redondo);
      if (!png) { console.log(`Aviso: o Chrome não fez o ${ic.nome} (o antigo continua).`); continue; }
      if (await gravarSeMudou(join(RAIZ, ic.nome), png)) refeitos++;
    }
    const imagens = [];
    for (const tam of TAMANHOS_ICO) {
      const png = await fotografar(tam, true);
      if (png) imagens.push({ tam, png });
    }
    if (imagens.length === TAMANHOS_ICO.length) {
      if (await gravarSeMudou(join(RAIZ, 'favicon.ico'), montarIco(imagens))) refeitos++;
    } else console.log('Aviso: o Chrome não fez o favicon.ico (o antigo continua).');
  } finally {
    await rm(pasta, { recursive: true, force: true, maxRetries: 3, retryDelay: 300 });
  }
  console.log(`Favicon, favicon.ico e ícone do iPhone: ${refeitos} refeito(s), ${ICONES.length + 1 - refeitos} sem mudança.`);
}
async function gerarCenaKids() {
  const fonte = join(RAIZ, 'apps-script', 'kids', 'Cenas.html');
  if (!existsSync(fonte)) { console.log('Cena do Luz Kids: o desenho do Kids não está neste computador; a cena que já está no repositório continua.'); return; }
  const html = await readFile(fonte, 'utf8');
  const codigo = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
  const ctx = { window: {} };
  runInNewContext(codigo, ctx, { timeout: 5000 });
  let svg = ctx.window.CENAS && ctx.window.CENAS.desenhar(CENA_KIDS);
  if (typeof svg !== 'string' || !/^<svg\b[^>]*viewBox="0 0 400 240"/.test(svg)) throw new Error('A cena do Kids não saiu como esperado (Cenas.html mudou?).');
  if (/<script|<foreignObject|<image|<use|\son\w+\s*=|href\s*=/i.test(svg)) throw new Error('A cena do Kids só pode ter desenho (sem script, link ou imagem).');
  // o recorte desce além da altura da cena (240): o chão continua num retângulo da cor do último morro, por cima do
  // fundo e por baixo dos personagens (assim não aparece emenda)
  const soFundo = ctx.window.CENAS.desenhar(CENA_KIDS.split(';')[0]);
  const fimFundo = soFundo.lastIndexOf('</svg>');
  const corChao = (soFundo.match(/V240H0z" fill="(#[0-9A-Fa-f]{6})"\/>(?![\s\S]*V240H0z)/) || [])[1];
  if (!corChao || !svg.startsWith(soFundo.slice(0, fimFundo))) {
    console.log('Aviso: o fundo da cena do Kids mudou (Cenas.html); a cena que já está no repositório continua. Confira o enquadramento da janela redonda.');
    return;
  }
  svg = soFundo.slice(0, fimFundo) + '<rect y="236" width="400" height="60" fill="' + corChao + '"/>' + svg.slice(fimFundo);
  // quadrada, com Jesus no centro, para a janela redonda; arquivo SVG sozinho precisa do xmlns
  svg = svg.replace('viewBox="0 0 400 240"', 'xmlns="http://www.w3.org/2000/svg" viewBox="80 46 240 240" preserveAspectRatio="xMidYMid slice"')
    .replace(/\s(role|aria-hidden|class)="[^"]*"/g, '');
  const mudou = await gravarSeMudou(join(RAIZ, 'extras', 'estilo', 'cena-kids.svg'), svg + '\n');
  console.log(`Cena do Luz Kids da home (extras/estilo/cena-kids.svg): ${mudou ? 'refeita' : 'sem mudança'}.`);
}

function trocar(html, inicio, fim, novo, recuo = '    ', nome = NOME_PAGINA) {
  const a = html.indexOf(inicio), b = html.indexOf(fim);
  if (a < 0 || b < 0 || b < a) throw new Error(`Não achei as marcas ${inicio} … ${fim} em ${nome}.`);
  return html.slice(0, a + inicio.length) + '\n' + novo + '\n' + recuo + html.slice(b);
}

async function principal() {
  const dados = JSON.parse(await readFile(LISTA, 'utf8'));
  const itens = dados.materiais;
  if (!Array.isArray(itens) || !itens.length) throw new Error('A lista "materiais" está vazia.');
  const erros = await conferir(dados);
  if (erros.length) throw new Error('Corrija a lista antes:\n- ' + erros.join('\n- '));
  const simbolo = await lerSimbolo();
  if (SO_ARTE) {
    await travaDoPortal(null);   // antes de gravar qualquer arquivo (o CuidadoServidor.js que fica é o de agora)
    const paginaArte = porSimbolo(await readFile(PAGINA, 'utf8'), simbolo, NOME_PAGINA);
    const bioArte = porSimbolo(await readFile(BIO, 'utf8'), simbolo, NOME_BIO);
    conferirCapasDasPaginas([[NOME_PAGINA, paginaArte], [NOME_BIO, bioArte]], itens);   // a trava das capas vale aqui também
    await writeFile(PAGINA, paginaArte);
    await writeFile(BIO, bioArte);
    console.log('Símbolo atualizado nas duas páginas da bio (só ele).');
    await gerarIcones(simbolo);
    await gerarCenaKids();
    return;
  }
  await lerBusca();
  const errosBusca = conferirBusca(itens);
  if (errosBusca.length) throw new Error(`Corrija o ${NOME_BUSCA} antes:\n- ` + errosBusca.join('\n- '));
  ASSUNTOS = assuntosPorMaterial(itens);
  /* A régua (gerador/regua-cuidado.mjs) na busca da bio: o que as listas antigas do portal pegavam continua dando o
     mesmo aviso. Roda mesmo sem a pasta do portal. */
  const ctxRegua = { itens: [], vocab: vocabulario(itens), vocabLista: [], alvos: [] };
  const errosRegua = conferirRegua({ bio: (t) => { const b = MOTOR.buscar(t, ctxRegua); return b.buscando ? b.q.avisos : []; } });
  if (errosRegua.length) throw new Error('A régua de cuidado (gerador/regua-cuidado.mjs) falhou na busca da bio:\n- ' + errosRegua.join('\n- '));
  const cuidado = await montarCuidado(itens);   // confere já: se não bater com a bio, nada muda
  await travaDoPortal(cuidado ? cuidado.servidor : null);   // antes de gravar qualquer arquivo (as capas também)
  if (!SO_CONFERIR && !SO_LISTA) gerarCapas(itens);

  let html = await readFile(PAGINA, 'utf8');
  html = trocar(html, '<!-- ABAS:INICIO -->', '<!-- ABAS:FIM -->', abas());
  html = trocar(html, '<!-- MATERIAIS:INICIO -->', '<!-- MATERIAIS:FIM -->', CATEGORIAS.map((c) => grupo(c, itens)).join('\n'));
  const PAINEIS = /<div class="paineis"(?: data-corrige="[^"]*")?>/;
  if (!PAINEIS.test(html)) throw new Error(`Não achei o <div class="paineis"> em ${NOME_PAGINA}.`);
  const alvos = alvosDaCorrecao(itens);
  html = html.replace(PAINEIS, `<div class="paineis" data-corrige="${esc(alvos.join(' '))}">`);
  html = trocar(html, '<!-- BUSCA:INICIO -->', '<!-- BUSCA:FIM -->', blocoDaBusca(itens, alvos), '');
  html = porSimbolo(html, simbolo, NOME_PAGINA);
  const naBio = listaDaBio(itens);
  const bio = porSimbolo(trocar(await readFile(BIO, 'utf8'), '<!-- BIO-MATERIAIS:INICIO -->', '<!-- BIO-MATERIAIS:FIM -->', naBio.html,
    '          ', NOME_BIO), simbolo, NOME_BIO);
  html = copiarWhatsApp(html, bio);
  conferirCapasDasPaginas([[NOME_PAGINA, html], [NOME_BIO, bio]], itens);   // a trava das capas, antes de gravar

  const porCategoria = CATEGORIAS.map((c) => `${c.nome}: ${itens.filter((m) => m.categoria === c.id).length}`).join(' · ');
  console.log(`Lista conferida: ${itens.length} PDFs (${porCategoria}).`);
  const capasNaPagina = (html.match(/class="mat__capa" src="\.\.\/capas\/(?!_folha\.svg)/g) || []).length;   // capas de verdade (o resto é a folha neutra)
  const cartoesNaPagina = (html.match(/<li class="mat[ "]/g) || []).length;
  console.log(`Capas: ${COM_CAPAS ? `ligadas (${capasNaPagina} de ${cartoesNaPagina} cartões na página de materiais; ${naBio.comCapa} de ${naBio.total} na bio)` : 'desligadas (a folha neutra em todos os cartões das duas páginas; a cena da página de materiais fica com as capas dela)'}.`
    + ` Na bio: ${naBio.total} materiais e o "Ver todos".`);
  const vazias = CATEGORIAS.filter((c) => !itens.some((m) => m.categoria === c.id || (m.tambem || []).includes(c.id)));
  if (vazias.length) console.log(`Aviso: a aba ${vazias.map((c) => c.nome).join(', ')} ficou sem nenhum material.`);
  const semPalavras = itens.filter((m) => !String(m.palavras || '').trim()).length;
  if (semPalavras) console.log(`Aviso: ${semPalavras} materiais estão sem "palavras" (a busca acha menos).`);
  /* A frase "serve" é lida no celular, às vezes com a letra grande: no máximo 15 palavras (regra de texto do projeto). */
  const longas = itens.filter((m) => contarPalavras(m.serve) > MAX_PALAVRAS_SERVE);
  if (longas.length) {
    console.log(`Aviso: ${longas.length} frase(s) "serve" passam de ${MAX_PALAVRAS_SERVE} palavras. Encurte sem mudar o sentido`
      + ' (e, se o sentido mudar, anote em documentacao/materiais.md para a revisão):');
    for (const m of longas) console.log(`  - ${m.titulo} (${contarPalavras(m.serve)} palavras): ${m.serve}`);
  }
  const aConfirmar = itens.map((m) => {
    const tem = new Set(termos(m.palavras));
    return { titulo: m.titulo, palavras: PALAVRAS_A_CONFIRMAR.filter((p) => termos(p).some((t) => tem.has(t))) };
  }).filter((x) => x.palavras.length);
  if (aConfirmar.length) {
    console.log('Aviso: palavras de busca que ainda esperam a revisão de conteúdo (documentacao/materiais.md):');
    for (const x of aConfirmar) console.log(`  - ${x.titulo}: ${x.palavras.join(', ')}`);
  }
  if (cuidado) console.log(`Portal: a conferência de cuidado bate com a busca da bio (${cuidado.frases} frases, ${cuidado.expressoes} expressões, ${Math.round(cuidado.bytes / 1024)} KB de palavras).`);
  else console.log('Portal: a pasta apps-script/portal não está neste computador; a conferência de cuidado do portal ficou como estava.');
  const regua = tamanhoDaRegua();
  console.log(`Régua de cuidado: os ${regua.termos} termos das listas antigas (${regua.frases} frases, ${regua.formas} formas de ${regua.verbos} verbos, ${regua.decididas} decididas e ${regua.falsas} falsas) dão o mesmo aviso na bio${cuidado ? ' e no portal' : ''}.`);
  if (SO_CONFERIR) return;
  await writeFile(PAGINA, html);
  await writeFile(BIO, bio);
  console.log(`Pronto: a lista foi montada em ${NOME_PAGINA} e em ${NOME_BIO}, e o símbolo foi atualizado nas duas páginas da bio.`);
  if (cuidado) {
    const h = await gravarSeMudou(CUIDADO_HTML, cuidado.html), s = await gravarSeMudou(CUIDADO_SERVIDOR, cuidado.servidor);
    console.log(`Portal: Cuidado.html ${h ? 'refeito' : 'sem mudança'}, CuidadoServidor.js ${s ? 'refeito' : 'sem mudança'}`
      + (h || s ? ' (vão ao ar só quando o portal for enviado ao Apps Script).' : '.'));
  }
  if (SO_LISTA) { console.log('Só a lista: as capas, as imagens de compartilhamento e a arte do site ficaram como estavam.'); return; }
  await gerarCompartilhamento(simbolo);
  await gerarIcones(simbolo);
  await gerarCenaKids();
}

principal().catch((erro) => {
  /* o capas-pdf.py grava antes das páginas: se ele mudou alguma miniatura nesta rodada, "nada foi mudado" seria mentira */
  console.error((capasRefeitas ? `Parou. Antes do erro, o capas-pdf.py tinha mudado ${capasRefeitas} miniatura(s) em extras/links/capas (refeitas ou apagadas). ` : 'Nada foi mudado. ') + erro.message);
  process.exit(1);
});
