# Gerador da bio e da página de materiais (`gerador/montar-links.mjs`)

Monta as listas da bio (/links/) e da página de materiais (/links/materiais/) a partir de `extras/links/materiais.json`,
confere as capas e grava. Quem usa: dois cliques no `atualizar-materiais.bat`.

## Como rodar
- `node gerador/montar-links.mjs`: a rodada completa. Miniaturas das capas, as duas páginas, as imagens de
  compartilhamento, os ícones e a cena do Luz Kids da home.
- `--so-lista`: só as duas páginas (sem miniaturas e sem Chrome). `--conferir`: confere tudo e não grava nada.
- `--so-arte`: só o símbolo nas duas páginas, os ícones e a cena do Luz Kids.
- `--com-capas` ou `--sem-capas`: liga ou desliga as capas só nesta rodada. Com `--sem-capas`, os cartões das duas
  páginas ficam com a folha neutra; a cena da página de materiais fica com as capas dela.
- Se o gerador parar, ele diz o motivo, e nada é gravado.
  A exceção é a rodada completa: se as miniaturas tiverem mudado antes do erro, ele diz quantas.

## As capas: 3 listas no começo do arquivo
- `CAPAS_CONFERIDAS`: as capas que uma pessoa abriu e conferiu (sem laranja e sem texto bíblico), com os 8 primeiros
  caracteres do md5 da imagem. Só estas aparecem. Se o PDF mudar e a miniatura for refeita, o md5 muda e a capa sai
  (folha neutra) até a próxima conferência.
- `CAPA_ESPERA`: PDFs com texto bíblico e laranja (os livrinhos, o termômetro da calma e a rotina visual do Luz Kids, o
  checklist da igreja inclusiva e o roteiro visual do culto). Só saem daqui quando forem refeitos.
- `CAPA_NEUTRA`: todo o Luz Kids, até uma pessoa conferir as capas.

## A trava das capas
Antes de gravar, em todos os caminhos (rodada completa, `--so-lista`, `--conferir` e `--so-arte`), o gerador olha toda
imagem de `capas/` que as duas páginas usam, inclusive as das cenas feitas à mão. Ele para quando a capa:
- não existe;
- não está em `CAPAS_CONFERIDAS`;
- mudou depois da conferência;
- é de um PDF de `CAPA_ESPERA` ou `CAPA_NEUTRA`. Neste caso para mesmo que alguém ponha a capa em `CAPAS_CONFERIDAS`.

Material com capa esperando conferência não para o gerador: o cartão fica com a folha neutra e o aviso mostra o md5.

## As miniaturas (`gerador/capas-pdf.py`)
- Grava a 1ª página de cada PDF em `extras/links/capas/<nome>.webp` (240 px de largura). Só refaz o que mudou e apaga
  as miniaturas que saíram da lista. Precisa de Python com PyMuPDF e Pillow; se faltar, o gerador avisa e segue com a
  folha neutra.
- O gerador manda pela entrada a lista dos PDFs que nunca têm capa (`{"sem_capa": [...]}`, tirada de `CAPA_ESPERA` e
  `CAPA_NEUTRA`). Esses PDFs nem são abertos e não ganham miniatura. A miniatura que tiver sobrado deles é apagada sem
  abrir, e o script diz quais apagou.
- Sem essa lista, o script não roda: ele só funciona chamado pelo gerador.
- Liberar uma capa tem 2 passos: o nome e o md5 em `CAPAS_CONFERIDAS` e a linha `!<nome>.webp` em
  `extras/links/capas/.gitignore`. Esse `.gitignore` é uma lista de permissão: só ele, a `_folha.svg` e as capas
  liberadas entram no git. Sem o segundo passo, a capa passa na trava, mas o git ignora a imagem e ela sai quebrada no
  site.

## O que sobe para o site
- As duas páginas, `pessoas.css`, as `figuras/` e, de `capas/`, só a `_folha.svg` e as capas de `CAPAS_CONFERIDAS`.
- Se o gerador parar por causa de capa, não suba a pasta `capas/`.
- A rodada completa também refaz os ícones da raiz (`favicon.png`, `favicon.ico` e `icone-180.png`) e a
  `extras/estilo/cena-kids.svg`. Eles mudam o portal inteiro e só sobem com a autorização do responsável pelo projeto.
