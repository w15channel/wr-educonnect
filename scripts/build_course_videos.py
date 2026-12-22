#!/usr/bin/env python3
"""Gera os vídeos de abertura (cartão animado + narração) dos cursos do portal.

Uso:
  python3 scripts/build_course_videos.py            # incremental: constrói só o que falta
  python3 scripts/build_course_videos.py --force    # reconstrói tudo que tiver narração
  python3 scripts/build_course_videos.py --only <slug>
  python3 scripts/build_course_videos.py --list-texts   # imprime os textos de narração

A narração é sintetizada fora do repositório e gravada em /tmp/vid/nar-<slug>.mp3.
Os textos oficiais ficam em NARRATIONS (fonte única de verdade).
Saída: public/videos/abertura-<slug>.mp4 (1280x720, h264, com narração AAC quando houver).
"""
import argparse
import colorsys
import os
import re
import subprocess
import sys

try:
    import imageio_ffmpeg

    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:
    FFMPEG = "/usr/local/lib/python3.11/dist-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "videos")
TXT_DIR = "/tmp/vid/txt"
AUDIO_DIR = "/tmp/vid"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

# slug, line1, line2, subtitle, division label, h, s, l  (h/s/l batem com src/index.css)
COURSES = [
    # ── Novos (2026-12-20): 9 profissionalizantes + 10 educacionais ──
    ("terapia-trg", "FORMAÇÃO EM TERAPIA TRG", "Reprocessamento Generativo de Traumas", "Neurociência da memória · Relação terapêutica · Acolhimento", "Formação Profissional", 210, 0.65, 0.68),
    ("logoterapia", "FORMAÇÃO EM LOGOTERAPIA", "e Análise Existencial", "Sentido da existência · Viktor Frankl · Ciências do comportamento", "Formação Profissional", 285, 0.55, 0.72),
    ("hipnoterapia-mentalista", "FORMAÇÃO EM HIPNOTERAPIA", "MENTALISTA", "Sugestão · Atenção · Expectativa · Performance", "Formação Profissional", 260, 0.60, 0.70),
    ("contacao-terapeutica", "FORMAÇÃO EM CONTAÇÃO", "TERAPÊUTICA", "Narrativas · Biblioterapia · Prática narrativa", "Formação Profissional", 20, 0.70, 0.68),
    ("terapia-dialitica", "FORMAÇÃO EM DBT", "Terapia Comportamental Dialética", "Regulação emocional · Atenção plena · Marsha Linehan", "Formação Profissional", 190, 0.60, 0.65),
    ("terapia-aceitacao-compromisso", "FORMAÇÃO EM ACT", "Terapia de Aceitação e Compromisso", "Flexibilidade psicológica · Valores · Ação comprometida", "Formação Profissional", 170, 0.55, 0.62),
    ("analise-comportamento-aplicada", "FORMAÇÃO EM ANÁLISE DO", "COMPORTAMENTO APLICADA", "Análise funcional · Evidências · Transformação de condutas", "Formação Profissional", 130, 0.45, 0.62),
    ("mindfulness-regulacao-emocional", "FORMAÇÃO EM MINDFULNESS", "e Regulação Emocional", "Atenção plena · MBSR · MBCT · Redução de estresse", "Formação Profissional", 150, 0.40, 0.62),
    ("neurociencia-comportamental", "FORMAÇÃO EM NEUROCIÊNCIA", "DO COMPORTAMENTO", "Cérebro · Aprendizagem · Emoção · Decisão", "Formação Profissional", 230, 0.65, 0.72),
    ("falar-em-publico", "COMO FALAR", "EM PÚBLICO", "Clareza · Presença · Segurança · Oratória", "Curso Educacional", 355, 0.70, 0.70),
    ("financas-familia", "CONTROLE FINANCEIRO", "FAMILIAR", "Orçamento · Dívidas · Planejamento · Segurança financeira", "Curso Educacional", 45, 0.70, 0.62),
    ("autoestima-autoimagem", "COMO CULTIVAR", "A AUTO ESTIMA", "Autoimagem · Autocuidado · Psicologia científica", "Curso Educacional", 320, 0.65, 0.72),
    ("gestao-emocional-estresse", "RESTAURAR RELACIONAMENTOS", "E EVITAR OS DESTRUTIVOS", "Vínculos saudáveis · Reparação · Proteção", "Curso Educacional", 200, 0.70, 0.68),
    ("habitos-produtividade", "COMO INFLUENCIAR", "PESSOAS", "Confiança · Ética · Comunicação que aproxima", "Curso Educacional", 25, 0.70, 0.65),
    ("comunicacao-assertiva", "COMUNICAÇÃO", "ASSERTIVA", "Clareza · Escuta ativa · Resolução de conflitos", "Curso Educacional", 280, 0.60, 0.72),
    ("tecnicas-estudo-aprendizagem", "INTERPRETAÇÃO DE EXPRESSÕES", "E LINGUAGEM CORPORAL", "Expressões · Gestos · Presença · Comunicação não verbal", "Curso Educacional", 215, 0.65, 0.70),
    ("sono-qualidade-vida", "COMO ACEITAR QUE", "ESTÁ ENVELHECENDO", "Aceitação · Cuidado · Propósito · Novos ciclos", "Curso Educacional", 250, 0.55, 0.72),
    ("lideranca-equipes", "CULTIVO DAS HABILIDADES", "DE LIDERANÇA", "Propósito · Feedback · Colaboração · Gestão de conflitos", "Curso Educacional", 145, 0.50, 0.62),
    ("criatividade-solucao-problemas", "DESCUBRA SUA", "PRÓPRIA BELEZA", "Autoimagem · Autocuidado · Presença · Autoestima", "Curso Educacional", 300, 0.65, 0.72),
    # ── Cursos pré-existentes na plataforma: recepções narradas ──
    ("tcc", "FORMAÇÃO DE TERAPEUTA", "EM TERAPIA COMPORTAMENTAL", "Comportamento humano · Prática clínica · Método", "Formação Profissional", 45, 0.55, 0.62),
    ("aconselhamento-familiar", "FORMAÇÃO PROFISSIONAL", "EM ACONSELHAMENTO", "Acolhimento · Orientação familiar · Proteção de crianças", "Formação Profissional", 158, 0.48, 0.62),
    ("psicanalise", "FORMAÇÃO EM", "PSICANÁLISE", "Escuta · Inconsciente · Experiência humana", "Formação Profissional", 265, 0.72, 0.78),
    ("sexologia", "FORMAÇÃO EM", "SEXOLOGIA", "Sexualidade humana · Relacionamentos · Cuidado", "Formação Profissional", 340, 0.70, 0.77),
    ("cuidados-idosos", "FORMAÇÃO PROFISSIONAL EM", "CUIDADOS COM IDOSOS", "Cuidado cotidiano · Humanização · Responsabilidade", "Formação Profissional", 155, 0.45, 0.62),
    ("consultoria-teologica", "FORMAÇÃO PROFISSIONAL EM", "CONSULTORIA TEOLÓGICA", "Fundamentos teológicos · Ética · Atuação consultiva", "Formação Profissional", 265, 0.72, 0.78),
    ("preparatorio-noivos-namorados", "CURSO DE", "NOIVOS E NAMORADOS", "Amizade · Intimidade · Expectativas · Futuro", "Curso Educacional", 25, 0.65, 0.64),
    ("criacao-educacao-filhos", "CURSO PARA CRIAÇÃO E", "EDUCAÇÃO DE FILHOS", "Afeto · Limites · Desenvolvimento por fase", "Curso Educacional", 205, 0.72, 0.70),
    ("relacionamento-casais", "CURSO DE RELACIONAMENTO", "PARA CASAIS", "Intimidade · Confiança · Resolução de conflitos", "Curso Educacional", 345, 0.60, 0.72),
    ("sexualidade-conjugal", "CURSO DE SEXUALIDADE", "CONJUGAL", "Intimidade · Comunicação · Cuidado", "Curso Educacional", 320, 0.57, 0.72),
    ("novos-relacionamentos", "CURSO DE PREPARAÇÃO PARA", "NOVOS RELACIONAMENTOS", "Vínculos saudáveis · Relações de risco · Recomeços", "Curso Educacional", 40, 0.72, 0.66),
]

# Textos oficiais da narração (fonte única de verdade para a síntese de voz).
NARRATIONS = {
    "terapia-trg": "Bem-vindo à Formação em Terapia TRG. Estude o reprocessamento de memórias traumáticas, com base na neurociência da memória, na relação terapêutica e em práticas responsáveis de acolhimento. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Reprocessar para reencontrar-se. Boa jornada!",
    "logoterapia": "Bem-vindo à Formação em Logoterapia e Análise Existencial. Estude o sentido da existência e a responsabilidade humana, a partir de Viktor Frankl e das ciências do comportamento. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Sentido que se descobre e se constrói. Boa jornada!",
    "hipnoterapia-mentalista": "Bem-vindo à Formação em Hipnoterapia Mentalista. Estude os fundamentos científicos da sugestão, da atenção e da expectativa aplicados à hipnose clínica e ao mentalismo. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Consciência que se aprofunda. Boa jornada!",
    "contacao-terapeutica": "Bem-vindo à Formação em Contação Terapêutica. Estude narrativas, biblioterapia e prática narrativa como instrumentos de cuidado e desenvolvimento humano. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Histórias que cuidam e transformam. Boa jornada!",
    "terapia-dialitica": "Bem-vindo à Formação em DBT, Terapia Comportamental Dialética. Estude regulação emocional, tolerância ao desconforto, atenção plena e efetividade interpessoal, segundo o modelo de Marsha Linehan. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Equilíbrio que se aprende. Boa jornada!",
    "terapia-aceitacao-compromisso": "Bem-vindo à Formação em ACT, Terapia de Aceitação e Compromisso. Estude flexibilidade psicológica, valores e ação comprometida dentro da ciência contextual do comportamento. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Viver com propósito é possível. Boa jornada!",
    "analise-comportamento-aplicada": "Bem-vindo à Formação em Análise do Comportamento Aplicada. Estude princípios do comportamento, análise funcional e intervenções baseadas em evidências para transformar condutas. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Comportamento que se compreende e se transforma. Boa jornada!",
    "mindfulness-regulacao-emocional": "Bem-vindo à Formação em Mindfulness e Regulação Emocional. Estude atenção plena, redução de estresse e programas baseados em evidências para regulação emocional e qualidade de vida. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Presença que transforma. Boa jornada!",
    "neurociencia-comportamental": "Bem-vindo à Formação em Neurociência do Comportamento. Estude cérebro, aprendizagem, emoção e tomada de decisão, com aplicação prática em saúde, educação e trabalho. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Conhecer para aplicar. Boa jornada!",
    "falar-em-publico": "Bem-vindo ao Curso Como Falar em Público. Desenvolva clareza, presença e segurança para falar em reuniões, apresentações e grandes eventos. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Sua voz merece ser ouvida. Boa jornada!",
    "financas-familia": "Bem-vindo ao Curso Controle Financeiro Familiar. Aprenda a organizar o orçamento, enfrentar dívidas e construir segurança financeira com hábitos conscientes e planejamento em conjunto. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Prosperidade que se constrói. Boa jornada!",
    "autoestima-autoimagem": "Bem-vindo ao Curso Como Cultivar a Auto Estima. Desenvolva uma relação saudável com o próprio corpo e a própria história, com base em psicologia científica e hábitos de autocuidado. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Valorizar-se é possível. Boa jornada!",
    "gestao-emocional-estresse": "Bem-vindo ao Curso Como Restaurar Relacionamentos e Evitar Relacionamentos Destrutivos. Aprenda a reconstruir vínculos desgastados e a reconhecer, enfrentar e se proteger de relações destrutivas, com linguagem simples e ferramentas práticas. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Vínculos que se cuidam e se renovam. Boa jornada!",
    "habitos-produtividade": "Bem-vindo ao Curso Como Influenciar Pessoas. Aprenda a convencer, inspirar e guiar pessoas com ética e respeito, pela confiança, pela escuta e por uma comunicação clara. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Influenciar com respeito e autenticidade. Boa jornada!",
    "comunicacao-assertiva": "Bem-vindo ao Curso Comunicação Assertiva. Aprenda a falar o que pensa e sente com respeito e clareza, desenvolvendo escuta ativa e resolução saudável de conflitos. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Comunicar-se bem transforma relações. Boa jornada!",
    "tecnicas-estudo-aprendizagem": "Bem-vindo ao Curso Interpretação de Expressões e Linguagem Corporal. Aprenda a ler expressões faciais, gestos, posturas e sinais do corpo, em você e nas pessoas ao seu redor, para se comunicar com mais clareza e atenção. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. O corpo também fala. Boa jornada!",
    "sono-qualidade-vida": "Bem-vindo ao Curso Como Aceitar que Está Envelhecendo. Um convite amigável para viver o envelhecimento com mais paz e sentido, lidando com as mudanças do corpo, dos sentimentos e dos papéis. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Cada fase tem sua beleza. Boa jornada!",
    "lideranca-equipes": "Bem-vindo ao Curso Cultivo das Habilidades de Liderança. Desenvolva liderança, comunicação e colaboração para conduzir times com propósito, feedback e gestão saudável de conflitos. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Liderar é servir e inspirar. Boa jornada!",
    "criatividade-solucao-problemas": "Bem-vindo ao Curso Descubra sua Própria Beleza. Um curso para olhar para si com gentileza e descobrir a própria beleza, para além dos padrões, cuidando da imagem, da presença e da autoestima. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Sua beleza é única. Boa jornada!",
    "tcc": "Bem-vindo à Formação de Terapeuta em Terapia Comportamental. Estude o comportamento humano e suas aplicações na prática clínica, com método e responsabilidade profissional. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Comportamento que se compreende e se transforma. Boa jornada!",
    "aconselhamento-familiar": "Bem-vindo à Formação Profissional em Aconselhamento. Desenvolva acolhimento e orientação familiar, com conhecimentos sobre relações humanas e proteção de crianças e adolescentes. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Acolher com responsabilidade. Boa jornada!",
    "psicanalise": "Bem-vindo à Formação em Psicanálise. Um percurso de aprofundamento na escuta, no inconsciente e na compreensão da experiência humana. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Escutar para compreender. Boa jornada!",
    "sexologia": "Bem-vindo à Formação em Sexologia. Um olhar integrativo sobre a sexualidade humana, os relacionamentos e o cuidado com as pessoas. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Cuidado que respeita e integra. Boa jornada!",
    "cuidados-idosos": "Bem-vindo à Formação Profissional em Cuidados com Idosos. Desenvolva conhecimentos para o cuidado cotidiano, humanizado e responsável da pessoa idosa. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Cuidar com excelência e dignidade. Boa jornada!",
    "consultoria-teologica": "Bem-vindo à Formação Profissional em Consultoria Teológica. Fundamentos teológicos e conhecimentos para uma atuação consultiva, ética e responsável. Nesta formação da WR-EDU, você terá apostila completa, atividades práticas e provas. Servir com sabedoria e responsabilidade. Boa jornada!",
    "preparatorio-noivos-namorados": "Bem-vindo ao Curso de Noivos e Namorados. Fortaleça amizade, intimidade e alinhamento de expectativas para construir um relacionamento sólido. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Preparar-se é cuidar do futuro. Boa jornada!",
    "criacao-educacao-filhos": "Bem-vindo ao Curso para Criação e Educação de Filhos. Aprenda a orientar filhos com afeto e limites, compreendendo cada fase do desenvolvimento. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Educar é guiar com amor. Boa jornada!",
    "relacionamento-casais": "Bem-vindo ao Curso de Relacionamento para Casais. Estude intimidade, confiança e resolução de conflitos para fortalecer vínculos e renovar a convivência. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Reconstruir é possível. Boa jornada!",
    "sexualidade-conjugal": "Bem-vindo ao Curso de Sexualidade Conjugal. Um olhar respeitoso e profundo sobre intimidade, comunicação e cuidado na vida conjugal. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Intimidade que se constrói. Boa jornada!",
    "novos-relacionamentos": "Bem-vindo ao Curso de Preparação para Novos Relacionamentos. Reconheça qualidades e vulnerabilidades, identifique relações de risco e construa vínculos saudáveis. Neste curso da WR-EDU, você terá apostila completa, atividades práticas e provas. Novos começos conscientes. Boa jornada!",
}


def hsl_to_hex(h, s, l):
    r, g, b = colorsys.hls_to_rgb(h / 360.0, l, s)
    return "0x%02x%02x%02x" % (int(r * 255), int(g * 255), int(b * 255))


def darken(h, s, l, f=0.35):
    return hsl_to_hex(h, s, max(0.08, l * f))


def audio_duration(path):
    proc = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):([\d.]+)", proc.stderr)
    if not m:
        return 24.0
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))


def write_txt(name, text):
    os.makedirs(TXT_DIR, exist_ok=True)
    path = os.path.join(TXT_DIR, name)
    with open(path, "w") as fh:
        fh.write(text)
    return path


def fade(start, span):
    return f"alpha='min(1,max(0,(t-{start})/{span}))'"


def build(slug, line1, line2, subtitle, division_label, h, s, l):
    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, f"abertura-{slug}.mp4")
    audio = os.path.join(AUDIO_DIR, f"nar-{slug}.mp3")
    has_audio = os.path.exists(audio)
    if not has_audio:
        print(f"SKIP {slug}: sem narração em {audio}")
        return True
    dur = round(audio_duration(audio) + 1.0, 2)

    bg = darken(h, s, l, 0.16)
    accent = hsl_to_hex(h, s, l)
    t_line1 = write_txt(f"{slug}-l1.txt", line1)
    t_line2 = write_txt(f"{slug}-l2.txt", line2)
    t_sub = write_txt(f"{slug}-sub.txt", subtitle)
    t_head = write_txt(f"{slug}-head.txt", "WR-EDU®  |  INSTITUTO DE DESENVOLVIMENTO HUMANO")
    t_foot = write_txt(f"{slug}-foot.txt", "Apostila completa  ·  Atividades práticas  ·  Provas")
    t_div = write_txt(f"{slug}-div.txt", division_label)

    vf = (
        f"drawbox=x=80:y=176:w=9:h=224:color={accent}@0.95:t=fill:enable='gte(t,0.7)',"
        f"drawtext=fontfile={FONT_REG}:textfile={t_head}:fontsize=25:fontcolor=white@0.85:x=80:y=72:{fade(0.3, 0.8)},"
        f"drawtext=fontfile={FONT_REG}:textfile={t_div}:fontsize=24:fontcolor={accent}:x=80:y=120:{fade(0.5, 0.8)},"
        f"drawtext=fontfile={FONT_BOLD}:textfile={t_line1}:fontsize=56:fontcolor=white:x=122:y=182:{fade(0.9, 0.9)},"
        f"drawtext=fontfile={FONT_BOLD}:textfile={t_line2}:fontsize=56:fontcolor=white:x=122:y=258:{fade(1.2, 0.9)},"
        f"drawtext=fontfile={FONT_REG}:textfile={t_sub}:fontsize=29:fontcolor=white@0.82:x=122:y=360:{fade(1.6, 0.9)},"
        f"drawtext=fontfile={FONT_REG}:textfile={t_foot}:fontsize=25:fontcolor=white@0.66:x=122:y=600:{fade(2.0, 0.9)}"
    )

    cmd = [FFMPEG, "-y", "-f", "lavfi", "-i", f"gradients=s=1280x720:c0={bg}:c1={accent}:d={dur}:speed=0.012:n=2",
           "-i", audio, "-vf", vf, "-c:v", "libx264", "-preset", "veryfast", "-crf", "29",
           "-pix_fmt", "yuv420p", "-r", "24", "-c:a", "aac", "-b:a", "96k",
           "-t", str(dur), "-movflags", "+faststart", out]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        print(f"FAIL {slug}:\n{proc.stderr[-1200:]}")
        return False
    print(f"OK {slug}: {dur}s {os.path.getsize(out) // 1024}KB")
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true", help="reconstrói mesmo se o vídeo já existir")
    ap.add_argument("--only", help="constrói apenas um slug")
    ap.add_argument("--list-texts", action="store_true", help="imprime os textos de narração")
    args = ap.parse_args()

    if args.list_texts:
        for slug, text in NARRATIONS.items():
            print(f"=== {slug}\n{text}\n")
        return

    ok = True
    for course in COURSES:
        slug = course[0]
        if args.only and slug != args.only:
            continue
        out = os.path.join(OUT_DIR, f"abertura-{slug}.mp4")
        audio = os.path.join(AUDIO_DIR, f"nar-{slug}.mp3")
        if (not args.force) and os.path.exists(out) and os.path.exists(audio) \
                and os.path.getmtime(out) >= os.path.getmtime(audio):
            print(f"OK {slug}: já atualizado")
            continue
        ok = build(*course) and ok
    print("ALL_OK" if ok else "SOME_FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
