# Bio do Instagram e página de materiais (/links/ e /links/materiais/)

Visual "Gente na luz" (27/12/2026). As duas páginas saem do gerador (`gerador/montar-links.mjs`, veja `gerador-links.md`):
o que fica entre as marcas `<!-- ... -->` é refeito por ele; o resto é feito à mão.

## Arquivos (`extras/links/`)
- `index.html`: a bio. O gerador preenche a lista de materiais (`BIO-MATERIAIS`) e o símbolo (`SIMBOLO`).
- `materiais/index.html`: a página de materiais. O gerador preenche as abas (`ABAS`), os cartões (`MATERIAIS`), a busca
  (`BUSCA`) e o símbolo. As duas cenas (a pequena até 959 px e a grande a partir de 960 px) são feitas à mão.
- `bio.css`: a base das duas páginas. `pessoas.css`: o visual "Gente na luz" (cena, cartões, faixa e pilha de folhas).
- `links.js`: acessibilidade, abas e busca (sem biblioteca e sem rastreador; sem JavaScript, a lista aparece inteira).
  `busca.js`: as regras da busca, o mesmo arquivo que o gerador usa. `materiais.json`: a lista pública dos PDFs (só os
  campos públicos).
- `imagem-compartilhamento.png` (na bio e em `materiais/`): a imagem do link no WhatsApp e nas redes, feita pelo gerador.
- `figuras/`: `cena-esq`, `cena-dir`, `kids`, `materiais`, `pergunte`, `portal` e `pontes` são a turma de personagens do
  projeto, desenho próprio feito em código (veja o `CREDITOS.md` na raiz), sem crédito no rodapé. Cada uma é um WebP sem
  metadados, com o dobro do tamanho da vaga (nítido no celular); as duas do palco são a versão com aro claro, para o
  contorno não sumir na noite. Até 29/12/2026 eram do upklyak, no Magnific, com crédito no rodapé das duas páginas.
  `pedro-rosto` é o rosto do Pedro no "Fale comigo" da bio.
- `capas/`: `_folha.svg` (a folha neutra) e as 12 capas conferidas. Nenhuma outra miniatura sobe.

## A cena da bio
- A noite com a lâmpada do projeto, o halo e o chão de luz. As duas figuras (pai e filha à esquerda, professora e aluno
  à direita) pisam no chão de luz e olham para a lâmpada.
- Altura: 216 px no celular e 300 px no tablet. No computador, fica ao lado do título e da frase (que ficam no meio da
  altura dela), de 420 (384 na tela baixa) a **760 px**: com a letra em 200%, ela para em 760 px e sobra espaço abaixo,
  mas nada corta.
- Pessoas: 62% da altura no celular e no tablet. No computador, `min(52%, 290px)`: com a letra grande, as duas não
  crescem nem entram uma na outra.
- Quando a cena fica estreita em letras (letra muito grande), o botão de acessibilidade mostra só o ícone; o nome
  continua para o leitor de tela.
- Faixa de 5 cores: cada cor cobre 1 px da anterior, para não abrir fresta em larguras quebradas.

## Os destinos da bio
- O Portal e o Luz Kids são os 2 destinos principais e usam o mesmo cartão:
  - papel colorido com lábio de tinta: azul no Portal e verde-escuro no Kids, com a letra branca acima de 4,5:1;
  - a capa no alto, com as ondas no tom do papel e a pessoa saindo pelo alto;
  - o título e a seta.
- No computador, os dois ficam lado a lado, nas 2 colunas da página, logo abaixo do título e da cena. No celular e no
  tablet, ficam um embaixo do outro.
- No computador de tela baixa (até 880 px de altura, como o notebook 1366 × 768), o topo fica um pouco mais compacto
  (respiro de cima de 32 px, cena a partir de 384 px, 64 px até os cartões e capa de 192 px), para os títulos dos 2
  cartões aparecerem na 1ª tela. Com mais de 880 px de altura, nada muda.
- Embaixo deles ficam os cartões de capa clara: "Materiais gratuitos", que abre a lista (também sem JavaScript), e
  "Pergunte à Luz".

## A página de materiais
- 4 abas por público (Pais e cuidadores, Professores e voluntários, Igreja e líderes, Luz Kids), cada uma na cor do seu
  público, e a busca por palavra.
- Cada cartão mostra a capa sobre um bloco na cor do público. Com 2 ou 3 páginas, aparece 1 folha atrás da capa; com 4 ou
  mais, aparecem 2. A pilha fica no meio do bloco (a capa sobe e vai para a esquerda 3,5 px com 2 folhas, 2 px com 1), e
  a 2ª folha de trás fica a 7 px da capa, para caber girada.
- **Capas:** só aparece capa conferida por uma pessoa (sem laranja e sem texto bíblico), com o md5 em
  `CAPAS_CONFERIDAS`. As do Luz Kids, do checklist da igreja inclusiva e do roteiro visual do culto ficam com a folha
  neutra.

## Acessibilidade
- 1 título principal (h1) e idioma pt-BR. Sem rolagem para o lado de 320 a 1440 px, também com a "Letra maior" e com a
  letra do navegador em 200%.
- Respeita "reduzir movimento", o alto contraste do site e as cores forçadas do sistema (a faixa de 5 cores e a cena
  ficam com as cores delas, porque são só enfeite).
- Toque duplo: depois de um toque que muda a tela (o "Materiais gratuitos", as abas, o painel e as chaves), um 2º
  toque no mesmo ponto em meio segundo é ignorado. Teclado e leitor de tela não armam essa trava (`links.js`).
- Na página de materiais, um só cabeçalho (`header`) para o leitor de tela, e o topo (título, frase e busca) é uma região
  com o nome do título (`section` com `aria-labelledby`): nada fica fora dos marcos da página.
- Nas cores forçadas do sistema, a seta dos 2 cartões principais e a cruz do selo usam `CanvasText` (eram brancas fixas e
  sumiam no tema claro).

## Como mudar
- **Um PDF novo ou um texto da lista:** mude `extras/links/materiais.json` e rode o gerador (dois cliques no
  `atualizar-materiais.bat`).
- **Uma capa nova:** rode o gerador; o aviso mostra o md5 da capa. Abra a imagem, confira (sem laranja e sem texto
  bíblico) e ponha o nome e o md5 em `CAPAS_CONFERIDAS`.
- **O visual:** `pessoas.css`. Confira em 360 e 1440 px, com a "Letra maior" e com a letra em 200%.
- **Uma figura:** troque o arquivo em `figuras/` mantendo o nome. O site copia `extras/` por cima do que já está no ar e
  não apaga nada: com um nome novo, a figura antiga continuaria publicada. A nova tem a mesma proporção da vaga (os
  `width` e `height` do HTML não mudam), o dobro do tamanho dela e nenhum metadado.
