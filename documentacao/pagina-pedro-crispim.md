# Página pessoal — projetoluzdainclusao.com.br/pedro-crispim/

Link da bio do Instagram pessoal do Pedro (@pedro_crispiim). Criada em 30/11/2026.
Versão atual: **v9 (09/12/2026)**: visual escuro, foto no palco e links em cartões com ícone.

## v9 (09/12/2026): o que tem (de cima para baixo)
- **Topo:** foto do Pedro falando no palco azul (`img/topo.jpg`, com cantos arredondados), o nome grande "Pedro Crispim" e a linha "Cristão, sirvo no ministério infantil, criei o Projeto Luz da Inclusão. Faço apps e sites."
- **6 links em cartões, cada um com ícone:** Projeto Luz da Inclusão (cartão vermelho, o principal, com a lâmpada) · Luz Kids (livro) · Palestras pelo WhatsApp (microfone, com mensagem pronta) · LinkedIn · Instagram do projeto · Apps e sites sob medida (WhatsApp, com mensagem pronta).
- **Fé:** Provérbios 22:6 e Mateus 22:39 no texto da NVI 2023, com uma barra vermelha ao lado, e a frase de ligação "Jesus ensinou que o primeiro mandamento é amar a Deus de todo o coração. E o segundo:". O texto bíblico fica abaixo de 25% da página.
- **Pé:** "Esta é a página pessoal do Pedro. O Luz da Inclusão é um projeto social separado, sem fins lucrativos.", o aviso de direitos da NVI e o link de Privacidade.
- **Visual:** fundo `#0B0B0C`, cartões `#1B1C1F` com borda `#2D2F34`, texto `#F5F5F4`, destaque vermelho `#DE143C` (botão principal, ícones e barra dos versículos; texto branco no vermelho com contraste 4,9:1). Sem laranja. Letra Archivo no próprio site (`fontes/archivo-var.woff2`, licença OFL em `fontes/OFL-Archivo.txt`). Ícones Lucide (licença ISC), desenhados no próprio HTML.
- **Técnico:** sem JavaScript; a mesma CSP (só arquivos do próprio site); ícone da aba = `img/pedro-192.jpg`; imagem de compartilhar continua `img/compartilhar.jpg`; dados do Google (schema.org Person) com o endereço da página e `img/pedro-320.jpg`.
- Os arquivos antigos da v8 (fontes Inter e as fotos de Servindo) continuam na pasta, sem uso.

As seções abaixo descrevem a **v8 (01/12/2026)**, a versão anterior.

## v8 (01/12/2026, anterior): o que tinha (de cima para baixo)
- **Capa:** foto do Pedro pregando no palco azul, de camiseta branca e mão erguida, com o nome grande "Pedro Crispim" e as etiquetas Jovem cristão · Ministério infantil · Inclusão.
- **Atalhos (2 quadrados lado a lado, aparecem na primeira tela):** WhatsApp (11 95812-2711, com mensagem pronta) · LinkedIn.
- **Frase:** "Deus mandou a gente amar todo mundo. Sem distinção."
- **Passagem logo abaixo (no lugar da bio, com faixa amarela na lateral):** Mateus 22:37-39 (NVI) — "Jesus respondeu: 'Ame ao Senhor, o seu Deus, com todo o seu coração, com toda a sua alma e com todo o seu entendimento'. Este é o primeiro e maior mandamento. E o segundo é semelhante a ele: 'Ame ao seu próximo como a você mesmo'."
- **O projeto:** "O que eu vivo na igreja virou um projeto aberto para qualquer família, igreja ou escola." e dois cartões:
  - **Luz da Inclusão** — para pais, líderes e professores (autismo, TDAH, síndrome de Down); etiquetas Guias simples · Materiais grátis em PDF · Fé e inclusão; botões "Abrir o portal →" e "Seguir no Instagram" (@projetoluzdainclusao).
  - **Luz Kids** — para as crianças (histórias da Bíblia e atividades para todo mundo participar); faixinha colorida no topo; etiquetas Livrinhos · Atividades para imprimir · Histórias bíblicas; botão "Abrir o Luz Kids →".
- **Faixa amarela inclinada que corre:** Amar todo mundo · Inclusão · Jesus · Ministério infantil · Ninguém fica de fora · Para mim o viver é Cristo e o morrer é lucro (Filipenses 1:21, sem referência, a pedido do Pedro).
- **Servindo** (deslizar, só fotos com gente junto): `maoslevantadas.jpg` (sorrindo, jovens levantando a mão) · `palco.jpg` (palco visto da plateia) · `plateia.jpg` (pregando para jovens sentados).
- **Versículo principal:** Provérbios 22:6 (NVI) num cartão creme grande — "Instrua a criança segundo os objetivos que você tem para ela, e mesmo com o passar dos anos não se desviará deles." — com a nota "o versículo que eu carrego na pele".
- **Rodapé:** Pedro Henrique Crispim.

## Visual (cores do Luz da Inclusão)
| Uso | Cor |
|---|---|
| Fundo | noite `#0F1B4C` |
| Cartões, atalhos e cartão Luz da Inclusão | `#18265e` (ao passar o dedo `#1f2e6c`), bordas `#2a3a78` |
| Texto | creme `#FAF5EA`; texto secundário `#b7bdd6` |
| Destaque (botões "Abrir…", contorno do "Seguir no Instagram", faixa, ícones, faixa lateral da passagem) | amarelo `#FFC83D`, com texto tinta `#121633` |
| Cartão Luz Kids | azul `#1d3a8f`, faixinha no topo amarelo/vermelho/verde/azul |
| Número do versículo principal | azul `#2448B8` |

- Regra 60/30/10: azul-noite (60%), cartões e fotos (30%), amarelo só no que importa (10%).
- Sem laranja e sem fotos de camiseta laranja (o Pedro não gosta de laranja).
- Fontes no próprio site, em `fontes/`: Inter Display Black (títulos) e Inter (texto).
- Fotos comprimidas em `img/`: `topo.jpg` (capa, 960×1200, mostrada em proporção 4:4,2), as 3 de Servindo (720×900), `perfil.jpg` (usada nos dados do Google) e `compartilhar.jpg` (1200×630, imagem que aparece ao mandar o link no WhatsApp/Instagram).
- Movimento leve (entrada dos blocos, faixa que corre), desligado para quem pede menos movimento no celular.

## Busca no Google
- Dados estruturados (schema.org Person) ligando o nome ao Instagram, ao LinkedIn e ao projeto.

## Como funciona
- Página estática, sem JavaScript, com política de segurança (CSP) que só carrega arquivos do próprio site.
- Fica na pasta `pedro-crispim/` na raiz do repositório. O gerador (`gerador/gerar.mjs`, lista `PASTAS_COPIADAS`) copia essa pasta para `docs/` em toda atualização, junto com a `kids/`, e coloca a página no sitemap.

## Como mudar
- Texto, links ou versículos: editar `pedro-crispim/index.html` no GitHub e rodar o Run workflow.
- Trocar uma foto de Servindo: subir outra com o mesmo nome em `pedro-crispim/img/` (formato 4:5, 720×900).
- Trocar a capa: subir outra `topo.jpg` (960×1200) e, se quiser, refazer `compartilhar.jpg`.

## Histórico
- v4 (30/11/2026): fundo preto, selo @pedro_crispiim, seção "Já falei para", "Por aí".
- v6 (30/11/2026): cores do Luz da Inclusão; capa "mão erguida"; frase e bio novas; sem selo e sem "Já falei para"; "Por aí" virou "Momentos" com 7 fotos novas; faixa "Amar todo mundo".
- v7 (30/11/2026): atalhos WhatsApp/Instagram/LinkedIn logo abaixo do nome (capa um pouco mais baixa); botão do Luz Kids; cartões de Instagram e LinkedIn saíram da lista; seção "O que me move" com Mateus 22:37-39 e Filipenses 1:21; botão final de WhatsApp removido (o Pedro achou que divulgava demais).
- v8 (01/12/2026): "menos eu, mais projeto e mais Deus": a bio saiu e no lugar entrou Mateus 22:37-39; saiu o botão amarelo "Vamos conversar?"; atalhos só WhatsApp e LinkedIn; seção "O projeto" com cartões grandes do Luz da Inclusão (com "Seguir no Instagram") e do Luz Kids; "Momentos" virou "Servindo" com só 3 fotos com gente; saiu "O que me move"; Filipenses 1:21 entrou na faixa amarela.
