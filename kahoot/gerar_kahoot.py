"""Gera o Kahoot "Estratégias de enfrentamento do desemprego" a partir do e-book
CIEE "Juventude e futuro: escolhas, cuidados e possibilidades".

Saídas (nesta mesma pasta):
  - kahoot_importar.xlsx  -> planilha no formato do template de importação do Kahoot
  - roteiro_kahoot.docx   -> roteiro com introdução, desenvolvimento (perguntas + explicações) e conclusão
  - roteiro_kahoot.md     -> o mesmo roteiro em texto
"""
from pathlib import Path

from docx import Document
from docx.shared import Pt, RGBColor
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

AQUI = Path(__file__).resolve().parent
TITULO = "Estratégias de enfrentamento do desemprego"
FONTE = "E-book CIEE Jovem Aprendiz – Juventude e futuro: escolhas, cuidados e possibilidades"

INTRODUCAO = [
    "Bem-vindos e bem-vindas! Hoje vamos testar o que aprendemos sobre saúde emocional e desemprego.",
    "O trabalho supre necessidades básicas (alimentação, moradia) e nos dá acesso a lazer, saúde, "
    "educação e bem-estar. Sem ele, podem surgir problemas financeiros, sociais e emocionais.",
    "Estratégias de enfrentamento são os recursos pessoais e sociais que usamos para manter a saúde "
    "física e mental diante do desemprego: conhecer nossas habilidades, cuidar da qualidade de vida, "
    "planejar as finanças, traçar um plano de vida e carreira e usar a rede de apoio.",
    "O quiz segue a ordem do e-book: 1) o que é desemprego; 2) recursos pessoais; 3) qualidade de vida; "
    "4) plano financeiro; 5) plano de vida e carreira; 6) rede de apoio social; 7) saúde mental; e a conclusão.",
]

CONCLUSAO = [
    "O desemprego afeta a saúde financeira, física, mental e social, mas não é sinal de fracasso: "
    "é uma oportunidade de rever o caminho e recalcular a rota.",
    "A estrutura de enfrentamento tem pilares que se complementam: conhecer as próprias habilidades, "
    "cuidar dos 5 setores da qualidade de vida, montar um plano financeiro, traçar metas de curto, "
    "médio e longo prazo e procurar a rede de apoio (CAT, CRAS, UBS, centros de convivência, bancos de "
    "alimentos, ONGs, Senai/Senac, escolas técnicas e EJA).",
    "Quando os sentimentos ficarem intensos a ponto de paralisar, não espere: procure ajuda profissional "
    "na UBS ou na rede de saúde.",
    "Um profissional preparado conhece seus pontos fortes e fracos, define metas e encara os desafios "
    "com um olhar no futuro, mantendo a qualidade de vida e a saúde mental equilibradas.",
]

# Cada pergunta: (bloco, enunciado, [respostas], índice_correto (1-4), tempo_s, explicação, página do e-book)
TODAS_PERGUNTAS = [
    # 1. O que é desemprego
    ("1. O que é desemprego",
     "Segundo o IBGE, quem é considerado desempregado?",
     ["Quem tem 14+ anos, não trabalha e procura ou quer trabalho",
      "Todo jovem que estuda e não trabalha",
      "Quem cuida da casa e não procura emprego",
      "Qualquer pessoa sem carteira assinada"],
     1, 30,
     "O IBGE (2023) considera desempregadas as pessoas acima de 14 anos que não estão trabalhando, mas "
     "estão tentando ou gostariam de encontrar um trabalho. Quem só estuda ou cuida da casa e não procura "
     "trabalho NÃO entra nessa conta.", 5),
    ("1. O que é desemprego",
     "Desemprego temporário causado por demissão ou mudança de carreira é do tipo:",
     ["Estrutural", "Friccional", "Cíclico", "Conjuntural"],
     2, 20,
     "Pelo quadro de Pochmann (2021), o desemprego friccional é temporário e acontece por demissão ou "
     "mudança de carreira — é o 'intervalo' entre um emprego e outro.", 6),
    ("1. O que é desemprego",
     "Caixas de supermercado substituídos pelo autoatendimento são exemplo de desemprego:",
     ["Conjuntural", "Friccional", "Estrutural", "Cíclico"],
     3, 20,
     "O desemprego estrutural vem do desenvolvimento tecnológico: a mão de obra é substituída por máquinas, "
     "como aconteceu com os cortadores de cana-de-açúcar e os caixas de supermercado.", 6),
    ("1. O que é desemprego",
     "Empresas fecham porque um produto (ex.: carro) deixa de ser consumido. Que tipo de desemprego é?",
     ["Cíclico", "Estrutural", "Friccional", "Conjuntural"],
     1, 20,
     "O desemprego cíclico acontece por problemas econômicos que fecham empresas porque cai a necessidade "
     "de um produto que deixa de ser consumido — o exemplo do e-book é o carro.", 6),
    ("1. O que é desemprego",
     "A falência de uma empresa por desvio de dinheiro gera qual tipo de desemprego?",
     ["Cíclico", "Conjuntural", "Friccional", "Estrutural"],
     2, 20,
     "O desemprego conjuntural se dá por um acontecimento específico, como a falência de uma empresa por "
     "desvio de dinheiro. Ele não depende da economia toda nem da tecnologia.", 6),
    ("1. O que é desemprego",
     "Verdadeiro ou falso: o desemprego prolongado é fator de risco para a saúde física, mental e financeira.",
     ["Verdadeiro", "Falso"],
     1, 20,
     "Verdadeiro. Quando dura muito, o desemprego pode afetar a autoestima, a capacidade de regular emoções "
     "e de achar saídas, causando problemas como depressão e ansiedade.", 7),

    # 2. Recursos pessoais
    ("2. Recursos pessoais (habilidades)",
     "Segundo Katz (1974), saber cozinhar é uma habilidade:",
     ["Humana", "Conceitual", "Técnica", "Financeira"],
     3, 20,
     "Habilidade técnica é 'saber fazer algo' — o exemplo dado no e-book é justamente cozinhar.", 8),
    ("2. Recursos pessoais (habilidades)",
     "Saber se relacionar e trabalhar bem em grupo é uma habilidade:",
     ["Técnica", "Humana", "Conceitual", "Operacional"],
     2, 20,
     "Habilidade humana é saber se relacionar com as pessoas; o exemplo do e-book é trabalhar em grupo.", 8),
    ("2. Recursos pessoais (habilidades)",
     "Conectar ideias para resolver um problema é uma habilidade:",
     ["Conceitual", "Técnica", "Humana", "Manual"],
     1, 20,
     "Habilidade conceitual é a capacidade de estabelecer conexões entre ideias, por exemplo para resolver "
     "um problema.", 8),
    ("2. Recursos pessoais (habilidades)",
     "Qual dica o e-book dá para descobrir uma habilidade sua?",
     ["Esperar um chefe apontar",
      "Pedir a alguém próximo que diga o que você faz bem",
      "Fazer só o que dá dinheiro",
      "Copiar as habilidades de um amigo"],
     2, 20,
     "Habilidade é algo observável, que as pessoas ao redor reconhecem. Por isso a dica é pedir a alguém da "
     "sua convivência que diga o que você faz bem. Outra dica: pense em algo que você faz tão bem que "
     "alguém pagaria por isso — pode virar renda extra.", 8),

    # 3. Qualidade de vida
    ("3. Qualidade de vida",
     "Como a OMS define qualidade de vida?",
     ["Ter um salário alto",
      "A percepção que cada pessoa tem do seu modo de viver",
      "Não ter nenhuma doença",
      "Morar em uma cidade grande"],
     2, 30,
     "Para a OMS, qualidade de vida é a percepção que cada pessoa tem do seu modo de viver: saúde, bem-estar "
     "físico, mental e emocional, relações sociais e familiares, moradia, água, esgoto e outras condições.", 9),
    ("3. Qualidade de vida",
     "'Criar uma rede de pessoas e locais que possam ajudar' faz parte de qual setor da qualidade de vida?",
     ["Saúde financeira", "Saúde física", "Saúde social", "Lazer e cultura"],
     3, 20,
     "Os 5 setores são: saúde financeira (controlar gastos), física (alimentação, sono, exercício), mental "
     "(bem-estar e ajuda profissional), social (rede de pessoas e locais de apoio) e lazer e cultura. A rede "
     "de apoio é a saúde social.", 11),
    ("3. Qualidade de vida",
     "Verdadeiro ou falso: cuidar da qualidade de vida sempre exige muito dinheiro.",
     ["Verdadeiro", "Falso"],
     2, 20,
     "Falso. Há parques, academias ao ar livre, caminhadas, Lian Gong, bibliotecas, centros de convivência, "
     "shows e exposições gratuitos, além de atividades em casa como ler, ouvir música ou conversar com um "
     "amigo.", 11),

    # 4. Plano financeiro
    ("4. Plano financeiro",
     "Ao ficar desempregado, qual é o maior desafio apontado pelo e-book?",
     ["Comprar roupas novas para entrevistas",
      "Ajustar a vida à nova realidade financeira",
      "Esconder a situação da família",
      "Gastar logo o dinheiro da rescisão"],
     2, 20,
     "O maior desafio é ajustar a vida à nova realidade financeira, com um plano que ajude a cortar despesas "
     "ou renegociar dívidas. Sem planejamento, o valor recebido no fim do contrato pode acabar antes de surgir "
     "um novo emprego.", 11),
    ("4. Plano financeiro",
     "Qual destas é uma forma citada no e-book de reduzir gastos com alimentos?",
     ["Comer fora todos os dias",
      "Comprar só marcas famosas",
      "Cadastrar-se em bancos de alimentos",
      "Comprar frutas fora da época"],
     3, 20,
     "O e-book cita trocar por marcas mais baratas, comprar alimentos típicos da época e cadastrar-se em "
     "bancos de alimentos.", 13),
    ("4. Plano financeiro",
     "Para o e-book, empreender é:",
     ["Só abrir uma empresa própria",
      "Também investir no próprio desenvolvimento",
      "Algo só para quem já tem dinheiro",
      "Desistir de procurar emprego"],
     2, 20,
     "Empreendedorismo não é só abrir um negócio: você pode empreender na própria vida, fazendo cursos "
     "(muitos são gratuitos) e aperfeiçoando habilidades para conseguir um emprego melhor.", 13),

    # 5. Plano de vida e carreira
    ("5. Plano de vida e carreira",
     "Qual é o primeiro passo para criar um plano de vida e carreira?",
     ["Pedir dinheiro emprestado",
      "Definir um objetivo pessoal e um financeiro",
      "Mandar currículo para todas as vagas",
      "Esperar a crise passar"],
     2, 20,
     "O plano é um roteiro para alcançar um objetivo. O primeiro passo é criar um objetivo pessoal (o que quer "
     "conquistar) e financeiro (quanto quer ganhar); depois, traçar os passos para chegar lá.", 15),
    ("5. Plano de vida e carreira",
     "Metas de MÉDIO prazo são as que queremos atingir em:",
     ["Até 6 meses", "12 a 24 meses", "60 meses ou mais", "Uma semana"],
     2, 20,
     "Curto prazo = 6 meses (ex.: fazer currículo, curso rápido); médio prazo = 12 a 24 meses (ex.: concluir "
     "um curso, fazer uma viagem); longo prazo = 60 meses ou mais (ex.: comprar um bem durável).", 16),
    ("5. Plano de vida e carreira",
     "Quando o plano de vida e carreira deve ser reavaliado?",
     ["Nunca, depois de pronto",
      "Só quando conseguir emprego",
      "Todo ano ou quando houver mudança importante",
      "A cada 10 anos"],
     3, 20,
     "O plano deve ser reavaliado anualmente ou sempre que houver uma mudança significativa na vida — ele "
     "pode ser refeito sempre que for preciso recalcular a rota.", 15),
    ("5. Plano de vida e carreira",
     "Verdadeiro ou falso: não atingir uma meta é sinal de fracasso.",
     ["Verdadeiro", "Falso"],
     2, 20,
     "Falso. Não atingir uma meta, assim como ficar desempregado, é uma oportunidade de rever o que foi "
     "importante e o que atrapalhou, para reformular o plano.", 16),

    # 6. Rede de apoio social
    ("6. Rede de apoio social e comunitária",
     "Onde conseguir orientação sobre seguro-desemprego, capacitação e vagas de emprego?",
     ["CAT – Centro de Atendimento ao Trabalhador", "UBS", "Banco de alimentos", "EJA"],
     1, 20,
     "O CAT faz a ponte entre empregado e empregador e oferece capacitação, orientação para o "
     "seguro-desemprego e divulgação de vagas.", 18),
    ("6. Rede de apoio social e comunitária",
     "Porta de entrada da assistência social, que inscreve no CadÚnico e no Bolsa Família:",
     ["CAT", "CRAS", "Escola técnica", "Centro de Convivência"],
     2, 20,
     "O CRAS (Centro de Referência de Assistência Social) fica nos bairros, protege as famílias com "
     "benefícios sociais e fortalecimento de vínculos e faz a inscrição em programas como CadÚnico e Bolsa "
     "Família.", 18),
    ("6. Rede de apoio social e comunitária",
     "O 'posto de saúde', que oferece grupos de caminhada e consultas, é a:",
     ["UBS – Unidade Básica de Saúde", "CRAS", "CAT", "ONG"],
     1, 20,
     "A Unidade Básica de Saúde fica perto das residências, oferece atenção básica à saúde e atividades de "
     "promoção à saúde, como grupos de caminhada, atividades físicas e consultas.", 18),
    ("6. Rede de apoio social e comunitária",
     "Quem parou de estudar e precisa retomar os estudos pode procurar:",
     ["Banco de alimentos", "EJA – Educação de Jovens e Adultos", "CAT", "Centro de Convivência"],
     2, 20,
     "A EJA é a modalidade de ensino para jovens e adultos que pararam de estudar na educação formal e "
     "precisam retomar os estudos.", 19),
    ("6. Rede de apoio social e comunitária",
     "Senai e Senac são exemplos de:",
     ["Bancos de alimentos",
      "Educação profissional de interesse público",
      "Centros de Referência de Assistência Social",
      "Unidades Básicas de Saúde"],
     2, 20,
     "Senai e Senac são instituições de educação profissional privadas de interesse público: oferecem cursos "
     "de formação e qualificação e têm programas de gratuidade com bolsas de estudo.", 18),

    # 7. Saúde mental
    ("7. Saúde mental e desemprego",
     "No desemprego, o que significa 'autopunição'?",
     ["Procurar emprego todos os dias",
      "Deixar de fazer o que gosta por se sentir culpado",
      "Pedir ajuda a um profissional",
      "Fazer um plano financeiro"],
     2, 20,
     "O desemprego pode causar choque, tristeza, culpa, autodesvalorização e raiva, que levam à autopunição: "
     "deixar de fazer as coisas de que gosta por sentir-se culpado por perder o emprego.", 19),
    ("7. Saúde mental e desemprego",
     "Segundo o e-book, a raiva pode aparecer de forma disfarçada como:",
     ["Isolamento e comportamentos de risco",
      "Mais vontade de estudar",
      "Organização das finanças",
      "Prática de esportes"],
     1, 20,
     "A raiva pode se manifestar por isolamento e comportamentos de risco (beber, usar drogas, dirigir em alta "
     "velocidade, relacionamentos abusivos, sexo sem camisinha). São sinais de que o desemprego está afetando "
     "a saúde mental.", 20),
    ("7. Saúde mental e desemprego",
     "Quando é necessário buscar ajuda profissional?",
     ["Só quando estiver totalmente paralisado",
      "Nunca, devemos resolver tudo sozinhos",
      "Quando os sentimentos ficam intensos — sem esperar paralisar",
      "Apenas depois de arrumar emprego"],
     3, 30,
     "Quando os sentimentos ficam tão intensos que paralisam, os recursos pessoais podem não bastar. O e-book "
     "orienta: não espere ficar paralisado(a); os centros de saúde têm profissionais para identificar os "
     "sintomas e encaminhar.", 21),

    # Conclusão
    ("Conclusão",
     "Um profissional preparado para o mercado é aquele que:",
     ["Nunca muda de emprego",
      "Conhece pontos fortes e fracos e define metas",
      "Não se preocupa com o futuro",
      "Depende só da sorte"],
     2, 20,
     "Na conclusão, o profissional preparado reconhece os fatores que ameaçam o emprego porque conhece seus "
     "pontos fortes e fracos e estabelece metas e objetivos para a vida e a carreira, com olhar no futuro.", 22),
]

# Seleção usada na aula: uma ou duas perguntas por bloco (números de TODAS_PERGUNTAS, a partir de 1).
SELECIONADAS = [1, 6, 10, 11, 14, 17, 21, 28, 29]
PERGUNTAS = [TODAS_PERGUNTAS[i - 1] for i in SELECIONADAS]

TEMPOS_VALIDOS = {5, 10, 20, 30, 60, 90, 120, 240}


def validar():
    for n, (_, q, resp, certa, tempo, expl, _) in enumerate(PERGUNTAS, 1):
        assert len(q) <= 120, f"P{n}: enunciado com {len(q)} caracteres (máx. 120)"
        assert 2 <= len(resp) <= 4, f"P{n}: precisa de 2 a 4 respostas"
        for r in resp:
            assert len(r) <= 75, f"P{n}: resposta '{r}' com {len(r)} caracteres (máx. 75)"
        assert 1 <= certa <= len(resp), f"P{n}: índice da resposta certa inválido"
        assert tempo in TEMPOS_VALIDOS, f"P{n}: tempo {tempo}s não aceito pelo Kahoot"
        assert expl.strip(), f"P{n}: sem explicação"


def gerar_xlsx(caminho: Path):
    wb = Workbook()
    ws = wb.active
    ws.title = "Kahoot"
    ws["B2"] = "Kahoot! Quiz – " + TITULO
    ws["B2"].font = Font(bold=True, size=14)
    ws["B4"] = "Importe em: kahoot.com > Criar > Kahoot > Adicionar pergunta > Importar planilha."
    ws["B5"] = "Fonte: " + FONTE
    cab = ["Question - max 120 characters", "Answer 1 - max 75 characters", "Answer 2 - max 75 characters",
           "Answer 3 - max 75 characters", "Answer 4 - max 75 characters",
           "Time limit (sec) – 5, 10, 20, 30, 60, 90, 120, or 240 secs",
           "Correct answer(s) - choose at least one"]
    fill = PatternFill("solid", fgColor="46178F")
    for i, h in enumerate(cab, start=2):
        c = ws.cell(row=8, column=i, value=h)
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = fill
        c.alignment = Alignment(wrap_text=True, vertical="center")
    for n, (_, q, resp, certa, tempo, _, _) in enumerate(PERGUNTAS, 1):
        linha = 8 + n
        ws.cell(row=linha, column=1, value=n)
        ws.cell(row=linha, column=2, value=q)
        for j in range(4):
            ws.cell(row=linha, column=3 + j, value=resp[j] if j < len(resp) else None)
        ws.cell(row=linha, column=7, value=tempo)
        ws.cell(row=linha, column=8, value=certa)
    larguras = {"A": 5, "B": 60, "C": 40, "D": 40, "E": 40, "F": 40, "G": 18, "H": 18}
    for col, w in larguras.items():
        ws.column_dimensions[col].width = w
    ws.row_dimensions[8].height = 45
    wb.save(caminho)


def gerar_markdown(caminho: Path):
    L = [f"# Kahoot: {TITULO}", "", f"*Base: {FONTE}.*", "",
         f"Total: **{len(PERGUNTAS)} perguntas**, cobrindo todos os tópicos do e-book.", "",
         "## Introdução (slide de abertura)", ""]
    L += [f"- {p}" for p in INTRODUCAO]
    L += ["", "## Desenvolvimento (perguntas)", ""]
    bloco_atual = None
    for n, (bloco, q, resp, certa, tempo, expl, pag) in enumerate(PERGUNTAS, 1):
        if bloco != bloco_atual:
            L += [f"### {bloco}", ""]
            bloco_atual = bloco
        L.append(f"**{n}. {q}** ({tempo} s)")
        L.append("")
        for j, r in enumerate(resp, 1):
            marca = " ✅" if j == certa else ""
            L.append(f"{'ABCD'[j-1]}) {r}{marca}")
        L.append("")
        L.append(f"> **Por que está certo:** {expl} *(e-book, p. {pag})*")
        L.append("")
    L += ["## Conclusão (slide de encerramento)", ""]
    L += [f"- {p}" for p in CONCLUSAO]
    L.append("")
    caminho.write_text("\n".join(L), encoding="utf-8")


def gerar_docx(caminho: Path):
    doc = Document()
    st = doc.styles["Normal"]
    st.font.name = "Calibri"
    st.font.size = Pt(11)
    doc.add_heading(f"Kahoot: {TITULO}", 0)
    p = doc.add_paragraph()
    p.add_run(f"Base: {FONTE}. ").italic = True
    p.add_run(f"Total: {len(PERGUNTAS)} perguntas, cobrindo todos os tópicos do e-book.")

    doc.add_heading("Introdução", 1)
    doc.add_paragraph("Texto para o slide de abertura (ler antes da 1ª pergunta):").italic = True
    for t in INTRODUCAO:
        doc.add_paragraph(t, style="List Bullet")

    doc.add_heading("Desenvolvimento", 1)
    doc.add_paragraph("Após cada pergunta, leia a explicação para a turma.")
    verde = RGBColor(0x1E, 0x8E, 0x3E)
    bloco_atual = None
    for n, (bloco, q, resp, certa, tempo, expl, pag) in enumerate(PERGUNTAS, 1):
        if bloco != bloco_atual:
            doc.add_heading(bloco, 2)
            bloco_atual = bloco
        par = doc.add_paragraph()
        par.add_run(f"{n}. {q}").bold = True
        par.add_run(f"  ({tempo} s)")
        for j, r in enumerate(resp, 1):
            rp = doc.add_paragraph(style="List Bullet")
            run = rp.add_run(f"{'ABCD'[j-1]}) {r}" + ("  ✔ CORRETA" if j == certa else ""))
            if j == certa:
                run.bold = True
                run.font.color.rgb = verde
        ex = doc.add_paragraph()
        ex.add_run("Por que está certo: ").bold = True
        ex.add_run(expl)
        ex.add_run(f" (e-book, p. {pag})").italic = True

    doc.add_heading("Conclusão", 1)
    doc.add_paragraph("Texto para o slide de encerramento (ler depois do pódio):").italic = True
    for t in CONCLUSAO:
        doc.add_paragraph(t, style="List Bullet")
    doc.save(caminho)


if __name__ == "__main__":
    validar()
    gerar_xlsx(AQUI / "kahoot_importar.xlsx")
    gerar_docx(AQUI / "roteiro_kahoot.docx")
    gerar_markdown(AQUI / "roteiro_kahoot.md")
    print(f"OK: {len(PERGUNTAS)} perguntas geradas")
