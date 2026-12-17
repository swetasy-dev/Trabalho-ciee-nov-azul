"""Gera os arquivos do deck (formato Slides do Claude) a partir das mesmas perguntas de gerar_kahoot.py.

Estética: card de papel claro sobre fundo quente, faixa vertical vermelha atravessando o card,
títulos geométricos em caixa alta, rótulos vermelhos espaçados, fios finos e numerais-marca-d'água.

Uso: python3 gerar_apresentacao.py <pasta_raiz>
Cria <pasta_raiz>/project/deck.json, deck.css e slides/*.html
"""
import html
import json
import sys
from pathlib import Path

from gerar_kahoot import CONCLUSAO, FONTE, PERGUNTAS, TITULO

e = html.escape
LETRAS = "ABCD"
FORMAS = {
    "red": '<svg viewBox="0 0 30 30" data-alt="decorative"><polygon points="15,3 28,27 2,27" fill="#F7EFE6"/></svg>',
    "blue": '<svg viewBox="0 0 30 30" data-alt="decorative"><polygon points="15,2 28,15 15,28 2,15" fill="#F7EFE6"/></svg>',
    "yellow": '<svg viewBox="0 0 30 30" data-alt="decorative"><circle cx="15" cy="15" r="13" fill="#F7EFE6"/></svg>',
    "green": '<svg viewBox="0 0 30 30" data-alt="decorative"><rect x="3" y="3" width="24" height="24" fill="#F7EFE6"/></svg>',
}
ORDEM4 = ["red", "blue", "yellow", "green"]
ORDEM2 = ["blue", "red"]

CSS = """
:root{--outer:#E2DDD5;--paper:#F5F2EC;--ink:#1F1A17;--soft:#5E564F;--red:#B23A28;--line:#D9D2C7;--on-red:#F7EFE6;--on-red-soft:#F0D3C8}
section{padding:0;background:var(--outer);color:var(--ink);font-family:'Inter',Arial,sans-serif}
p{margin:0;font-size:24px;line-height:1.45}
h1,h2,h3{margin:0;font-family:'Chakra Petch',Verdana,sans-serif;font-weight:700;color:var(--ink)}
.card{position:absolute;left:64px;top:64px;width:1792px;height:952px;background:var(--paper);border-radius:6px;box-shadow:0 40px 80px rgba(60,40,25,.16),0 2px 0 rgba(60,40,25,.05)}
.band{position:absolute;top:0;height:1080px;box-sizing:border-box;background:linear-gradient(180deg,#A5311F 0%,#C24A33 46%,#9E2E1D 100%);box-shadow:0 30px 70px rgba(110,30,15,.28);display:flex;flex-direction:column;color:var(--on-red)}
.band.q{left:760px;width:300px;padding:200px 40px 120px}
.band.c{left:1080px;width:300px;padding:200px 36px 120px}
.band.c .tag{letter-spacing:.06em}
.band p{color:var(--on-red)}
.band .big{font-family:'Chakra Petch',Verdana,sans-serif;font-size:160px;font-weight:700;line-height:.9;letter-spacing:-.02em}
.band .of{font-family:'Chakra Petch',Verdana,sans-serif;font-size:32px;font-weight:500;color:var(--on-red-soft);margin-top:12px}
.band .spacer{flex:1}
.band .tag{font-size:24px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--on-red-soft)}
.band .val{font-family:'Chakra Petch',Verdana,sans-serif;font-size:44px;font-weight:700;margin-top:6px}
.band .blk{font-size:24px;line-height:1.35;color:var(--on-red);margin-top:28px;padding-top:20px;border-top:1px solid rgba(247,239,230,.35)}
.head{position:absolute;left:64px;top:40px;width:1664px;height:48px;display:flex;align-items:center;justify-content:space-between}
.logo{font-family:'Chakra Petch',Verdana,sans-serif;font-size:28px;font-weight:700;letter-spacing:.04em}
.nav{display:flex;gap:40px}
.nav p{font-family:'Chakra Petch',Verdana,sans-serif;font-size:24px;font-weight:600;letter-spacing:.12em;color:var(--ink)}
.nav p.on{color:var(--red)}
.eyebrow{font-size:24px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--red)}
.colL{position:absolute;left:64px;top:136px;display:flex;flex-direction:column}
.q .colL,.colL.q{width:572px}
.colL.c{width:912px}
.colR{position:absolute;top:136px;display:flex;flex-direction:column}
.colR.q{left:1076px;width:652px}
.colR.c{left:1356px;width:372px}
.qtext{font-size:40px;line-height:1.15;font-weight:600;margin-top:24px}
.rule{height:1px;background:var(--line);margin:40px 0 32px}
.why .eyebrow{margin-bottom:16px}
.why .txt{font-size:24px;line-height:1.45;color:var(--soft)}
.why{transition:opacity .5s ease}
.why.fragment{opacity:0}
.why.fragment.visible{opacity:1}
.hint{font-size:24px;color:var(--soft);letter-spacing:.04em}
.hint{transition:opacity .3s ease}
.hint.fragment{opacity:1}
.hint.fragment.visible{opacity:0}
.opt{border-top:1px solid var(--line);border-left:6px solid transparent;padding:22px 0 22px 20px;display:flex;align-items:center;gap:24px;transition:opacity .45s ease,background-color .45s ease,border-color .45s ease}
.opt .tile{flex:0 0 64px;width:64px;height:64px;border-radius:6px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 18px rgba(60,40,25,.18)}
.opt .tile svg{width:30px;height:30px}
.tile.k-red{background:#C0392B}.tile.k-blue{background:#2F5D9E}.tile.k-yellow{background:#D19A1E}.tile.k-green{background:#3E7D2E}
.opt .otx{display:flex;flex-direction:column;gap:6px}
.timer{height:8px;margin-top:20px;background:rgba(247,239,230,.25);border-radius:4px;overflow:hidden}
.timer .fill{height:8px;background:var(--on-red);border-radius:4px;transform-origin:left center;animation:countdown 20s linear .8s forwards}
@keyframes countdown{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.opt:last-child{border-bottom:1px solid var(--line)}
.opt .lbl{font-size:24px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--red)}
.opt .ans{font-family:'Chakra Petch',Verdana,sans-serif;font-size:30px;line-height:1.2;font-weight:600}
.opt.fragment{opacity:1}
.opt.wrong.fragment.visible{opacity:.28}
.opt.right.fragment.visible{border-left-color:var(--red);background-color:#EDE4D9}
.pager{position:absolute;left:64px;top:860px;display:flex;gap:14px}
.pager x-shape{width:16px;height:16px}
.title{font-size:96px;line-height:1;text-transform:uppercase;letter-spacing:.01em}
.sub{font-size:32px;color:var(--red);margin-top:20px}
.h2{font-size:64px;line-height:1.05;margin-top:20px}
.lead{font-size:26px;line-height:1.5;color:var(--soft);margin-top:32px}
.pair{padding:22px 0;border-top:1px solid var(--line)}
.pair:first-child{border-top:none;padding-top:0}
.pair .eyebrow{font-size:24px}
.pair .v{font-family:'Chakra Petch',Verdana,sans-serif;font-size:30px;line-height:1.2;font-weight:700;text-transform:uppercase;margin-top:6px}
.pair .d{font-size:24px;line-height:1.4;color:var(--soft);margin-top:6px}
.desc{font-size:24px;line-height:1.5;color:var(--soft);margin-bottom:40px}
.next{display:flex;align-items:stretch;margin-top:72px;width:430px;background:#FBF9F5;box-shadow:0 18px 40px rgba(60,40,25,.12)}
.next .sq{width:120px;background:var(--red);display:flex;align-items:center;justify-content:center}
.next .sq p{font-family:'Chakra Petch',Verdana,sans-serif;font-size:44px;font-weight:700;color:var(--on-red)}
.next .tx{padding:24px 28px}
.next .v{font-family:'Chakra Petch',Verdana,sans-serif;font-size:28px;font-weight:700;text-transform:uppercase}
.mark{position:absolute;font-variant-numeric:lining-nums;font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;color:#E9E3D9;line-height:.8;white-space:nowrap;margin:0}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:0 48px;margin-top:40px}
.grid2 .pair{border-top:1px solid var(--line);padding:22px 0}
.cols5{position:absolute;left:64px;top:520px;width:1664px;display:grid;grid-template-columns:repeat(5,1fr)}
.pil{padding:0 28px;border-left:1px solid var(--line);box-sizing:border-box;display:flex;flex-direction:column;gap:12px}
.pil:first-child{border-left:none;padding-left:0}
.pil .n{font-variant-numeric:lining-nums;font-family:'Cormorant Garamond',Georgia,serif;font-size:88px;font-weight:600;line-height:.9;color:var(--red)}
.pil .v{font-family:'Chakra Petch',Verdana,sans-serif;font-size:28px;line-height:1.15;font-weight:700;text-transform:uppercase}
.pil .d{font-size:24px;line-height:1.4;color:var(--soft)}
.band.pil3{left:794px;width:333px;padding:0}
.quote{font-family:'Cormorant Garamond',Georgia,serif;font-size:40px;line-height:1.25;font-style:italic;color:var(--ink)}
.redcard{background:linear-gradient(180deg,#A5311F 0%,#C24A33 46%,#9E2E1D 100%)}
.redcard .eyebrow{color:var(--on-red-soft)}
.redcard .logo,.redcard .nav p{color:var(--on-red)}
.redcard .nav p.on{color:#FFD9C9}
.bigquote{position:absolute;left:64px;top:300px;width:1300px;font-family:'Cormorant Garamond',Georgia,serif;font-size:88px;line-height:1.08;font-style:italic;font-weight:600;color:var(--on-red)}
.foot{position:absolute;left:64px;top:872px;width:1664px;font-size:24px;color:var(--soft)}
@keyframes rise{from{opacity:0;transform:translateY(28px)}}
@keyframes slideL{from{opacity:0;transform:translateX(-36px)}}
@keyframes slideR{from{opacity:0;transform:translateX(40px)}}
@keyframes bandin{from{opacity:.4;transform:scaleY(.86)}}
@keyframes pop{from{opacity:0;transform:scale(.6) rotate(-12deg)}}
.band{transform-origin:center top;animation:bandin .7s cubic-bezier(.2,.8,.2,1) both}
.band .big{animation:rise .7s cubic-bezier(.2,.8,.2,1) .15s both}
.colL{animation:slideL .7s cubic-bezier(.2,.8,.2,1) .1s both}
.colR{animation:rise .6s cubic-bezier(.2,.8,.2,1) .2s both}
.colR.q{animation:none}
.colR.q .opt{animation:slideR .55s cubic-bezier(.2,.8,.2,1) both}
.colR.q .opt:nth-child(1){animation-delay:.25s}
.colR.q .opt:nth-child(2){animation-delay:.35s}
.colR.q .opt:nth-child(3){animation-delay:.45s}
.colR.q .opt:nth-child(4){animation-delay:.55s}
.mark{animation:rise 1s cubic-bezier(.2,.8,.2,1) .1s both}
.bigquote{animation:rise .9s cubic-bezier(.2,.8,.2,1) .15s both}
.cols5 .pil{animation:rise .5s ease-out both}
.cols5 .pil:nth-child(2){animation-delay:.08s}
.cols5 .pil:nth-child(3){animation-delay:.16s}
.cols5 .pil:nth-child(4){animation-delay:.24s}
.cols5 .pil:nth-child(5){animation-delay:.32s}
""".strip()

SECOES = ["INÍCIO", "PERGUNTAS", "FIM"]


def head(ativa):
    nav = "".join(f'<p class="{"on" if s == ativa else ""}">{s}</p>' for s in SECOES)
    return (f'<div class="head"><p class="logo">ENFRENTAMENTO</p>'
            f'<div class="nav">{nav}</div></div>')


def pair(eyebrow, valor, desc=None):
    d = f'<p class="d">{e(desc)}</p>' if desc else ""
    return f'<div class="pair"><p class="eyebrow">{e(eyebrow)}</p><p class="v">{e(valor)}</p>{d}</div>'


def sec(id_, card, depois, notas, card_cls="card", trans="fade"):
    return (f'<section id="{id_}" data-transition="{trans}">\n<div class="{card_cls}">\n{card}\n</div>\n'
            f'{depois}\n<aside>{e(notas)}</aside>\n</section>\n')


BLOCOS = []
for p in PERGUNTAS:
    if p[0] not in BLOCOS:
        BLOCOS.append(p[0])

INTRO_TRABALHO = ("O trabalho supre necessidades básicas, como alimentação e moradia, e dá acesso a lazer, "
                  "saúde, educação e bem-estar. Sem ele, surgem problemas financeiros, sociais e emocionais "
                  "que afetam a saúde física e mental.")
INTRO_MUNDO = ("O mundo do trabalho muda com a economia, as inovações e a tecnologia: o que parece estável "
               "hoje pode não ser amanhã. Por isso precisamos saber enfrentar o desemprego e onde buscar ajuda.")


def slides_fixos():
    s = {}
    n = len(PERGUNTAS)

    s["cover"] = sec("cover", f"""{head("INÍCIO")}
<div class="colL c">
<p class="eyebrow">Oficina · Saúde emocional e desemprego</p>
<h1 class="title" style="margin-top:28px">Estratégias de<br>enfrentamento</h1>
<p class="sub">Escolhas, cuidados e possibilidades</p>
<div class="next"><div class="sq"><p>{n}</p></div><div class="tx"><p class="eyebrow">Quiz</p><p class="v">Perguntas com resposta</p></div></div>
</div>
<div class="colR c">
<p class="desc">Um quiz para revisar como enfrentar o desemprego cuidando da saúde emocional, da qualidade de vida e usando a rede de apoio.</p>
{pair("Formato", "Quiz em sala")}
{pair("Blocos", f"{len(BLOCOS) - 1} temas")}
{pair("Base", "E-book Juventude e futuro")}
</div>""",
        '<div class="band c"><div class="spacer"></div><p class="tag">Oficina</p><p class="val">Quiz</p></div>',
        "Boas-vindas. Apresente o tema: hoje vamos testar, em formato de quiz, o que aprendemos sobre saúde emocional e desemprego.")

    s["introducao"] = sec("introducao", f"""{head("INÍCIO")}
<p class="mark" style="left:520px;top:520px;font-size:440px">01</p>
<div class="colL c">
<p class="eyebrow">Introdução · 01</p>
<h2 class="h2">Por que falar de desemprego<br>e saúde emocional?</h2>
<p class="lead" style="width:820px">{e(INTRO_MUNDO)}</p>
</div>
<div class="colR c">
{pair("O trabalho supre", "Alimentação e moradia")}
{pair("E dá acesso a", "Lazer, saúde, educação e bem-estar")}
{pair("Sem ele, surgem", "Problemas financeiros, sociais e emocionais")}
</div>""",
        '<div class="band c"><div class="spacer"></div><p class="tag">Introdução</p><p class="val">01</p></div>',
        INTRO_TRABALHO + " " + INTRO_MUNDO)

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
    s["estrutura"] = sec("estrutura", f"""{head("INÍCIO")}
<div class="colL c" style="width:620px">
<p class="eyebrow">Introdução · 02</p>
<h2 class="h2">A estrutura de<br>enfrentamento</h2>
</div>
<p class="lead" style="position:absolute;left:1110px;top:156px;width:600px;margin:0">Estratégias de enfrentamento são os recursos pessoais e sociais que mantêm a saúde física e mental diante do desemprego.</p>""",
        f'<div class="band pil3"></div>\n<div class="cols5" style="left:128px;top:584px">\n{chr(10).join(cols)}\n</div>',
        "Apresente os 5 pilares. Cada bloco do quiz aprofunda um deles.")

    itens = []
    for b in BLOCOS:
        qtd = sum(1 for p in PERGUNTAS if p[0] == b)
        if b[0].isdigit():
            num, nome = b.split(" ", 1)
            eb = f"Bloco {num.rstrip('.')} · {qtd} perg."
        else:
            nome, eb = b, f"Fechamento · {qtd} perg."
        itens.append(pair(eb, nome))
    s["como-funciona"] = sec("como-funciona", f"""{head("INÍCIO")}
<div class="colL c">
<p class="eyebrow">Introdução · 03</p>
<h2 class="h2">Como vai funcionar</h2>
<div class="grid2">
{chr(10).join(itens)}
</div>
</div>
<div class="colR c">
{pair("Perguntas", str(n))}
{pair("Tempo", "20 a 30 s", "A turma responde enquanto o tempo corre.")}
{pair("Revelação", "Um clique", "Mostra a alternativa certa e o porquê.")}
</div>""",
        '<div class="band c"><div class="spacer"></div><p class="tag">Introdução</p><p class="val">03</p></div>',
        "Explique as regras. Se usar o Kahoot de verdade, importe a planilha kahoot_importar.xlsx; este deck serve para conduzir e explicar as respostas.")

    s["desenvolvimento"] = sec("desenvolvimento", f"""{head("PERGUNTAS")}
<p class="mark" style="left:330px;top:300px;font-size:640px">{n}</p>
<div class="colL c" style="top:300px">
<p class="eyebrow">Desenvolvimento</p>
<h1 class="title" style="margin-top:28px">Valendo!</h1>
<p class="sub">{n} perguntas em {len(BLOCOS) - 1} blocos</p>
<p class="lead" style="width:760px">Do conceito de desemprego até a rede de apoio e a saúde mental.</p>
</div>
<div class="colR c" style="top:300px">
{pair("Comece por", "O que é desemprego")}
{pair("Termine em", "Saúde mental")}
</div>""",
        '<div class="band c"><div class="spacer"></div><p class="tag">Quiz</p><p class="val">Valendo</p></div>',
        "Início do quiz.", trans="magic")

    s["conclusao"] = sec("conclusao", f"""{head("FIM")}
<p class="eyebrow" style="position:absolute;left:64px;top:200px;width:800px">Conclusão · 01</p>
<p class="bigquote">Ficar desempregado não é fracasso: é uma oportunidade de recalcular a rota.</p>
<p class="foot" style="color:var(--on-red-soft)">Não atingir uma meta também não é: é hora de rever o plano.</p>""",
        "", CONCLUSAO[0], card_cls="card redcard")

    pontos = [
        ("01 · Conheça seus recursos", "Pontos fortes e fracos", "Habilidades que podem até virar renda extra."),
        ("02 · Cuide dos 5 setores", "Qualidade de vida", "Financeiro, físico, mental, social, lazer e cultura."),
        ("03 · Planeje", "Finanças e metas", "6 meses, 1 a 2 anos e 5 anos ou mais."),
        ("04 · Use a rede", "CAT, CRAS, UBS e mais", "Convivência, bancos de alimentos, Senai/Senac, escolas técnicas, EJA."),
    ]
    s["levar"] = sec("levar", f"""{head("FIM")}
<div class="colL c">
<p class="eyebrow">Conclusão · 02</p>
<h2 class="h2">O que levar daqui</h2>
<div class="grid2">
{chr(10).join(pair(a, b, c) for a, b, c in pontos)}
</div>
</div>
<div class="colR c">
<p class="eyebrow">Um profissional preparado</p>
<p class="quote" style="margin-top:20px">“Conhece seus pontos fortes e fracos e estabelece metas para a vida e a carreira, com um olhar no futuro.”</p>
</div>""",
        '<div class="band c"><div class="spacer"></div><p class="tag">Conclusão</p><p class="val">02</p></div>',
        " ".join(CONCLUSAO[1:]))

    s["fim"] = sec("fim", f"""{head("FIM")}
<div class="colL c">
<p class="eyebrow">Obrigado!</p>
<h1 class="title" style="margin-top:28px">Não espere<br>ficar parado</h1>
<p class="sub">Peça ajuda antes de se sentir paralisado(a)</p>
<p class="lead" style="width:820px">Quando os sentimentos ficarem intensos demais, procure um profissional e a sua rede de apoio. Você não está sozinho(a).</p>
</div>
<div class="colR c">
{pair("Saúde", "UBS")}
{pair("Assistência social", "CRAS")}
{pair("Trabalho e renda", "CAT")}
</div>
<p class="foot" style="width:900px">Fonte: e-book “Juventude e futuro” (CIEE).</p>""",
        '<div class="band c"><div class="spacer"></div><p class="tag">Conclusão</p><p class="val">Fim</p></div>',
        CONCLUSAO[2] + " " + CONCLUSAO[3])
    return s


def slide_pergunta(n, p):
    bloco, q, resp, certa, tempo, expl, pag = p
    sid = f"p{n:02d}"
    total = len(PERGUNTAS)
    opts = []
    for j, r in enumerate(resp, 1):
        tipo = "right" if j == certa else "wrong"
        cor = (ORDEM4 if len(resp) == 4 else ORDEM2)[j - 1]
        opts.append(f'<div class="opt {tipo} fragment" data-fragment-index="1">'
                    f'<div class="tile k-{cor}">{FORMAS[cor]}</div>'
                    f'<div class="otx"><p class="lbl">Alternativa {LETRAS[j-1]}</p><p class="ans">{e(r)}</p></div></div>')
    nome_bloco = bloco.split(" ", 1)[1] if bloco[0].isdigit() else bloco
    card = f"""{head("PERGUNTAS")}
<div class="colL q">
<p class="eyebrow">Pergunta {n:02d} / {total}</p>
<h2 class="qtext">{e(q)}</h2>
<div class="rule"></div>
<p class="hint fragment" data-fragment-index="1">Clique para revelar a resposta.</p>
<div class="why fragment" data-fragment-index="1">
<p class="eyebrow">Por que a {LETRAS[certa-1]} está certa</p>
<p class="txt">{e(expl)} (p. {pag})</p>
</div>
</div>
<div class="colR q">
{chr(10).join(opts)}
</div>"""
    band = (f'<div class="band q"><p class="big">{n:02d}</p><p class="of">de {total}</p>'
            f'<div class="spacer"></div><p class="tag">Tempo</p><p class="val">{tempo} s</p>'
            f'<div class="timer"><div class="fill" style="animation-duration:{tempo}s"></div></div>'
            f'<p class="blk">{e(nome_bloco)}</p></div>')
    certa_txt = f"{LETRAS[certa-1]}) {resp[certa-1]}"
    notas = f"Resposta certa: {certa_txt}. Por que: {expl} (e-book, p. {pag}). Tempo sugerido: {tempo} s."
    return sid, sec(sid, card, band, notas, trans="magic" if n < len(PERGUNTAS) else "fade")


def main(raiz: Path):
    proj = raiz / "project"
    (proj / "slides").mkdir(parents=True, exist_ok=True)
    todos = slides_fixos()
    perguntas = [slide_pergunta(n, p) for n, p in enumerate(PERGUNTAS, 1)]
    todos.update(dict(perguntas))
    ordem = (["cover", "introducao", "estrutura", "como-funciona", "desenvolvimento"]
             + [sid for sid, _ in perguntas] + ["conclusao", "levar", "fim"])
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
            "s2": {"description": f"Desenvolvimento: {len(PERGUNTAS)} perguntas com resposta e explicação", "start": "desenvolvimento"},
            "s3": {"description": "Conclusão: o que levar e onde buscar ajuda", "start": "conclusao"},
        },
        "faces": faces,
    })
    deck_path.write_text(json.dumps(deck, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"OK: {len(ordem)} slides em {proj}")


if __name__ == "__main__":
    main(Path(sys.argv[1]).resolve())
