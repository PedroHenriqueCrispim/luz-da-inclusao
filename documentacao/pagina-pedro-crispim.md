# Página pessoal — projetoluzdainclusao.com.br/pedro-crispim/

Link da bio do Instagram pessoal do Pedro (@pedro_crispiim). Criada em 30/11/2026.
Versão atual: **v7 (30/11/2026)** — atalhos no topo, botão do Luz Kids, 3 versículos.

## O que tem (de cima para baixo)
- **Capa:** foto do Pedro pregando no palco azul, de camiseta branca e mão erguida, com o nome grande "Pedro Crispim" e as etiquetas Jovem cristão · Ministério infantil · Inclusão.
- **Atalhos (3 quadrados lado a lado, aparecem na primeira tela):** WhatsApp · Instagram (leva ao @projetoluzdainclusao) · LinkedIn.
- **Frase:** "Deus mandou a gente amar todo mundo. Sem distinção."
- **Bio:** "Sou líder do ministério de inclusão da minha igreja e criei o Projeto Luz da Inclusão, para que ninguém fique de fora. Já preguei para crianças e adolescentes e dei palestra em escola."
- **Botões:**
  - Vamos conversar? — palestras, ministrações ou só trocar uma ideia (WhatsApp 11 95812-2711, com mensagem pronta). Botão amarelo.
  - Projeto Luz da Inclusão — conteúdos e materiais grátis.
  - Luz Kids — histórias e atividades para crianças (projetoluzdainclusao.com.br/kids/).
- **Faixa amarela inclinada que corre:** Amar todo mundo · Inclusão · Jesus · Ministério infantil · Ninguém fica de fora.
- **Momentos** (deslizar para o lado), nesta ordem:
  1. `maoslevantadas.jpg` — sorrindo, com jovens levantando a mão
  2. `palco.jpg` — no palco, visto da plateia
  3. `acampamento.jpg` — acampamento, de moletom
  4. `explicando.jpg` — de perto, explicando com as mãos
  5. `jesus33.jpg` — de costas, camiseta "Jesus C. 33" (preto e branco)
  6. `maos.jpg` — no púlpito, de lado
  7. `plateia.jpg` — pregando, com jovens sentados na frente
- **Versículo principal:** Provérbios 22:6 (NVI) num cartão creme grande — "Instrua a criança segundo os objetivos que você tem para ela, e mesmo com o passar dos anos não se desviará deles." — com a nota "o versículo que eu carrego na pele".
- **"O que me move"** (dois cartões azuis com faixa amarela na lateral, um embaixo do outro):
  - Mateus 22:37-39 (NVI): "Jesus respondeu: 'Ame ao Senhor, o seu Deus, com todo o seu coração, com toda a sua alma e com todo o seu entendimento'. Este é o primeiro e maior mandamento. E o segundo é semelhante a ele: 'Ame ao seu próximo como a você mesmo'."
  - Filipenses 1:21 (NVI): "Porque para mim o viver é Cristo e o morrer é lucro."
- **Rodapé:** Pedro Henrique Crispim.

## Visual (cores do Luz da Inclusão)
| Uso | Cor |
|---|---|
| Fundo | noite `#0F1B4C` |
| Cartões e atalhos | `#18265e` (ao passar o dedo `#1f2e6c`), bordas `#2a3a78` |
| Texto | creme `#FAF5EA`; texto secundário `#b7bdd6` |
| Destaque (botão "Vamos conversar?", faixa, ícones dos atalhos, faixa lateral e referência dos versículos) | amarelo `#FFC83D`, com texto tinta `#121633` |
| Número do versículo principal | azul `#2448B8` |

- Regra 60/30/10: azul-noite (60%), cartões e fotos (30%), amarelo só no que importa (10%).
- Sem laranja e sem fotos de camiseta laranja (o Pedro não gosta de laranja).
- Fontes no próprio site, em `fontes/`: Inter Display Black (títulos) e Inter (texto).
- Fotos comprimidas em `img/`: `topo.jpg` (capa, 960×1200, mostrada em proporção 4:4,2), as 7 de Momentos (720×900), `perfil.jpg` (usada nos dados do Google) e `compartilhar.jpg` (1200×630, imagem que aparece ao mandar o link no WhatsApp/Instagram).
- Movimento leve (entrada dos blocos, faixa que corre), desligado para quem pede menos movimento no celular.

## Busca no Google
- Dados estruturados (schema.org Person) ligando o nome ao Instagram, ao LinkedIn e ao projeto.

## Como funciona
- Página estática, sem JavaScript, com política de segurança (CSP) que só carrega arquivos do próprio site.
- Fica na pasta `pedro-crispim/` na raiz do repositório. O gerador (`gerador/gerar.mjs`, lista `PASTAS_COPIADAS`) copia essa pasta para `docs/` em toda atualização, junto com a `kids/`, e coloca a página no sitemap.

## Como mudar
- Texto, links ou versículos: editar `pedro-crispim/index.html` no GitHub e rodar o Run workflow.
- Trocar uma foto de Momentos: subir outra com o mesmo nome em `pedro-crispim/img/` (formato 4:5, 720×900).
- Trocar a capa: subir outra `topo.jpg` (960×1200) e, se quiser, refazer `compartilhar.jpg`.

## Histórico
- v4 (30/11/2026): fundo preto, selo @pedro_crispiim, seção "Já falei para", "Por aí".
- v6 (30/11/2026): cores do Luz da Inclusão; capa "mão erguida"; frase e bio novas; sem selo e sem "Já falei para"; "Por aí" virou "Momentos" com 7 fotos novas; faixa "Amar todo mundo".
- v7 (30/11/2026): atalhos WhatsApp/Instagram/LinkedIn logo abaixo do nome (capa um pouco mais baixa); botão do Luz Kids; cartões de Instagram e LinkedIn saíram da lista; seção "O que me move" com Mateus 22:37-39 e Filipenses 1:21; botão final de WhatsApp removido (o Pedro achou que divulgava demais).
