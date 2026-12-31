# Bio do Instagram e página de materiais (/links/ e /links/materiais/)

A bio segue o visual "A luz acende" (29/12/2026, `bio-nova.css`); a página de materiais, o "Gente na luz" (27/12/2026,
`pessoas.css`). As duas páginas saem do gerador (`gerador/montar-links.mjs`, veja `gerador-links.md`): o que fica entre
as marcas `<!-- ... -->` é refeito por ele; o resto é feito à mão.

## Arquivos (`extras/links/`)
- `index.html`: a bio. O gerador preenche a lista de materiais (`BIO-MATERIAIS`) e o símbolo (`SIMBOLO`).
- `materiais/index.html`: a página de materiais. O gerador preenche as abas (`ABAS`), os cartões (`MATERIAIS`), a busca
  (`BUSCA`) e o símbolo. As duas cenas (a pequena até 959 px e a grande a partir de 960 px) são feitas à mão.
- `bio.css`: a base das duas páginas. `bio-nova.css`: o visual da bio. `pessoas.css`: o visual da página de materiais
  (cena, cartões, faixa e pilha de folhas).
- `links.js`: acessibilidade, abas e busca (sem biblioteca e sem rastreador; sem JavaScript, a lista aparece inteira).
  `busca.js`: as regras da busca, o mesmo arquivo que o gerador usa. `materiais.json`: a lista pública dos PDFs (só os
  campos públicos).
- `imagem-compartilhamento.png` (na bio e em `materiais/`): a imagem do link no WhatsApp e nas redes, feita pelo gerador.
- `figuras/`: `cena-esq`, `cena-dir`, `kids`, `materiais`, `pergunte`, `portal` e `pontes` são do upklyak, no Magnific, e
  só a página de materiais as usa (crédito no rodapé dela). `pedro-rosto` é o rosto do Pedro no "Fale comigo" da bio.
- `ia/menino-portal.webp`: o menino do cartão do Portal, gerado com IA (FLUX.1 [schnell]); crédito no rodapé da bio.
- O passarinho do cartão do Luz Kids não tem cópia aqui: a bio aponta para o arquivo publicado do Kids
  (`/kids/img/passarinho-biblia.webp`), inteiro, sem corte nem filtro. Crédito obrigatório no rodapé da bio, com os 2
  links: "Passarinho: imagens de pch.vector no Magnific · Designed by Magnific (magnific.com)", em 16 px.
- `capas/`: `_folha.svg` (a folha neutra) e as 12 capas conferidas. Nenhuma outra miniatura sobe.

## A cena da bio
- A noite com a lâmpada do projeto, o halo e o chão de luz. As duas pessoas pisam no chão de luz.
- Altura: 216 px no celular e 300 px no tablet. No computador, fica ao lado do título e da frase (que ficam no meio da
  altura dela), de 420 a **760 px**: com a letra em 200%, ela para em 760 px e sobra espaço abaixo, mas nada corta.
- Pessoas: 62% da altura no celular e no tablet. No computador, `min(52%, 290px)`: com a letra grande, as duas não
  crescem nem entram uma na outra.
- Quando a cena fica estreita em letras (letra muito grande), o botão de acessibilidade mostra só o ícone; o nome
  continua para o leitor de tela.
- Faixa de 5 cores: cada cor cobre 1 px da anterior, para não abrir fresta em larguras quebradas.

## Os destinos da bio
- A página é uma coluna só (até 520 px), no azul, também no computador.
- O Portal e o Luz Kids são os 2 destinos principais e usam o mesmo cartão branco, com as mesmas medidas: a barra de
  endereço no alto (`projetoluzdainclusao.com.br` e `…/kids`), o título, a frase, o botão azul e, à direita, a figura no
  círculo azul-claro (o menino no Portal e o passarinho no Kids). O Kids vem logo depois do Portal.
- Com letra grande, quando o cartão fica estreito, a figura sai e o texto ganha a largura toda.
- Na barra de endereço, quando o `/kids` não cabe (celular de 360 px), ele some e fica só o domínio, como no navegador
  do celular; se nem o domínio couber (320 px), ele termina com reticências.
- Embaixo deles fica o cartão "Materiais gratuitos", com as capas em leque, que abre a lista (também sem JavaScript).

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
- Na página de materiais, um só cabeçalho (`header`) para o leitor de tela; o "Designed by" do crédito tem `lang="en"`.

## Como mudar
- **Um PDF novo ou um texto da lista:** mude `extras/links/materiais.json` e rode o gerador (dois cliques no
  `atualizar-materiais.bat`).
- **Uma capa nova:** rode o gerador; o aviso mostra o md5 da capa. Abra a imagem, confira (sem laranja e sem texto
  bíblico) e ponha o nome e o md5 em `CAPAS_CONFERIDAS`.
- **O visual:** `bio-nova.css` (bio) e `pessoas.css` (materiais). Confira em 360 e 1440 px, com a "Letra maior" e com a
  letra em 200%.
- **Outra pose do passarinho:** troque só o arquivo no `index.html` da bio (um dos `passarinho-*.webp` publicados em
  `/kids/img/`). O 1º link do crédito aponta para a página do conjunto de onde a pose veio, no Magnific (a da bíblia
  e a do presente são do conjunto 29081833); trocou de pose, confira o conjunto dela e troque o link junto.
