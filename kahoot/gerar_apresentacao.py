"""Gera os arquivos do deck (formato Slides do Claude) a partir das mesmas perguntas de gerar_kahoot.py.

Estética: card de papel claro sobre fundo quente, faixa vertical vermelha atravessando o card,
imagem em moldura sobre a faixa, títulos geométricos em caixa alta e rótulos vermelhos espaçados.
Cada pergunta tem dois slides: a pergunta com as alternativas (estilo Kahoot) e a resposta com o porquê.

Uso: python3 gerar_apresentacao.py <pasta_raiz>
Cria <pasta_raiz>/project/deck.json, deck.css e slides/*.html
"""
import html
import json
import sys
from pathlib import Path

from gerar_kahoot import CONCLUSAO, PERGUNTAS, SELECIONADAS, TODAS_PERGUNTAS

e = html.escape

# Ilustrações recortadas do próprio e-book e enviadas como assets do deck.
IMG = {
    "fila": ("/_blob/a7b20cc81f5e8197d0a449c810c80394", "Fila de pessoas e robôs com pastas na mão esperando diante de uma porta de entrevista de emprego"),
    "habilidades": ("/_blob/1f65b401ad49b23a34da6de8855756a9", "Jovem com uma lâmpada acesa atrás da cabeça, cercado de lápis, engrenagem, paleta de pintura e notas musicais"),
    "ideias": ("/_blob/6f0afd7aab0f667626119061bd413008", "Desenhos de ideias: lâmpadas, engrenagens, cérebro, peças de quebra-cabeça e as palavras Idea, Eureka e Got idea"),
    "bemestar": ("/_blob/558215c74016a12f7323d6847896653a", "Menino sorridente com coração na camiseta, cercado de ícones de maçã, corrida, halter e batimento cardíaco"),
    "financas": ("/_blob/e9c887cbedfce0377ddbfea7ca53b09d", "Homem sentado no chão entre papéis, diante de um gráfico com uma seta quebrada apontando para baixo e símbolos de dinheiro"),
    "ideia_caixa": ("/_blob/d297f946f2e895ae651f02160f379f1e", "Mão saindo de uma caixa aberta segurando uma lâmpada brilhante"),
    "ansiedade": ("/_blob/e6118e98ed5a0c8f4be37095776f1af4", "Jovem de braços cruzados, preocupada, com pensamentos embaralhados e pontos de interrogação acima da cabeça"),
    "dinheiro": ("/_blob/b4789d488f6e5ecb585ff5c407062783", "Bloco de papel com o desenho de uma lâmpada com cifrão, ao lado de lápis e caneta amarelos"),
    "plano": ("/_blob/e360561d85804c7ed09478024a1e7c44", "Homem sorrindo e aplaudindo diante de um quadro-negro com a palavra Plan e setas desenhadas"),
    "rede": ("/_blob/dfdaa9307b84970f717864ec84f2dfc4", "Mãos segurando um globo cercado por bonecos de papel coloridos de mãos dadas"),
}
IMG_TODAS = ["fila", "fila", "fila", "financas", "financas", "ansiedade",
                "habilidades", "habilidades", "ideias", "ideias",
                "bemestar", "rede", "bemestar",
                "financas", "dinheiro", "ideia_caixa",
                "plano", "plano", "plano", "ideia_caixa",
                "rede", "rede", "rede", "rede", "rede",
                "ansiedade", "ansiedade", "ansiedade",
                "ideia_caixa"]
assert len(IMG_TODAS) == len(TODAS_PERGUNTAS)
IMG_PERGUNTA = [IMG_TODAS[i - 1] for i in SELECIONADAS]

FORMAS = {
    "red": '<polygon points="15,3 28,27 2,27"/>',
    "blue": '<polygon points="15,2 28,15 15,28 2,15"/>',
    "yellow": '<circle cx="15" cy="15" r="13"/>',
    "green": '<rect x="3" y="3" width="24" height="24"/>',
}
NOME_FORMA = {"red": "triângulo vermelho", "blue": "losango azul", "yellow": "círculo amarelo", "green": "quadrado verde"}
ORDEM4 = ["red", "blue", "yellow", "green"]
ORDEM2 = ["blue", "red"]

CSS = """
:root{--outer:#E2DDD5;--paper:#F5F2EC;--ink:#1F1A17;--soft:#5E564F;--red:#B23A28;--line:#D9D2C7;--on-red:#F7EFE6;--on-red-soft:#F0D3C8;--k-red:#C0392B;--k-blue:#2F5D9E;--k-yellow:#D19A1E;--k-green:#3E7D2E}
section{padding:0;background:var(--outer);color:var(--ink);font-family:'Inter',Arial,sans-serif}
p{margin:0;font-size:24px;line-height:1.45}
h1,h2,h3{margin:0;font-family:'Chakra Petch',Verdana,sans-serif;font-weight:700;color:var(--ink)}
.card{position:absolute;left:64px;top:64px;width:1792px;height:952px;background:var(--paper);border-radius:6px;box-shadow:0 40px 80px rgba(60,40,25,.16),0 2px 0 rgba(60,40,25,.05)}
.logo{position:absolute;left:64px;top:44px;width:600px;font-family:'Chakra Petch',Verdana,sans-serif;font-size:28px;font-weight:700;letter-spacing:.04em}
.band{position:absolute;top:0;left:1400px;width:300px;height:1080px;box-sizing:border-box;padding:0 40px 104px;background:linear-gradient(180deg,#A5311F 0%,#C24A33 46%,#9E2E1D 100%);box-shadow:0 30px 70px rgba(110,30,15,.28);display:flex;flex-direction:column;justify-content:flex-end;color:var(--on-red)}
.band p{color:var(--on-red)}
.band .tag{font-size:24px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--on-red-soft)}
.band .val{font-family:'Chakra Petch',Verdana,sans-serif;font-size:56px;font-weight:700;line-height:1.05;margin-top:8px}
.band .blk{font-size:24px;line-height:1.35;margin-top:24px;padding-top:18px;border-top:1px solid rgba(247,239,230,.35)}
.timer{height:10px;margin-top:20px;background:rgba(247,239,230,.25);border-radius:5px;overflow:hidden}
.timer .fill{height:10px;background:var(--on-red);border-radius:5px;transform-origin:left center;animation:countdown 20s linear .9s forwards}
.frame{position:absolute;left:1300px;top:184px;width:492px;height:492px;box-sizing:border-box;padding:18px;background:#FBF9F5;border-radius:4px;box-shadow:0 30px 60px rgba(40,20,10,.28)}
.frame img{width:456px;height:456px;object-fit:contain;display:block}
.frame.photo img{object-fit:cover}
.main{position:absolute;left:64px;top:136px;width:1112px;height:760px;display:flex;flex-direction:column}
.eyebrow{font-size:24px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--red)}
.qtext{font-size:56px;line-height:1.12;font-weight:600;margin-top:24px}
.spacer{flex:1}
.tiles{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.tile{border-radius:8px;padding:24px 28px;box-sizing:border-box;display:flex;align-items:center;gap:22px;color:var(--on-red);box-shadow:0 10px 22px rgba(60,40,25,.14)}
.tile .ico{flex:0 0 56px;width:56px;height:56px;border-radius:6px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center}
.tile .ico svg{width:30px;height:30px;fill:#F7EFE6}
.tile p{font-family:'Chakra Petch',Verdana,sans-serif;font-size:34px;line-height:1.2;font-weight:600;color:var(--on-red)}
.tile.red{background:var(--k-red)}.tile.blue{background:var(--k-blue)}.tile.green{background:var(--k-green)}
.tile.yellow{background:var(--k-yellow)}
.tile.yellow p{color:var(--ink)}
.tile.yellow .ico{background:rgba(31,26,23,.12)}
.tile.yellow .ico svg{fill:var(--ink)}
.tiles .tile{min-height:150px}
.tiles.two .tile{min-height:170px}
.tiles.mini .tile{min-height:0}
.band .val.huge{font-size:140px;line-height:.9}
.ctx{font-size:28px;line-height:1.35;color:var(--soft);margin-top:16px}
.tile.big{margin-top:36px;padding:28px 32px}
.tile.big p{font-size:38px}
.tile.big .ico{flex-basis:72px;width:72px;height:72px}
.tile.big .ico svg{width:38px;height:38px}
.why{margin-top:44px;padding-top:28px;border-top:1px solid var(--line)}
.why .txt{font-size:28px;line-height:1.45;color:var(--ink);margin-top:14px}
.why .pg{font-size:24px;color:var(--soft);margin-top:10px}
.title{font-size:96px;line-height:1;text-transform:uppercase;letter-spacing:.01em;margin-top:28px}
.sub{font-size:34px;color:var(--red);margin-top:22px}
.h2{font-size:64px;line-height:1.05;margin-top:22px}
.lead{font-size:28px;line-height:1.5;color:var(--soft);margin-top:28px}
.row3{display:grid;grid-template-columns:repeat(3,1fr);gap:0}
.row3 .pair{padding:0 28px;border-left:1px solid var(--line)}
.row3 .pair:first-child{padding-left:0;border-left:none}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:0 48px}
.grid2 .pair{padding:24px 0;border-top:1px solid var(--line)}
.pair .v{font-family:'Chakra Petch',Verdana,sans-serif;font-size:32px;line-height:1.15;font-weight:700;text-transform:uppercase;margin-top:8px}
.pair .d{font-size:24px;line-height:1.4;color:var(--soft);margin-top:8px}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.step{background:#FBF9F5;border-radius:6px;padding:28px;box-sizing:border-box;box-shadow:0 12px 30px rgba(60,40,25,.08)}
.step .n{font-family:'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums;font-size:80px;font-weight:600;line-height:.9;color:var(--red)}
.step .v{font-family:'Chakra Petch',Verdana,sans-serif;font-size:30px;line-height:1.15;font-weight:700;margin-top:12px}
.step .d{font-size:24px;line-height:1.4;color:var(--soft);margin-top:8px}
.tiles.mini .tile{padding:16px 20px}
.tiles.mini .tile p{font-size:26px}
.tiles.mini .tile .ico{flex-basis:44px;width:44px;height:44px}
.tiles.mini .tile .ico svg{width:24px;height:24px}
.cols5{position:absolute;left:128px;top:584px;width:1664px;display:grid;grid-template-columns:repeat(5,1fr)}
.pil{padding:0 28px;border-left:1px solid var(--line);box-sizing:border-box;display:flex;flex-direction:column;gap:12px}
.pil:first-child{border-left:none;padding-left:0}
.pil .n{font-family:'Cormorant Garamond',Georgia,serif;font-variant-numeric:lining-nums;font-size:88px;font-weight:600;line-height:.9;color:var(--red)}
.pil .v{font-family:'Chakra Petch',Verdana,sans-serif;font-size:28px;line-height:1.15;font-weight:700;text-transform:uppercase}
.pil .d{font-size:24px;line-height:1.4;color:var(--soft)}
.band.pil3{left:794px;width:333px;padding:0}
.redcard{background:linear-gradient(180deg,#A5311F 0%,#C24A33 46%,#9E2E1D 100%)}
.redcard .logo{color:var(--on-red)}
.bigquote{position:absolute;left:64px;top:300px;width:1400px;font-family:'Cormorant Garamond',Georgia,serif;font-size:88px;line-height:1.08;font-style:italic;font-weight:600;color:var(--on-red)}
.foot{position:absolute;left:64px;top:880px;width:1100px;font-size:24px;color:var(--soft)}
@keyframes countdown{from{transform:scaleX(1)}to{transform:scaleX(0)}}
@keyframes rise{from{opacity:0;transform:translateY(28px)}}
@keyframes slideL{from{opacity:0;transform:translateX(-40px)}}
@keyframes framein{from{opacity:0;transform:translateY(40px) rotate(-3deg)}}
@keyframes bandin{from{opacity:.3;transform:scaleY(.85)}}
@keyframes pop{from{opacity:0;transform:scale(.86)}}
.band{transform-origin:center top;animation:bandin .7s cubic-bezier(.2,.8,.2,1) both}
.frame{animation:framein .8s cubic-bezier(.2,.8,.2,1) .15s both}
.main{animation:slideL .7s cubic-bezier(.2,.8,.2,1) .05s both}
.tiles .tile{animation:pop .5s cubic-bezier(.3,1.4,.5,1) both}
.tiles .tile:nth-child(1){animation-delay:.35s}
.tiles .tile:nth-child(2){animation-delay:.45s}
.tiles .tile:nth-child(3){animation-delay:.55s}
.tiles .tile:nth-child(4){animation-delay:.65s}
.tile.big{animation:pop .6s cubic-bezier(.3,1.4,.5,1) .25s both}
.why{animation:rise .6s cubic-bezier(.2,.8,.2,1) .55s both}
.steps .step{animation:rise .55s cubic-bezier(.2,.8,.2,1) both}
.steps .step:nth-child(2){animation-delay:.1s}
.steps .step:nth-child(3){animation-delay:.2s}
.cols5 .pil{animation:rise .5s ease-out both}
.cols5 .pil:nth-child(2){animation-delay:.08s}
.cols5 .pil:nth-child(3){animation-delay:.16s}
.cols5 .pil:nth-child(4){animation-delay:.24s}
.cols5 .pil:nth-child(5){animation-delay:.32s}
.bigquote{animation:rise .9s cubic-bezier(.2,.8,.2,1) .15s both}
""".strip()


def sec(id_, card, depois, notas, card_cls="card", trans="fade"):
    return (f'<section id="{id_}" data-transition="{trans}">\n<div class="{card_cls}">\n'
            f'<p class="logo">ENFRENTAMENTO</p>\n{card}\n</div>\n{depois}\n<aside>{e(notas)}</aside>\n</section>\n')


def frame(chave):
    src, alt = IMG[chave]
    foto = " photo" if chave in ("dinheiro", "plano", "rede") else ""
    return f'<div class="frame{foto}"><img src="{src}" alt="{e(alt)}"></div>'


def band(tag, val, extra="", huge=False):
    cls = "val huge" if huge else "val"
    return f'<div class="band"><p class="tag">{e(tag)}</p><p class="{cls}">{e(val)}</p>{extra}</div>'


def tile(cor, texto, cls=""):
    return (f'<div class="tile {cor}{cls}"><div class="ico"><svg viewBox="0 0 30 30" data-alt="decorative">'
            f'{FORMAS[cor].replace("/>", f' fill="{"#1F1A17" if cor == "yellow" else "#F7EFE6"}"/>')}</svg></div><p>{e(texto)}</p></div>')


def pair(eyebrow, valor, desc=None):
    d = f'<p class="d">{e(desc)}</p>' if desc else ""
    return f'<div class="pair"><p class="eyebrow">{e(eyebrow)}</p><p class="v">{e(valor)}</p>{d}</div>'


BLOCOS = []
for p in PERGUNTAS:
    if p[0] not in BLOCOS:
        BLOCOS.append(p[0])

INTRO_TRABALHO = ("O trabalho supre necessidades básicas, como alimentação e moradia, e dá acesso a lazer, "
                  "saúde, educação e bem-estar. Sem ele, surgem problemas financeiros, sociais e emocionais "
                  "que afetam a saúde física e mental.")
INTRO_MUNDO = ("O mundo do trabalho muda com a economia, as inovações e a tecnologia: o que parece estável "
               "hoje pode não ser amanhã.")


def slides_fixos():
    s = {}
    n = len(PERGUNTAS)
    nb = len(BLOCOS) - 1

    s["cover"] = sec("cover", f"""<div class="main">
<p class="eyebrow">Oficina · Saúde emocional e desemprego</p>
<h1 class="title">Estratégias de<br>enfrentamento</h1>
<p class="sub">Escolhas, cuidados e possibilidades</p>
<div class="spacer"></div>
<div class="row3">
{pair("Formato", "Quiz em sala")}
{pair("Perguntas", f"{n} em {nb} blocos")}
{pair("Base", "E-book Juventude e futuro")}
</div>
</div>""", band("Oficina", "Quiz") + "\n" + frame("ideia_caixa"),
        "Boas-vindas. Apresente o tema: hoje vamos testar, em formato de quiz, o que aprendemos sobre saúde emocional e desemprego.")

    s["introducao"] = sec("introducao", f"""<div class="main">
<p class="eyebrow">Introdução · 01</p>
<h2 class="h2">Por que falar de desemprego<br>e saúde emocional?</h2>
<p class="lead" style="width:1000px">{e(INTRO_MUNDO)}</p>
<div class="spacer"></div>
<div class="row3">
{pair("O trabalho supre", "Alimentação e moradia")}
{pair("E dá acesso a", "Lazer, saúde e educação")}
{pair("Sem ele, surgem", "Problemas financeiros e emocionais")}
</div>
</div>""", band("Introdução", "01") + "\n" + frame("fila"), INTRO_TRABALHO + " " + INTRO_MUNDO)

    pilares = [
        ("Recursos pessoais", "Conhecer suas habilidades técnicas, humanas e conceituais."),
        ("Qualidade de vida", "Cuidar da saúde financeira, física, mental, social e do lazer."),
        ("Plano financeiro", "Cortar despesas, renegociar dívidas e buscar renda extra."),
        ("Vida e carreira", "Metas de curto, médio e longo prazo, sempre revisadas."),
        ("Rede de apoio", "Serviços públicos e comunitários e ajuda profissional."),
    ]
    cols = []
    for i, (t, d) in enumerate(pilares, 1):
        estilo = ' style="border-left:none"' if i in (3, 4) else ""
        cor = ' style="color:var(--on-red)"' if i == 3 else ""
        cor_d = ' style="color:var(--on-red-soft)"' if i == 3 else ""
        cols.append(f'<div class="pil"{estilo}><p class="n"{cor}>0{i}</p><p class="v"{cor}>{e(t)}</p>'
                    f'<p class="d"{cor_d}>{e(d)}</p></div>')
    s["estrutura"] = sec("estrutura", """<div class="main" style="width:640px;height:300px">
<p class="eyebrow">Introdução · 02</p>
<h2 class="h2">A estrutura de<br>enfrentamento</h2>
</div>
<p class="lead" style="position:absolute;left:1110px;top:156px;width:600px;margin:0">Estratégias de enfrentamento são os recursos pessoais e sociais que mantêm a saúde física e mental diante do desemprego.</p>""",
        f'<div class="band pil3"></div>\n<div class="cols5">\n{chr(10).join(cols)}\n</div>',
        "Apresente os 5 pilares. Cada bloco do quiz aprofunda um deles.")

    passos = [("1", "Leia a pergunta", "Ela aparece com as alternativas coloridas."),
              ("2", "Responda", "A turma escolhe a cor certa em 20 a 30 s."),
              ("3", "Veja o porquê", "O slide seguinte mostra a certa e explica.")]
    s["como-funciona"] = sec("como-funciona", f"""<div class="main">
<p class="eyebrow">Introdução · 03</p>
<h2 class="h2">Como vai funcionar</h2>
<div class="steps" style="margin-top:44px">
{chr(10).join(f'<div class="step"><p class="n">{a}</p><p class="v">{e(b)}</p><p class="d">{e(c)}</p></div>' for a, b, c in passos)}
</div>
<div class="spacer"></div>
<p class="eyebrow" style="margin-bottom:16px">Cada cor e forma é uma alternativa</p>
<div class="tiles mini">
{tile("red", "Triângulo")}
{tile("blue", "Losango")}
{tile("yellow", "Círculo")}
{tile("green", "Quadrado")}
</div>
</div>""", band("Perguntas", str(n)) + "\n" + frame("ideias"),
        "Explique as regras. Se usar o Kahoot de verdade, importe a planilha kahoot_importar.xlsx; este deck conduz a aula e explica as respostas.")

    s["desenvolvimento"] = sec("desenvolvimento", f"""<div class="main">
<div class="spacer"></div>
<p class="eyebrow">Desenvolvimento</p>
<h1 class="title">Valendo!</h1>
<p class="sub">{n} perguntas em {nb} blocos</p>
<p class="lead" style="width:900px">Do conceito de desemprego até a rede de apoio e a saúde mental.</p>
<div class="spacer"></div>
</div>""", band("Quiz", "Começa") + "\n" + frame("plano"), "Início do quiz.")

    s["conclusao"] = sec("conclusao", """<p class="eyebrow" style="position:absolute;left:64px;top:200px;width:800px;color:var(--on-red-soft)">Conclusão · 01</p>
<p class="bigquote">Ficar desempregado não é fracasso: é uma oportunidade de recalcular a rota.</p>
<p class="foot" style="color:var(--on-red-soft)">Não atingir uma meta também não é: é hora de rever o plano.</p>""",
        "", CONCLUSAO[0], card_cls="card redcard")

    pontos = [
        ("01 · Recursos", "Pontos fortes e fracos", "Habilidades que podem até virar renda extra."),
        ("02 · Qualidade de vida", "Cuide dos 5 setores", "Financeiro, físico, mental, social, lazer e cultura."),
        ("03 · Planejamento", "Finanças e metas", "6 meses, 1 a 2 anos e 5 anos ou mais."),
        ("04 · Rede de apoio", "CAT, CRAS, UBS e mais", "Convivência, bancos de alimentos, Senai/Senac, EJA."),
    ]
    s["levar"] = sec("levar", f"""<div class="main">
<p class="eyebrow">Conclusão · 02</p>
<h2 class="h2">O que levar daqui</h2>
<div class="spacer"></div>
<div class="grid2">
{chr(10).join(pair(a, b, c) for a, b, c in pontos)}
</div>
</div>""", band("Conclusão", "02") + "\n" + frame("bemestar"), " ".join(CONCLUSAO[1:]))

    s["fim"] = sec("fim", f"""<div class="main">
<p class="eyebrow">Obrigado!</p>
<h1 class="title">Não espere<br>ficar parado</h1>
<p class="sub">Peça ajuda antes de se sentir paralisado(a)</p>
<div class="spacer"></div>
<div class="row3">
{pair("Saúde", "UBS")}
{pair("Assistência social", "CRAS")}
{pair("Trabalho e renda", "CAT")}
</div>
<p class="foot" style="position:static;margin-top:40px;width:auto">Fonte e imagens: e-book “Juventude e futuro” (CIEE / Freepik).</p>
</div>""", band("Conclusão", "Fim") + "\n" + frame("rede"), CONCLUSAO[2] + " " + CONCLUSAO[3])
    return s


def slides_pergunta(n, p):
    bloco, q, resp, certa, tempo, expl, pag = p
    total = len(PERGUNTAS)
    nome_bloco = bloco.split(" ", 1)[1] if bloco[0].isdigit() else bloco
    cores = ORDEM4 if len(resp) == 4 else ORDEM2
    img = IMG_PERGUNTA[n - 1]
    letra = "ABCD"[certa - 1]
    cor_certa = cores[certa - 1]

    tiles = "\n".join(tile(c, r) for c, r in zip(cores, resp))
    two = " two" if len(resp) == 2 else ""
    perg = sec(f"p{n:02d}", f"""<div class="main">
<p class="eyebrow">Pergunta {n:02d} de {total} · {e(nome_bloco)}</p>
<h2 class="qtext">{e(q)}</h2>
<div class="spacer"></div>
<div class="tiles{two}">
{tiles}
</div>
</div>""",
        band("Tempo", f"{tempo} s", f'<div class="timer"><div class="fill" style="animation-duration:{tempo}s"></div></div>'
             f'<p class="blk">{e(nome_bloco)}</p>') + "\n" + frame(img),
        f"Leia a pergunta e as alternativas. Tempo: {tempo} s. A resposta aparece no próximo slide.",
        trans="magic")

    resp_slide = sec(f"r{n:02d}", f"""<div class="main">
<p class="eyebrow">Resposta · Pergunta {n:02d}</p>
<p class="ctx">{e(q)}</p>
{tile(cor_certa, resp[certa - 1], " big")}
<div class="why">
<p class="eyebrow">Por que está certa</p>
<p class="txt">{e(expl)}</p>
<p class="pg">E-book, página {pag}</p>
</div>
</div>""",
        band("Resposta", letra, f'<p class="blk">{e(NOME_FORMA[cor_certa].capitalize())}</p>', huge=True) + "\n" + frame(img),
        f"Resposta certa: {letra}) {resp[certa - 1]} ({NOME_FORMA[cor_certa]}). Por que: {expl} (e-book, p. {pag}).",
        trans="push" if n < total else "fade")
    return [(f"p{n:02d}", perg), (f"r{n:02d}", resp_slide)]


def main(raiz: Path):
    proj = raiz / "project"
    (proj / "slides").mkdir(parents=True, exist_ok=True)
    todos = slides_fixos()
    pares = []
    for n, p in enumerate(PERGUNTAS, 1):
        pares += slides_pergunta(n, p)
    todos.update(dict(pares))
    ordem = (["cover", "introducao", "estrutura", "como-funciona", "desenvolvimento"]
             + [sid for sid, _ in pares] + ["conclusao", "levar", "fim"])
    assert set(ordem) == set(todos)
    for sid, conteudo in todos.items():
        (proj / "slides" / f"{sid}.html").write_text(conteudo, encoding="utf-8")
    (proj / "deck.css").write_text(CSS + "\n", encoding="utf-8")
    faces = {
        "chakra-petch": {"family": "Chakra Petch", "href": "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;500;600;700&display=swap"},
        "inter": {"family": "Inter", "href": "https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap"},
        "cormorant-garamond": {"family": "Cormorant Garamond", "href": "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;1,600&display=swap"},
    }
    deck_path = proj / "deck.json"
    deck = json.loads(deck_path.read_text(encoding="utf-8")) if deck_path.exists() else {
        "v": 5, "createdOnFiles": {"v": 1, "at": "2026-12-17T19:00:45Z"}, "lists": "css",
        "format": {"v": 1, "shared": ["project/deck.css"]}, "designSystems": []}
    deck.update({
        "title": "Kahoot – Estratégias de enfrentamento do desemprego",
        "order": ordem,
        "cover": "cover",
        "sections": {
            "s1": {"description": "Introdução: por que o tema importa, os 5 pilares e as regras", "start": "cover"},
            "s2": {"description": f"Desenvolvimento: {len(PERGUNTAS)} perguntas, cada uma seguida da resposta e do porquê", "start": "desenvolvimento"},
            "s3": {"description": "Conclusão: o que levar e onde buscar ajuda", "start": "conclusao"},
        },
        "faces": faces,
    })
    deck_path.write_text(json.dumps(deck, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"OK: {len(ordem)} slides em {proj}")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
