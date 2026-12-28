"""
Miniaturas das capas dos PDFs para a página "Materiais para imprimir" (/links/materiais/) e para o portal.

Lê extras/links/materiais.json e grava a 1a página de cada PDF em extras/links/capas/<nome>.webp, com 240 px de
largura: a capa aparece com 72 px no celular e 88 px no computador, e 240 px deixam a miniatura nítida até em tela
de 3x (iPhone).
Só refaz a miniatura quando o PDF é mais novo que ela (ou quando ela tem outra largura), e apaga as que não estão
mais na lista.
Os PDFs que nunca têm capa (CAPA_ESPERA e CAPA_NEUTRA do montar-links.mjs: os de texto bíblico e o Luz Kids)
chegam pela entrada, numa lista JSON {"sem_capa": [...]}: esses PDFs nem são abertos, não ganham miniatura, e a
miniatura que tiver sobrado de antes é apagada sem abrir. Sem essa lista, o script não roda.

Quem roda: o gerador/montar-links.mjs, sozinho (dois cliques no atualizar-materiais.bat).
Precisa de Python com PyMuPDF e Pillow:  pip install pymupdf pillow
Se faltar, o montar-links.mjs avisa e os cartões sem capa ficam com a folha neutra (nada quebra).
"""
import json
import os
import sys

import pymupdf
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LISTA = os.path.join(RAIZ, 'extras', 'links', 'materiais.json')
PASTA = os.path.join(RAIZ, 'extras', 'links', 'capas')
LARGURA = 240


def nome_capa(arquivo):
    """/kids/livrinho-b01.pdf -> kids--livrinho-b01.webp ; /rotina-visual.pdf -> rotina-visual.webp"""
    return arquivo.lstrip('/').replace('/', '--')[:-4] + '.webp'


def largura_de(caminho):
    try:
        with Image.open(caminho) as imagem:
            return imagem.width
    except OSError:
        return 0


def ler_sem_capa():
    """Os PDFs que nunca têm capa, na lista que o montar-links.mjs manda pela entrada. Sem a lista, para."""
    texto = '' if sys.stdin is None or sys.stdin.isatty() else sys.stdin.read()
    try:
        pedido = json.loads(texto) if texto.strip() else None
    except ValueError:
        pedido = None
    lista = pedido.get('sem_capa') if isinstance(pedido, dict) else None
    if not isinstance(lista, list) or not all(isinstance(a, str) for a in lista):
        raise RuntimeError('rode pelo gerador/montar-links.mjs: ele diz quais PDFs nunca têm capa (esses nem são abertos)')
    return set(lista)


def gerar(arquivos, sem_capa, pasta, largura):
    """Grava a capa de cada PDF da lista em pasta/, menos os de sem_capa (esses nem são abertos).
    Devolve (feitas, iguais, apagadas, apagadas sem abrir de PDF que nunca tem capa)."""
    os.makedirs(pasta, exist_ok=True)
    feitas, iguais, quero = 0, 0, set()
    nunca = {nome_capa(a) for a in sem_capa if a.endswith('.pdf')}
    for arquivo in arquivos:
        if arquivo in sem_capa:
            continue  # nunca tem capa: nem abre o PDF
        pdf = os.path.join(RAIZ, arquivo.lstrip('/'))
        if not arquivo.endswith('.pdf') or not os.path.isfile(pdf):
            continue  # o montar-links.mjs já avisa de PDF que não existe
        nome = nome_capa(arquivo)
        quero.add(nome)
        destino = os.path.join(pasta, nome)
        if (os.path.isfile(destino) and os.path.getmtime(destino) >= os.path.getmtime(pdf)
                and largura_de(destino) == largura):
            iguais += 1
            continue
        pagina = pymupdf.open(pdf)[0]
        zoom = (largura * 2) / pagina.rect.width
        pix = pagina.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
        imagem = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
        altura = round(largura * pix.height / pix.width)
        imagem.resize((largura, altura), Image.LANCZOS).save(destino, 'WEBP', quality=78, method=6)
        feitas += 1
    sobras = sorted(n for n in os.listdir(pasta) if n.endswith('.webp') and n not in quero)
    for n in sobras:
        os.remove(os.path.join(pasta, n))  # apagar não abre a imagem
    return feitas, iguais, len(sobras), [n for n in sobras if n in nunca]


def principal():
    sem_capa = ler_sem_capa()
    with open(LISTA, encoding='utf-8') as f:
        dados = json.load(f)
    feitas, iguais, apagadas, sem_abrir = gerar([m.get('arquivo', '') for m in dados['materiais']], sem_capa, PASTA, LARGURA)
    print(f'Capas: {feitas} nova(s), {iguais} sem mudança, {apagadas} apagada(s).')
    if sem_abrir:
        print(f'Apagadas sem abrir ({len(sem_abrir)}), de PDF que nunca tem capa: ' + ', '.join(sem_abrir))


if __name__ == '__main__':
    try:
        principal()
    except Exception as erro:  # o montar-links.mjs mostra o aviso e segue com a folha neutra
        print('Não deu para gerar as capas: ' + str(erro), file=sys.stderr)
        sys.exit(1)
