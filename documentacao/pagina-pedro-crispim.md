# Página pessoal — projetoluzdainclusao.com.br/pedro-crispim/

Link da bio do Instagram pessoal do Pedro (@pedro_crispiim). Criada em 30/11/2026.
Versão atual: **v6 (30/11/2026)** — cores do Luz da Inclusão, capa "mão erguida", 7 fotos em Momentos.

## O que tem (de cima para baixo)
- **Capa:** foto do Pedro pregando no palco azul, de camiseta branca e mão erguida, com o nome grande "Pedro Crispim" e as etiquetas Jovem cristão · Ministério infantil · Inclusão.
- **Frase:** "Deus mandou a gente amar todo mundo. Sem distinção."
- **Bio:** "Sou líder do ministério de inclusão da minha igreja e criei o Projeto Luz da Inclusão, para que ninguém fique de fora. Já preguei para crianças e adolescentes e dei palestra em escola."
- **Botões:**
  - Vamos conversar? — palestras, ministrações ou só trocar uma ideia (WhatsApp 11 95812-2711, com mensagem pronta). Botão amarelo.
  - Projeto Luz da Inclusão — conteúdos e materiais grátis.
  - Instagram do projeto — @projetoluzdainclusao.
  - LinkedIn — engenharia de software e dados.
- **Faixa amarela inclinada que corre:** Amar todo mundo · Inclusão · Jesus · Ministério infantil · Ninguém fica de fora.
- **Momentos** (deslizar para o lado), nesta ordem:
  1. `maoslevantadas.jpg` — sorrindo, com jovens levantando a mão
  2. `palco.jpg` — no palco, visto da plateia
  3. `acampamento.jpg` — acampamento, de moletom
  4. `explicando.jpg` — de perto, explicando com as mãos
  5. `jesus33.jpg` — de costas, camiseta "Jesus C. 33" (preto e branco)
  6. `maos.jpg` — no púlpito, de lado
  7. `plateia.jpg` — pregando, com jovens sentados na frente
- **Versículo:** Provérbios 22:6 (NVI) num cartão creme — "Instrua a criança segundo os objetivos que você tem para ela, e mesmo com o passar dos anos não se desviará deles." — com a nota "o versículo que eu carrego na pele".
- **Botão final:** "Me chama no WhatsApp" (amarelo).
- **Rodapé:** Pedro Henrique Crispim.

## Visual (cores do Luz da Inclusão)
| Uso | Cor |
|---|---|
| Fundo | noite `#0F1B4C` |
| Cartões | `#18265e` (ao passar o dedo `#1f2e6c`), bordas `#2a3a78` |
| Texto | creme `#FAF5EA`; texto secundário `#b7bdd6` |
| Destaque (botões WhatsApp e faixa) | amarelo `#FFC83D`, com texto tinta `#121633` |
| Número do versículo | azul `#2448B8` |

- Regra 60/30/10: azul-noite (60%), cartões e fotos (30%), amarelo só no que importa (10%).
- Sem laranja e sem fotos de camiseta laranja (o Pedro não gosta de laranja).
- Fontes no próprio site, em `fontes/`: Inter Display Black (títulos) e Inter (texto).
- Fotos comprimidas em `img/`: `topo.jpg` (capa, 960×1200), as 7 de Momentos (720×900), `perfil.jpg` (usada nos dados do Google) e `compartilhar.jpg` (1200×630, imagem que aparece ao mandar o link no WhatsApp/Instagram).
- Movimento leve (entrada dos blocos, faixa que corre), desligado para quem pede menos movimento no celular.

## Busca no Google
- Dados estruturados (schema.org Person) ligando o nome ao Instagram, ao LinkedIn e ao projeto.

## Como funciona
- Página estática, sem JavaScript, com política de segurança (CSP) que só carrega arquivos do próprio site.
- Fica na pasta `pedro-crispim/` na raiz do repositório. O gerador (`gerador/gerar.mjs`, lista `PASTAS_COPIADAS`) copia essa pasta para `docs/` em toda atualização, junto com a `kids/`, e coloca a página no sitemap.

## Como mudar
- Texto ou links: editar `pedro-crispim/index.html` no GitHub e rodar o Run workflow.
- Trocar uma foto de Momentos: subir outra com o mesmo nome em `pedro-crispim/img/` (formato 4:5, 720×900).
- Trocar a capa: subir outra `topo.jpg` (formato 4:5, 960×1200) e, se quiser, refazer `compartilhar.jpg`.

## Histórico
- v4 (30/11/2026): fundo preto, selo @pedro_crispiim, seção "Já falei para", "Por aí".
- v6 (30/11/2026): cores do Luz da Inclusão; capa "mão erguida"; frase e bio novas; sem selo e sem "Já falei para"; "Por aí" virou "Momentos" com 7 fotos novas; faixa "Amar todo mundo".
