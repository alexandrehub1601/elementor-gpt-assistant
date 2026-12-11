#!/usr/bin/env python3
"""Newsletters de dezembro (3 semanas): Trufas Sol, post "Deixa florescer", Natal, entrega no Rio e Ano Novo.
Uso: python3 cacau-cosmo/newsletters/dezembro.py -> dez-*.html e dezembro.zip"""
import zipfile
from gerar import (OUT, SITE, UP, NAVY, CREAM, PAPER, GOLD, BROWN, WINE, SERIF, SANS,
                   p, h2, botao, citacao, passos, produto, email)

TRUFA = SITE + "/produto/trufas-sol/"
CARD = UP + "/2026/12/cc-card-trufas-sol.png"
FOTO_ABERTA = UP + "/2026/12/trufas-sol-aberta.jpg"
FOTO_FECHADA = UP + "/2026/12/trufas-sol-fechada.jpg"
POST = SITE + "/blog/deixa-florescer/"
FOTO_POST = UP + "/2026/12/WhatsApp-Image-2026-12-09-at-13.41.12-1-e1796991004675.jpeg"
NATAL = "#5E1420"   # vinho de Natal, dentro da paleta


def trufa(cta="Quero as Trufas Sol", nota="Mínimo de 2 por pedido."):
    return produto(CARD, "Trufas Sol", "2 esferas · 55% cacau",
                   "Pequenas esferas douradas, finalizadas à mão no nosso ateliê no Rio. <strong>R$ 88</strong>.",
                   TRUFA, cta, nota)


def guirlanda(texto):
    """Faixa de Natal: estrelas douradas sobre vinho."""
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 26px"><tr>'
            f'<td style="background:{NATAL};border-radius:4px;padding:18px 16px;text-align:center">'
            f'<p style="margin:0 0 6px;font-family:{SANS};font-size:13px;letter-spacing:8px;color:{GOLD}">✦ ✧ ✦ ✧ ✦</p>'
            f'<p style="margin:0;font-family:{SERIF};font-style:italic;font-size:20px;color:{CREAM}">{texto}</p></td></tr></table>')


N = []

# ---- Semana 1 -------------------------------------------------------
N.append(("dez-s1a-trufas-sol", email(
    "Chegaram as Trufas Sol",
    "Pequenas esferas douradas, finalizadas à mão no nosso ateliê no Rio.",
    "Novidade · Ritual da Luz", "Chegaram as Trufas Sol.",
    p("Depois das barras, o Sol ganhou uma nova forma: duas pequenas esferas de chocolate 55% cacau, "
      "finalizadas à mão no nosso ateliê no Rio e guardadas numa caixa kraft com o selo do Sol.")
    + trufa()
    + citacao("The light is generous.")
    + h2("Como provar")
    + passos(["Abra a caixa com calma.", "Respire o aroma antes de provar.",
              "Deixe cada esfera derreter devagar, sem pressa.",
              "Fique com a intenção do Ritual da Luz: &ldquo;Que minha luz esteja a serviço da vida.&rdquo;"])
    + botao("Ver as Trufas Sol", TRUFA),
    imagem=(FOTO_ABERTA, "Caixa kraft aberta com duas trufas douradas", "#3a2108"), fundo_topo="#3a2108")))

N.append(("dez-s1b-deixa-florescer", email(
    "Deixa florescer: um projeto pelo cacau",
    "Cacau Cosmo e Emã Vena, juntos para plantar cacaueiros na floresta.",
    "Novo no Journal", "Deixa florescer.",
    p("O chocolate nasce na floresta. A gente quer devolver a floresta ao chocolate.")
    + p("No novo texto do Journal, contamos por que o cacau é uma árvore de sombra, como plantar cacau pode ser plantar floresta "
        "e como nasceu o nosso projeto com o <strong>Emã Vena</strong>, o espaço de Tuata Yawanawá, para levar cacaueiros de volta à mata.")
    + citacao("Cada barra, um cacaueiro.")
    + p("Quando você escolhe um chocolate Cacau Cosmo, ajuda esse plantio a sair do papel. "
        "Vamos contar cada etapa no Journal e aqui no Círculo, da muda à primeira flor.")
    + botao("Ler no Journal", POST),
    imagem=(FOTO_POST, "Projeto Deixa florescer, Cacau Cosmo e Emã Vena"))))

# ---- Semana 2 -------------------------------------------------------
N.append(("dez-s2a-natal-trufas", email(
    "Um Natal com luz: Trufas Sol",
    "O presente pequeno que diz muito: duas esferas douradas numa caixa com o selo do Sol.",
    "Natal no Cosmo", "Um Natal com luz.",
    guirlanda("Para presentear quem ilumina o seu ano.")
    + p("Tem presente que cabe na palma da mão e ainda assim diz muito. As Trufas Sol chegam numa caixa kraft com o selo do Sol: "
        "duas esferas douradas, finalizadas à mão, para abrir com calma na noite de Natal.")
    + trufa("Presentear")
    + p("Uma ideia: coloque uma caixa ao lado de cada prato na ceia. Um pequeno ritual de luz para cada pessoa à mesa.")
    + citacao("&ldquo;Que minha luz esteja a serviço da vida.&rdquo;"),
    imagem=(FOTO_FECHADA, "Caixa de Trufas Sol fechada, com o selo do Sol", "#3a2108"), fundo_topo=NATAL)))

N.append(("dez-s2b-rio-chega-a-tempo", email(
    "Mora no Rio? Seu pedido chega antes do Natal",
    "Para endereços no Rio de Janeiro, ainda dá tempo de receber antes do dia 25.",
    "Natal no Rio", "Mora no Rio? Ainda dá tempo.",
    guirlanda("Do nosso ateliê no Rio para a sua ceia.")
    + p("Como fazemos tudo no nosso ateliê no Rio de Janeiro, quem mora na cidade recebe mais rápido. "
        "Para o seu pedido chegar antes do Natal, é só comprar até <strong>[dia de dezembro]</strong>.")
    + passos(["Escolha as Trufas Sol ou as barras na loja.",
              "No carrinho, informe seu CEP para ver o prazo e o valor da entrega.",
              "Finalize até <strong>[dia de dezembro]</strong> e pronto: chega a tempo da ceia."])
    + trufa("Garantir as minhas")
    + botao("Ir para a loja", SITE + "/loja/"),
    imagem=(UP + "/2026/11/cc-home-barra.jpg", "Barra de chocolate Cacau Cosmo com relevo do logo", "#2a1a3a"), fundo_topo=NATAL)))

# ---- Semana 3 -------------------------------------------------------
N.append(("dez-s3a-feliz-natal", email(
    "Feliz Natal, do nosso céu para o seu",
    "Um desejo de Natal da Cacau Cosmo.",
    "Feliz Natal", "Feliz Natal.",
    guirlanda("Que a sua noite seja doce, lenta e cheia de presença.")
    + p("Este ano, o Círculo nasceu, o cacau ganhou nomes de astros e começamos a plantar floresta. "
        "Nada disso existiria sem você aqui, provando com calma e dividindo com quem ama.")
    + p("Que o seu Natal tenha mesa cheia, conversa boa e tempo de sobra. O tempo é ingrediente, também nas festas.")
    + citacao("Do nosso céu para o seu: Feliz Natal.")
    + p("Com carinho, de todo o Cosmo."),
    imagem=(FOTO_ABERTA, "Caixa kraft aberta com duas trufas douradas", "#3a2108"), fundo_topo=NATAL)))

N.append(("dez-s3b-feliz-ano-novo", email(
    "Feliz Ano Novo: que o seu tempo floresça",
    "Um desejo para o ano que chega e um pequeno ritual para a virada.",
    "Feliz Ano Novo", "Que o seu tempo floresça.",
    p("Obrigada por fazer parte do Círculo neste primeiro ano. Que o próximo venha com raízes profundas, ciclos inteiros e muita luz.")
    + h2("Um ritual para a virada")
    + passos(["Separe um pedaço de chocolate e um momento só seu.",
              "Pense numa palavra para o ano que chega.",
              "Deixe o chocolate derreter devagar enquanto essa palavra se assenta.",
              "Escreva a sua intenção e guarde onde possa ver."])
    + citacao("&ldquo;Que minhas raízes cresçam profundas.&rdquo;<br>&ldquo;Sou inteira em todas as minhas fases.&rdquo;<br>"
              "&ldquo;Que minha luz esteja a serviço da vida.&rdquo;")
    + p("No ano novo tem lote novo, mais histórias do Universo e os primeiros cacaueiros do Deixa florescer. A gente se vê por lá.")
    + botao("Ver o Universo", SITE + "/universo/")
    + p("Feliz Ano Novo."),
    imagem=(UP + "/2026/11/cc-home-founder.jpg", "Nicole Buffara segurando um fruto de cacau junto ao tronco de uma árvore"))))

if __name__ == "__main__":
    with zipfile.ZipFile(OUT / "dezembro.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for nome, html in N:
            f = OUT / f"{nome}.html"
            f.write_text(html, encoding="utf-8"); z.write(f, f.name); print("ok", f.name)
