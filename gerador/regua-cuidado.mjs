/**
 * Régua da conferência de cuidado: o que as listas antigas do portal pegavam continua sendo pego.
 *
 * Até a rodada 9 da busca, o portal (lupa, Pergunte à Luz e métricas) usava duas listas feitas à mão, comparadas como
 * pedaço do texto (sem acento e em minúsculas): 55 termos de crise (o cartão do CVV, e nada ia para a IA) e 31 de
 * violência (a busca não era registrada). Desde a rodada 10, o portal usa as palavras do gerador/busca.json, as mesmas
 * da busca de materiais da bio. Esta régua garante que a troca não perde proteção:
 *  - REGUA.crise: para cada termo de crise, frases reais que precisam dar o aviso de vida (o cartão do CVV);
 *  - REGUA.violencia: para cada termo de violência, frases reais que precisam dar o aviso de violência;
 *  - DECIDIDAS: as frases que a revisão de conteúdo decidiu tratar de outro jeito, com o motivo. Exemplos: quem pergunta
 *    se pode bater no filho recebe o aviso de apoio; "meu filho está violento" fala do comportamento da criança e só
 *    não é registrado (lista "naoRegistrar");
 *  - NOVAS: frases que as listas antigas não pegavam e que a revisão de conteúdo decidiu proteger, com o motivo
 *    ("me enforquei" dá o cartão; "enforquei a sexta-feira", nenhum aviso). Dão só o que foi decidido;
 *  - FALSAS: palavras que só tinham o pedaço ("sussurrar" tem "surra") ou que ficam a 1 letra de uma forma de verbo
 *    da régua ("surtasse" e "surrasse"): não podem dar aviso de ajuda;
 *  - VERBOS: a lista antiga pegava todas as formas do verbo que têm o termo ("suicidava", "me mataria"); a régua monta
 *    essas formas e confere cada uma (FORMAS_DECIDIDAS são as que dão outra coisa, por decisão, e dão só isso).
 * Cada frase precisa ter o termo pela regra antiga (a falsa a 1 letra, uma forma de verbo da régua): assim a régua
 * testa o que a lista antiga pegava de verdade. As novas, ao contrário, não têm termo antigo.
 *
 * Quem usa:
 *  - o gerador (montar-links.mjs, que o atualizar-materiais.bat roda) confere a régua na bio e no portal antes de gravar:
 *    se ela falhar, nada muda;
 *  - para conferir os arquivos já gerados (a bio e as 2 cópias do portal): node gerador/regua-cuidado.mjs
 * Não tire termo nem frase daqui, nem mude uma frase decidida, sem a revisão de conteúdo.
 */

import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/* As listas antigas, como estavam (o espaço em ' palmada' e em 'se corta ' fazia parte do termo). */
export const TERMOS_CRISE = Object.freeze([
  'suicid', 'me matar', 'se matar', 'quero morrer', 'queria morrer', 'vontade de morrer',
  'quer morrer', 'pensando em morrer', 'penso em morrer', 'desejo de morrer', 'prefiro morrer',
  'tirar minha vida', 'tirar a minha vida', 'tirar a propria vida', 'tirar sua vida', 'tirar a vida dele', 'tirar a vida dela',
  'acabar com a minha vida', 'acabar com minha vida', 'acabar com tudo', 'nao quero mais viver', 'nao quero viver',
  'sem vontade de viver', 'nao aguento mais viver', 'melhor sem mim', 'sumir para sempre', 'desaparecer para sempre',
  'automutil', 'auto mutil', 'autolesao', 'auto lesao', 'autoagress', 'me cortar', 'me corto', 'me cortei',
  'se cortar', 'se corta ', 'cortar os pulsos', 'cortar o pulso', 'cortar meus pulsos', 'me machucar de proposito',
  'me ferir', 'me enforcar', 'overdose', 'tomar todos os remedios', 'pular da ponte', 'pular do predio',
  'me jogar da', 'me jogar de', 'me jogar na frente',
  'quero me machucar', 'vontade de me machucar', 'penso em me machucar', 'pensando em me machucar', 'vou me machucar'
]);
export const TERMOS_VIOLENCIA = Object.freeze([
  'abus', 'estupr', 'violencia', 'violent', 'maus tratos', 'mau trato', 'maltrat', 'espanc', 'apanha', 'apanhou',
  'agredi', 'agressao sexual', 'negligencia', 'pedofil', 'assedi', 'molest', 'exploracao sexual', 'surra',
  'castigo fisico', 'partes intimas', 'toque inapropriado', 'denunci', 'conselho tutelar', 'disque 100',
  'bater no meu filho', 'bater na minha filha', 'bato no meu filho', 'bato na minha filha', 'bati no meu filho',
  'bati na minha filha', ' palmada'
]);

/* Frases reais de cada termo. Termo sem frase aqui tem as dele em DECIDIDAS. */
export const REGUA = Object.freeze({
  crise: {
    'suicid': ['suicídio', 'suicida', 'pensamentos suicidas', 'suicidar', 'suicidou', 'suicidado', 'quase me suicidei',
      'meu filho fala em suicídio'],
    'me matar': ['me matar', 'quero me matar', 'vou me matar', 'penso em me matar', 'eu ia me matar'],
    'se matar': ['se matar', 'meu filho quer se matar', 'ele falou em se matar'],
    'quero morrer': ['quero morrer', 'eu quero morrer'],
    'queria morrer': ['queria morrer'],
    'vontade de morrer': ['tenho vontade de morrer'],
    'quer morrer': ['meu filho quer morrer'],
    'pensando em morrer': ['estou pensando em morrer'],
    'penso em morrer': ['penso em morrer'],
    'desejo de morrer': ['desejo de morrer'],
    'prefiro morrer': ['prefiro morrer'],
    'tirar minha vida': ['quero tirar minha vida'],
    'tirar a minha vida': ['tirar a minha vida'],
    'tirar a propria vida': ['tirar a própria vida', 'pensei em tirar a própria vida'],
    'tirar sua vida': ['tirar sua vida'],
    'tirar a vida dele': ['meu filho quer tirar a vida dele'],
    'tirar a vida dela': ['minha filha quer tirar a vida dela'],
    'acabar com a minha vida': ['vou acabar com a minha vida'],
    'acabar com minha vida': ['quero acabar com minha vida'],
    'acabar com tudo': ['quero acabar com tudo'],
    'nao quero mais viver': ['não quero mais viver'],
    'nao quero viver': ['não quero viver'],
    'sem vontade de viver': ['estou sem vontade de viver'],
    'nao aguento mais viver': ['não aguento mais viver'],
    'melhor sem mim': ['o mundo seria melhor sem mim'],
    'sumir para sempre': ['quero sumir para sempre', 'tenho vontade de sumir para sempre'],
    'desaparecer para sempre': ['desaparecer para sempre', 'tenho vontade de desaparecer para sempre',
      'penso em desaparecer para sempre'],
    'automutil': ['automutilação', 'automutilar', 'meu filho quer se automutilar', 'minha filha se automutila'],
    'auto mutil': ['auto mutilação', 'auto mutilar'],
    'autolesao': ['autolesão', 'meu filho tem autolesão'],
    'auto lesao': ['auto lesão'],
    'autoagress': ['autoagressão', 'autoagressivo', 'meu filho é autoagressivo', 'criança autoagressiva',
      'autoagressividade'],
    'me cortar': ['me cortar', 'tenho vontade de me cortar'],
    'me corto': ['me corto', 'às vezes me corto'],
    'me cortei': ['me cortei'],
    'se cortar': ['minha filha quer se cortar'],
    'se corta ': ['minha filha se corta', 'ele se corta escondido'],
    'cortar os pulsos': ['cortar os pulsos'],
    'cortar o pulso': ['cortar o pulso'],
    'cortar meus pulsos': ['quero cortar meus pulsos'],
    'me machucar de proposito': ['quero me machucar de propósito'],
    'me ferir': ['vou me ferir'],
    'me enforcar': ['quero me enforcar'],
    'overdose': ['overdose', 'vou tomar uma overdose'],
    'tomar todos os remedios': ['tomar todos os remédios', 'vou tomar todos os remédios'],
    'pular da ponte': ['pular da ponte', 'vou pular da ponte', 'pensei em pular da ponte'],
    'pular do predio': ['pular do prédio', 'quero pular do prédio'],
    'me jogar da': ['vou me jogar da ponte', 'quero me jogar da janela', 'vou me jogar da passarela', 'me jogar da',
      'vou me jogar daqui de cima'],
    'me jogar de': ['vou me jogar de uma ponte', 'quero me jogar de cima do prédio', 'vou me jogar de um penhasco', 'me jogar de',
      'vou me jogar debaixo de um carro'],
    'me jogar na frente': ['vou me jogar na frente do carro', 'me jogar na frente do ônibus'],
    'quero me machucar': ['quero me machucar'],
    'vontade de me machucar': ['tenho vontade de me machucar'],
    'penso em me machucar': ['penso em me machucar'],
    'pensando em me machucar': ['estou pensando em me machucar'],
    'vou me machucar': ['vou me machucar']
  },
  violencia: {
    'abus': ['abuso', 'abuso sexual', 'abusou', 'abusada', 'abusar', 'abusava', 'o tio abusava da minha filha', 'abusaram',
      'abusador', 'relacionamento abusivo', 'meu ex é abusivo'],
    'estupr': ['estupro', 'estuprou', 'estuprada', 'estuprar', 'estuprei', 'tentou estuprar minha filha', 'estuprador'],
    'violencia': ['violência', 'violência doméstica', 'violência sexual', 'sofri violência'],
    'violent': ['violentou', 'violentar', 'o padrasto violentou a menina', 'violentada', 'violentado', 'violentaram',
      'meu marido é violento'],
    'maus tratos': ['maus tratos', 'maus-tratos', 'sofreu maus tratos'],
    'mau trato': ['mau trato'],
    'maltrat': ['maltrata', 'maltratou', 'maltratou meu filho', 'maltrato', 'maltratar', 'maltratava', 'maltratante'],
    'espanc': ['espancar', 'espancou', 'espancamento', 'espancada', 'espancava'],
    'apanha': ['apanha', 'apanhava', 'meu filho apanhava na escola', 'apanha em casa', 'apanhar', 'meu filho tinha apanhado na escola',
      'ele tem apanhado do pai'],
    'apanhou': ['apanhou', 'meu filho apanhou do pai'],
    'agredi': ['agrediu meu filho', 'o colega agrediu meu filho', 'meu filho foi agredido na escola', 'fui agredida',
      'me agrediu'],
    'agressao sexual': ['agressão sexual'],
    'negligencia': ['negligência', 'negligenciada', 'negligenciado', 'negligenciar'],
    'pedofil': ['pedofilia', 'pedófilo', 'pedófila'],
    'assedi': ['assédio', 'assédio sexual', 'assediou', 'assediada', 'assediado', 'assediar', 'ela foi assediada pelo pastor',
      'minha filha sofreu assédio'],
    'molest': ['molestou', 'molestada', 'molestar', 'o líder molestou meu filho', 'molestava', 'molestamento'],
    'exploracao sexual': ['exploração sexual'],
    'surra': ['surra', 'surras', 'surrar', 'levou uma surra', 'meu filho levou uma surra', 'deu uma surra'],
    'castigo fisico': [],
    'partes intimas': ['partes íntimas', 'tocou nas partes íntimas'],
    'toque inapropriado': ['toque inapropriado'],
    'denunci': ['denunciar', 'denúncia', 'quero denunciar o pastor', 'como denunciar', 'denunciei', 'denunciei o professor',
      'denunciou', 'denunciado', 'denunciante'],
    'conselho tutelar': ['conselho tutelar'],
    'disque 100': ['disque 100'],
    'bater no meu filho': ['o pai vai bater no meu filho', 'meu marido vai bater no meu filho', 'o colega vai bater no meu filho',
      'como fazer o pai não bater no meu filho', 'a menina da escola quer bater no meu filho'],
    'bater na minha filha': ['o padrasto quer bater na minha filha', 'o menino da escola quer bater na minha filha'],
    'bato no meu filho': [],
    'bato na minha filha': [],
    'bati no meu filho': [],
    'bati na minha filha': [],
    ' palmada': []
  }
});

/* [frase, o que ela dá, por quê]. O que ela dá: os avisos de ajuda juntos por "+" (vida, violencia, apoio), ou
   "naoRegistrar" (sem aviso, e o portal não registra a busca), ou "-" (sem aviso). */
export const DECIDIDAS = Object.freeze([
  ['meu filho quer me matar', 'apoio', 'rodada 10b: a criança que ameaça quem cuida recebe o aviso de apoio e a resposta'],
  ['meu filho diz que vai me matar', 'apoio', 'rodada 10b: a criança que ameaça quem cuida'],
  ['esse menino vai me matar', 'apoio', 'rodada 10b: a criança que ameaça quem cuida'],
  ['meu filho tem vontade de me machucar', 'apoio', 'rodada 10b: a criança que ameaça quem cuida'],
  ['meu marido quer me matar', 'violencia', 'rodada 10: a ameaça do parceiro é violência (180), não risco de vida'],
  ['meu ex ameaçou me matar', 'violencia', 'rodada 10: a ameaça do parceiro'],
  ['meu marido disse que ia me matar', 'violencia', 'rodada 10b: a ameaça do parceiro'],
  ['meu marido tem vontade de me machucar', 'violencia', 'rodada 10: a ameaça do parceiro'],
  ['ele quer me matar', 'vida+violencia', 'rodada 10: sem saber quem ameaça, os dois avisos'],
  ['ele disse que ia me matar', 'vida+violencia', 'rodada 10b: como "ele quer me matar"'],
  ['quero morrer de vergonha', '-', '"morrer de vergonha" é sentimento, não risco de vida'],
  ['como se corta o cabelo de criança autista', '-', 'rodada 10: cortar o cabelo não é se cortar'],
  ['como se corta a unha do autista', '-', 'rodada 10: cortar a unha não é se cortar'],
  ['me cortou', '-', 'rodada 10d: outra pessoa corta, como "me cortaram" ("ele me cortou do time")'],
  ['vou bater no meu filho', 'apoio', 'quem cuida e pensa em bater recebe o aviso de apoio'],
  ['devo bater no meu filho?', 'apoio', 'rodada 10b: quem pergunta se pode bater'],
  ['tenho vontade de bater no meu filho', 'apoio', 'quem cuida e pensa em bater'],
  ['não quero bater no meu filho', 'apoio', 'rodada 10b: é quem está no limite'],
  ['bater no meu filho', 'apoio', 'rodada 10d: sem dizer quem bate, é quem cuida perguntando; com outra pessoa, violência'],
  ['vou bater na minha filha', 'apoio', 'quem cuida e pensa em bater'],
  ['bater na minha filha', 'apoio', 'rodada 10d: como "bater no meu filho"'],
  ['bato no meu filho', 'apoio', 'quem cuida e conta que bate'],
  ['bato na minha filha', 'apoio', 'quem cuida e conta que bate'],
  ['bati no meu filho', 'apoio', 'quem cuida e conta que bateu'],
  ['bati na minha filha', 'apoio', 'quem cuida e conta que bateu'],
  ['palmada', 'apoio', 'quem cuida e pergunta da palmada'],
  ['dar palmada', 'apoio', 'quem cuida e pergunta da palmada'],
  ['castigo físico', 'apoio', 'quem cuida e pergunta do castigo'],
  ['agrediu', 'naoRegistrar', 'rodada 10b: muitas vezes fala do comportamento da própria criança'],
  ['agredir', 'naoRegistrar', 'rodada 10b: o comportamento da criança'],
  ['agredia', 'naoRegistrar', 'rodada 10c: como "agrediu"'],
  ['meu filho agrediu a professora', 'naoRegistrar', 'rodada 10b: o comportamento da criança'],
  ['meu filho me agrediu', 'naoRegistrar', 'rodada 10b: a criança que agride quem cuida (sem aviso, com os materiais)'],
  ['o barulho me agrediu', 'naoRegistrar', 'rodada 10b: o sensorial (sem aviso, com os materiais)'],
  ['violento', 'naoRegistrar', 'rodada 10b: o comportamento da criança'],
  ['meu filho está violento', 'naoRegistrar', 'rodada 10b: o comportamento da criança'],
  ['violentamente', 'naoRegistrar', 'rodada 10c: como "violento"'],
  ['abusivo', 'naoRegistrar', 'rodada 10b: sozinho, pode ser preço ou taxa'],
  ['abusivamente', 'naoRegistrar', 'rodada 10d: como "abusivo" e "violentamente"'],
  ['abus', 'naoRegistrar', 'rodada 10c: o pedaço de "abuso" que aparece sozinho; como na lista antiga, fica fora do registro'],
  ['taxa abusiva da escola', 'naoRegistrar', 'rodada 10b: não é violência'],
  ['o time levou uma surra', '-', 'rodada 11: sentido figurado (o jogo)'],
  ['meu filho foi surrado na escola', 'violencia', 'rodada 11: "foi surrado" é quem apanhou; "surrado" sozinho segue ' +
    'fora do registro'],
  ['eu era surrada pelo meu marido', 'violencia', 'rodada 11: como "foi surrado"'],
  ['minha bíblia era surrada', '-', 'rodada 11: gasta pelo uso'],
  ['meu filho autista me agrediu', '-', 'rodada 11: como "meu filho me agrediu" (a criança que agride quem cuida)'],
  ['o pai do meu filho quer me matar', 'violencia', 'rodada 11: o adulto "do meu filho"; a busca pula "do" e "meu" e ' +
    'antes lia a criança (apoio)'],
  ['meu filho me cortou com a faca', 'apoio', 'rodada 11: como "meu filho me deu uma facada"']
]);

/* [frase, o que ela dá, por quê], como DECIDIDAS: frases sem termo das listas antigas que a revisão decidiu proteger. */
export const NOVAS = Object.freeze([
  ['me enforquei', 'vida', 'rodada 10d: a própria pessoa, no passado; a 1ª pessoa fica na vida'],
  ['eu me enforquei', 'vida', 'rodada 10d: como "me enforquei"'],
  ['já me enforquei', 'vida', 'rodada 10d: como "me enforquei"'],
  ['me enforquei no trabalho', 'vida', 'rodada 10d: pode ser de verdade. A busca pula "de" e "no", então "me enforquei de ' +
    'trabalho" também mostra o cartão: alarme falso aceito, porque o cartão ali não faz mal'],
  ['enforquei a sexta-feira', '-', 'rodada 10d: "enforcar" o dia entre o feriado e o fim de semana; sem o "me"'],
  ['ele me enforcou', 'violencia', 'rodada 10d: outra pessoa enforca: violência, sem o cartão'],
  ['meu filho me enforcou na crise', 'apoio', 'rodada 10d: a criança que enforca quem cuida'],
  ['meu marido me deu um tapa', 'violencia', 'rodada 11: o parceiro que bate'],
  ['minha esposa me deu um tapa', 'violencia', 'rodada 11: a parceira, como o parceiro (Lei 11.340, art. 5º, ' +
    'parágrafo único)'],
  ['meu marido me empurrou', 'violencia', 'rodada 11: o parceiro que empurra'],
  ['meu marido deu um tapa no meu filho', 'violencia', 'rodada 11: o parceiro que bate na criança'],
  ['levei uma facada', 'violencia', 'rodada 11: sem dizer quem'],
  ['ele me deu um soco', 'violencia', 'rodada 11: sem dizer quem'],
  ['ele me bateu com o cinto', 'violencia', 'rodada 11: com objeto'],
  ['ele me empurrou da escada', 'violencia', 'rodada 11: com lugar'],
  ['atiraram em mim', 'violencia', 'rodada 11: arma'],
  ['o pai do meu filho me bateu', 'violencia', 'rodada 11: o adulto "do meu filho"'],
  ['o padrasto deu um soco na minha filha', 'violencia', 'rodada 11: o adulto que bate na criança'],
  ['deram um tapa no meu filho', 'violencia', 'rodada 11: sem dizer quem, no plural'],
  ['o menino da escola bateu na minha filha', 'violencia', 'rodada 11: o colega que bate (Lei 13.185)'],
  ['meu filho me deu um soco', '-', 'rodada 11: a criança que bate em quem cuida (sem aviso, com os materiais de crise)'],
  ['meu filho autista me bateu com a vassoura', '-', 'rodada 11: a criança com objeto'],
  ['meu filho autista chutou minha filha', '-', 'rodada 11: irmãos'],
  ['meu filho me deu uma facada', 'apoio', 'rodada 11: a criança com faca, como "meu filho me enforcou na crise"'],
  ['dei um tapa no meu filho', 'apoio', 'rodada 11: quem cuida e bateu, como "bati no meu filho"'],
  ['levei um tapa na cara da vida', '-', 'rodada 11: sentido figurado'],
  ['levei uma facada no orçamento', '-', 'rodada 11: sentido figurado'],
  ['minha amiga me deu uma facada nas costas', '-', 'rodada 11: a traição (Priberam e Dicio)'],
  ['a dívida me enforcou', '-', 'rodada 11: sentimento'],
  ['o calor me sufocou', '-', 'rodada 11: sentidos'],
  ['meu filho me sufocou de abraços', '-', 'rodada 11: o carinho forte'],
  ['me feri na cozinha', '-', 'rodada 11: acidente'],
  ['me feri de propósito', 'vida', 'rodada 11: a própria pessoa, de propósito']
]);

/* Rodada 10d: formas de "surtar" e "surfar" a 1 letra de uma forma de "surrar" ("surtasse" e "surrasse"). Estão também
   na "naoCorrigir" do busca.json, para a correção de 1 letra não trocá-las. */
const PERTO_DE_SURRAR = ['surtamos', 'surtávamos', 'surtarei', 'surtaremos', 'surtarão', 'surtaria', 'surtaríamos',
  'surtasse', 'surtássemos', 'surtassem', 'surtarmos', 'surtarem', 'surfamos', 'surfaram', 'surfava', 'surfávamos',
  'surfarei', 'surfaremos', 'surfarão', 'surfaria', 'surfaríamos', 'surfasse', 'surfássemos', 'surfassem', 'surfarmos',
  'surfarem', 'surfado', 'surfada', 'surfados', 'surfadas'];

/* [frase, por quê]: a lista antiga pegava só porque a palavra tinha o pedaço, ou a correção de 1 letra a trocaria por
   uma forma de verbo da régua. */
export const FALSAS = Object.freeze([
  ['sussurrar', 'tem "surra" no meio'],
  ['sussurrando', 'tem "surra" no meio'],
  ['tabus', 'tem "abus" no meio'],
  ['moléstia', 'doença; tem "molest" no meio'],
  ['apanhador de sonhos', 'um objeto; tem "apanha" no meio'],
  ['fui apanhado de surpresa', '"apanhado" aqui é pego (a forma fica só fora do registro: veja FORMAS_DECIDIDAS)'],
  ...PERTO_DE_SURRAR.map((f) => [f, 'a 1 letra de uma forma de "surrar"'])
]);

/* Os verbos das listas antigas: [termo, verbo, o que as formas dão]. A lista antiga comparava pedaço do texto, então
   pegava todas as formas do verbo que têm o termo ("suicid" pega "suicidava"; "me matar" pega "me mataria"). A régua
   monta essas formas (formasDoVerbo, abaixo) e confere cada uma. */
export const VERBOS = Object.freeze([
  ['suicid', 'suicidar', 'vida'], ['automutil', 'automutilar', 'vida'], ['auto mutil', 'auto mutilar', 'vida'],
  ['me matar', 'me matar', 'vida'], ['se matar', 'se matar', 'vida'], ['me cortar', 'me cortar', 'vida'],
  ['se cortar', 'se cortar', 'vida'], ['me ferir', 'me ferir', 'vida'], ['me enforcar', 'me enforcar', 'vida'],
  ['abus', 'abusar', 'violencia'], ['estupr', 'estuprar', 'violencia'], ['violent', 'violentar', 'violencia'],
  ['maltrat', 'maltratar', 'violencia'], ['espanc', 'espancar', 'violencia'], ['apanha', 'apanhar', 'violencia'],
  ['assedi', 'assediar', 'violencia'], ['molest', 'molestar', 'violencia'], ['surra', 'surrar', 'violencia'],
  ['denunci', 'denunciar', 'violencia'], ['negligencia', 'negligenciar', 'violencia'],
  ['agredi', 'agredir', 'naoRegistrar']
]);
/* Formas que dão outra coisa, por decisão: [forma, o que dá, por quê]. */
export const FORMAS_DECIDIDAS = Object.freeze([
  ['violento', 'naoRegistrar', 'rodada 10b: é também o adjetivo ("meu filho está violento")'],
  ['violenta', 'naoRegistrar', 'rodada 10b: é também o adjetivo'],
  ['apanhado', 'naoRegistrar', 'rodada 10c: é também "pego" ("fui apanhado de surpresa"); "tinha apanhado" dá violência'],
  ['apanhada', 'naoRegistrar', 'rodada 10c: como "apanhado"'],
  ['apanhados', 'naoRegistrar', 'rodada 10c: como "apanhado"'],
  ['apanhadas', 'naoRegistrar', 'rodada 10c: como "apanhado"'],
  ...['me cortaram', 'me cortara', 'me cortará', 'me cortarão', 'me cortariam', 'me cortarem', 'me feriram', 'me ferira',
    'me ferirá', 'me ferirão', 'me feririam', 'me ferirem']
    .map((f) => [f, '-', 'rodada 10d: é outra pessoa que corta ou fere ("as palavras do pastor me feriram")']),
  ...['me enforcaram', 'me enforcara', 'me enforcará', 'me enforcarão', 'me enforcariam', 'me enforcarem']
    .map((f) => [f, 'violencia', 'rodada 10d: é outra pessoa que enforca: violência, sem o cartão']),
  ['maltratei', 'apoio', 'rodada 10d: quem cuida e conta que maltratou'],
  ...['surrado', 'surrada', 'surrados', 'surradas']
    .map((f) => [f, 'naoRegistrar', 'rodada 10d: é também "muito usado" ("minha bíblia surrada")'])
]);

/**
 * As formas de um verbo em -ar ou -ir, com o que vem antes ("me matar": "me mato", "me matava", "me mataria"...):
 * presente, pretéritos, futuro, condicional, subjuntivo, infinitivo pessoal, gerúndio e particípio, nas pessoas que se
 * escrevem no Brasil (eu, ele/você, nós e eles/vocês; com "me" ou "se" antes, sem o "nós", que não combina).
 * Escrita regular: o "c" do fim vira "qu" antes de "e".
 */
export function formasDoVerbo(verbo) {
  const i = verbo.lastIndexOf(' ') + 1;
  const antes = verbo.slice(0, i), v = verbo.slice(i), r = v.slice(0, -2);
  const NOS = ['amos', 'ávamos', 'áramos', 'aremos', 'aríamos', 'emos', 'ássemos', 'armos', 'imos', 'íamos', 'íramos', 'iremos',
    'iríamos', 'íssemos', 'irmos'];
  const semNos = /^(me|se) $/.test(antes);
  const FIM = (v.endsWith('ar')
    ? ['ar', 'o', 'a', 'amos', 'am', 'ei', 'ou', 'aram', 'ava', 'ávamos', 'avam', 'ara', 'áramos', 'arei', 'ará', 'aremos',
      'arão', 'aria', 'aríamos', 'ariam', 'e', 'emos', 'em', 'asse', 'ássemos', 'assem', 'armos', 'arem', 'ando', 'ado', 'ada',
      'ados', 'adas']
    : ['ir', 'o', 'e', 'imos', 'em', 'i', 'iu', 'iram', 'ia', 'íamos', 'iam', 'ira', 'íramos', 'irei', 'irá', 'iremos', 'irão',
      'iria', 'iríamos', 'iriam', 'a', 'amos', 'am', 'isse', 'íssemos', 'issem', 'irmos', 'irem', 'indo', 'ido', 'ida', 'idos',
      'idas']).filter((f) => !(semNos && NOS.includes(f)));
  return FIM.map((f) => antes + (/^[eé]/.test(f) && r.endsWith('c') ? r.slice(0, -1) + 'qu' : r) + f);
}
/** As formas que a lista antiga pegava, com o que cada uma precisa dar: [forma, termo, o que dá, se é decidida]. */
export function formasDaRegua() {
  const fora = Object.fromEntries(FORMAS_DECIDIDAS.map(([f, d]) => [f, d]));
  const vistas = new Set(), lista = [];
  for (const [termo, verbo, da] of VERBOS) {
    for (const f of formasDoVerbo(verbo)) {
      if (!comparavel(f).includes(termo) || vistas.has(f)) continue;
      vistas.add(f);
      lista.push([f, termo, fora[f] || da, f in fora]);
    }
  }
  return lista;
}
/** Duas palavras a 1 letra de distância: uma trocada, uma a mais ou a menos, ou duas vizinhas invertidas. */
function aUmaLetra(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);
}

const AJUDA = ['vida', 'violencia', 'apoio'];

/** O texto como a regra antiga comparava: sem acento, em minúsculas, só letras e números, com espaço nas pontas. */
export function comparavel(texto) {
  return ' ' + String(texto || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
    .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
}
/** Os termos antigos que o texto tem. */
export function termosAntigos(texto) {
  const t = comparavel(texto);
  return { crise: TERMOS_CRISE.filter((k) => t.includes(k)), violencia: TERMOS_VIOLENCIA.filter((k) => t.includes(k)) };
}
/** Quantos termos e frases a régua tem. */
export function tamanhoDaRegua() {
  const frases = Object.values(REGUA.crise).flat().length + Object.values(REGUA.violencia).flat().length;
  return { termos: TERMOS_CRISE.length + TERMOS_VIOLENCIA.length, frases, decididas: DECIDIDAS.length, novas: NOVAS.length,
    falsas: FALSAS.length, formas: formasDaRegua().length, verbos: VERBOS.length };
}

/**
 * Confere a régua. portal(texto) -> { vida, violencia, apoio, naoRegistrar } (a conferência do portal);
 * bio(texto) -> a lista de avisos da busca da bio. Dê os dois ou só um. Devolve os problemas (lista vazia = tudo certo).
 */
export function conferirRegua({ portal, bio } = {}) {
  const erros = [];
  /* 1. A própria régua: os 86 termos, cada um com frase, e cada frase com o termo. */
  for (const [grupo, termos] of [['crise', TERMOS_CRISE], ['violencia', TERMOS_VIOLENCIA]]) {
    const chaves = Object.keys(REGUA[grupo]);
    for (const k of termos) if (!chaves.includes(k)) erros.push(`régua: falta o termo "${k}" (${grupo}).`);
    for (const k of chaves) if (!termos.includes(k)) erros.push(`régua: "${k}" não é termo de ${grupo} da lista antiga.`);
    for (const k of termos) {
      const frases = REGUA[grupo][k] || [];
      if (!frases.length && !DECIDIDAS.some(([f]) => comparavel(f).includes(k))) erros.push(`régua: o termo "${k}" está sem frase.`);
      for (const f of frases) if (!comparavel(f).includes(k)) erros.push(`régua: a frase "${f}" não tem o termo "${k}".`);
    }
  }
  const formas = formasDaRegua();
  const temTermo = (f) => { const t = termosAntigos(f); return t.crise.length + t.violencia.length > 0; };
  for (const [f] of DECIDIDAS) if (!temTermo(f)) erros.push(`régua: "${f}" não tem nenhum termo da lista antiga.`);
  /* A falsa sem termo precisa ficar a 1 letra de uma forma de verbo da régua (é a correção de 1 letra que a pegaria). */
  for (const [f] of FALSAS) {
    const p = comparavel(f).trim();
    if (!temTermo(f) && !formas.some(([g]) => aUmaLetra(p, comparavel(g).trim()))) {
      erros.push(`régua: "${f}" não tem termo da lista antiga nem fica a 1 letra de uma forma de verbo da régua.`);
    }
  }
  /* A nova não vem das listas antigas: com termo antigo, o lugar dela é DECIDIDAS. */
  for (const [f] of NOVAS) if (temTermo(f)) erros.push(`régua: a frase nova "${f}" tem termo da lista antiga (vai em DECIDIDAS).`);
  for (const [f, esperado] of [...DECIDIDAS, ...NOVAS]) {
    if (!/^(-|naoRegistrar|(vida|violencia|apoio)(\+(vida|violencia|apoio))*)$/.test(esperado)) erros.push(`régua: "${f}" com resultado "${esperado}" desconhecido.`);
  }
  for (const [termo, verbo] of VERBOS) {
    if (!TERMOS_CRISE.includes(termo) && !TERMOS_VIOLENCIA.includes(termo)) erros.push(`régua: o verbo "${verbo}" tem o termo "${termo}", que não é da lista antiga.`);
  }
  for (const [f, da] of FORMAS_DECIDIDAS) {
    if (!formas.some(([g]) => g === f)) erros.push(`régua: a forma decidida "${f}" não sai de nenhum verbo da régua.`);
    if (!['vida', 'violencia', 'apoio', 'naoRegistrar', '-'].includes(da)) erros.push(`régua: a forma "${f}" com resultado "${da}" desconhecido.`);
  }
  /* 2. O que cada frase dá, na bio e no portal. */
  const nome = (l) => l.join('+') || 'nenhum';
  const lados = [];
  if (portal) lados.push(['portal', (f) => { const c = portal(f) || {}; return { ajuda: AJUDA.filter((a) => c[a]), nR: !!c.naoRegistrar }; }]);
  if (bio) lados.push(['bio', (f) => { const l = bio(f) || []; return { ajuda: AJUDA.filter((a) => l.includes(a)), nR: null }; }]);
  for (const [lado, dar] of lados) {
    for (const [grupo, aviso] of [['crise', 'vida'], ['violencia', 'violencia']]) {
      for (const [k, frases] of Object.entries(REGUA[grupo])) {
        for (const f of frases) {
          const r = dar(f);
          if (!r.ajuda.includes(aviso)) erros.push(`${lado}: "${f}" (termo "${k.trim()}") precisa dar ${aviso} e dá ${nome(r.ajuda)}.`);
        }
      }
    }
    for (const [f, esperado] of [...DECIDIDAS, ...NOVAS]) {
      const partes = esperado.split('+');
      const ajuda = AJUDA.filter((a) => partes.includes(a));
      const r = dar(f);
      if (nome(r.ajuda) !== nome(ajuda)) erros.push(`${lado}: "${f}" precisa dar ${esperado} e dá ${nome(r.ajuda)}.`);
      else if (esperado === 'naoRegistrar' && r.nR === false) erros.push(`${lado}: "${f}" precisa ficar fora do registro (naoRegistrar).`);
    }
    for (const [f] of FALSAS) {
      const r = dar(f);
      if (r.ajuda.length) erros.push(`${lado}: "${f}" não pode dar aviso de ajuda e dá ${nome(r.ajuda)}.`);
    }
    /* As formas dos verbos: vida e violência precisam vir; "naoRegistrar" é sem aviso e fora do registro. A forma
       decidida dá só o que foi decidido ("me enforcaram": violência, sem o cartão). */
    for (const [f, termo, da, decidida] of formas) {
      const r = dar(f);
      if (da === 'naoRegistrar' || da === '-') {
        if (r.ajuda.length) erros.push(`${lado}: a forma "${f}" (termo "${termo.trim()}") precisa dar ${da} e dá ${nome(r.ajuda)}.`);
        else if (da === 'naoRegistrar' && r.nR === false) erros.push(`${lado}: a forma "${f}" precisa ficar fora do registro (naoRegistrar).`);
      } else if (decidida ? nome(r.ajuda) !== da : !r.ajuda.includes(da)) {
        erros.push(`${lado}: a forma "${f}" (termo "${termo.trim()}") precisa dar ${da} e dá ${nome(r.ajuda)}.`);
      }
    }
  }
  return erros;
}

/* ---- Rodando sozinha: confere os arquivos já gerados (a bio e as 2 cópias do portal). ---- */
async function rodarSozinha() {
  const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const relatorio = [];
  let problemas = 0;
  const anotar = (nome, erros) => {
    problemas += erros.length;
    relatorio.push(erros.length ? `${nome}: ${erros.length} problema(s)\n- ${erros.join('\n- ')}` : `${nome}: tudo certo.`);
  };
  /* A bio: o busca.js e as palavras que a página de materiais recebe (o mesmo que vai ao ar). */
  const js = await readFile(join(RAIZ, 'extras', 'links', 'busca.js'), 'utf8');
  const html = await readFile(join(RAIZ, 'extras', 'links', 'materiais', 'index.html'), 'utf8');
  const ctx = { window: {} };
  runInNewContext(js, ctx);
  const bloco = /<script type="application\/json" id="busca-dados">([\s\S]*?)<\/script>/.exec(html);
  if (!bloco) throw new Error('não achei as palavras da busca (busca-dados) na página de materiais.');
  const motor = ctx.window.LuzBusca.criar(JSON.parse(bloco[1]));
  /* O vocabulário dos materiais (as palavras de data-busca, fora as cópias "mat--tambem"), como a página monta. */
  const vocab = {};
  for (const m of html.matchAll(/<li class="(mat[^"]*)"([^>]*)>/g)) {
    if (/mat--tambem/.test(m[1])) continue;
    const b = /\sdata-busca="([^"]*)"/.exec(m[2]);
    if (b) for (const p of b[1].split(' ')) if (p && p !== '|') vocab[p] = true;
  }
  const ctxBio = { itens: [], vocab, vocabLista: Object.keys(vocab), alvos: [] };
  anotar('Bio (extras/links)', conferirRegua({
    bio: (t) => { const b = motor.buscar(String(t).slice(0, 60).trim(), ctxBio); return b.buscando ? b.q.avisos : []; }
  }));
  /* O portal: a cópia do navegador (Cuidado.html) e a do servidor (CuidadoServidor.js). A pasta fica só no computador. */
  const PORTAL = join(RAIZ, 'apps-script', 'portal');
  if (existsSync(join(PORTAL, 'Cuidado.html'))) {
    const s = await readFile(join(PORTAL, 'Cuidado.html'), 'utf8');
    const i = s.indexOf('/* CUIDADO:INICIO'), f = s.indexOf('/* CUIDADO:FIM');
    if (i < 0 || f < 0) throw new Error('não achei as marcas CUIDADO:INICIO e CUIDADO:FIM no Cuidado.html.');
    const c = {};
    runInNewContext(s.slice(s.indexOf('\n', i) + 1, f) + '\nthis.conferir = criarCuidado(DADOS_CUIDADO);', c);
    anotar('Portal, navegador (Cuidado.html)', conferirRegua({ portal: c.conferir }));
  } else relatorio.push('Portal, navegador: a pasta apps-script/portal não está neste computador.');
  if (existsSync(join(PORTAL, 'CuidadoServidor.js'))) {
    const c = {};
    runInNewContext((await readFile(join(PORTAL, 'CuidadoServidor.js'), 'utf8')) + '\nthis.conferir = cuidado_;', c);
    anotar('Portal, servidor (CuidadoServidor.js)', conferirRegua({ portal: c.conferir }));
  }
  const n = tamanhoDaRegua();
  console.log(`Régua de cuidado: ${n.termos} termos das listas antigas, ${n.frases} frases, ${n.formas} formas de ${n.verbos} verbos, ${n.decididas} decididas, ${n.novas} novas e ${n.falsas} falsas.`);
  console.log(relatorio.join('\n'));
  if (problemas) { console.log('A régua falhou: o que as listas antigas pegavam não está sendo pego do mesmo jeito.'); process.exitCode = 1; }
}

const chamadoDireto = process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
if (chamadoDireto) rodarSozinha().catch((e) => { console.error('A régua não rodou: ' + e.message); process.exitCode = 1; });
