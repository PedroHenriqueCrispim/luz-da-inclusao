# Página pessoal — projetoluzdainclusao.com.br/pedro-crispim/

Link da bio do Instagram pessoal do Pedro (@pedro_crispiim). Criada em 30/11/2026 (versão 4: fundo preto com fotos em cores).

## O que tem (de cima para baixo)
- Foto no palco (em cores) com o nome grande, o selo @pedro_crispiim e as etiquetas Jovem cristão · Ministério infantil · Inclusão.
- Frase "Deus mandou a gente amar as pessoas. E Ele não faz distinção de ninguém." e a bio: líder do ministério de inclusão da igreja e criador do Projeto Luz da Inclusão. A foto de perfil fica no selo do topo.
- Botões: Vamos conversar? — palestras, ministrações ou só trocar uma ideia (WhatsApp 11 95812-2711, com mensagem pronta), Projeto Luz da Inclusão, Instagram do projeto, LinkedIn.
- "Já falei para": Crianças (na igreja), Adolescentes (na igreja), Escola (palestra).
- Faixa inclinada que corre: Amar gente · Inclusão · Jesus · Ministério infantil · Ninguém fica de fora.
- "Por aí": 7 fotos para deslizar.
- Provérbios 22:6 (NVI) num cartão branco.
- Botão final "Me chama no WhatsApp".

## Visual
- Fundo preto, textos e botões em branco e cinza; a cor vem só das fotos. Fora das cores do Luz da Inclusão, de propósito (pedido do Pedro).
- Fontes no próprio site, em `fontes/`: Inter Display Black (títulos) e Inter (texto).
- Fotos comprimidas em `img/`: `topo.jpg`, `perfil.jpg`, `f1` a `f7` (carrossel) e `compartilhar.jpg` (imagem que aparece ao mandar o link).
- Movimento leve (entrada dos blocos, faixa que corre), desligado para quem pede menos movimento no celular.

## Busca no Google
- A página tem dados estruturados (schema.org Person) ligando o nome ao Instagram, ao LinkedIn e ao projeto.

## Como funciona
- Página estática, sem JavaScript, com política de segurança (CSP) que só carrega arquivos do próprio site.
- Fica na pasta `pedro-crispim/` na raiz do repositório. O gerador (`gerador/gerar.mjs`, função `copiarArquivosAntigos`) copia essa pasta para `docs/` em toda atualização, junto com a `kids/`.

## Como mudar
- Texto ou links: editar `pedro-crispim/index.html` no GitHub e rodar o Run workflow.
- Trocar uma foto do carrossel: subir outra com o mesmo nome em `pedro-crispim/img/` (formato 4:5, até 720 px de largura).
