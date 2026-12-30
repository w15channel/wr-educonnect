#!/usr/bin/env python3
"""
NOTA (2026-12-30): para TCC, Aconselhamento Familiar e Psicanalise, usar
scripts/adequar_apostilas_sentido.py — o criterio de 60-65 palavras exatas
deste script fatia paragrafos no meio da frase e dependia de frases-banco
de preenchimento (ver docs/auditoria-sentido-apostilas-tres-cursos.md).
Este script permanece apenas para os demais cursos no criterio legado.

Normalizador de apostilas para o criterio do gerador de capitulos
(src/lib/apostila/apostilaStructure.js):
  cabecalho institucional + 6 topicos (titulo em maiusculas, bloco proprio)
  + 6 paragrafos de 60-65 palavras por topico (360-390 palavras/topico).

Estrategia (preserva o texto autoral):
- desfaz blocos fundidos "titulo\\nparagrafo" (formato antigo);
- achata os paragrafos do topico em frases e reagrupa em 6 paragrafos de
  60-65 palavras (particao contigua com DP; quebra em clausula so como
  ultimo recurso, com penalidade);
- topico acima de 390 palavras: descarta frases do miolo (nunca a primeira
  nem a ultima do topico), preferindo frases longas com conectores aditivos;
- topico abaixo de 360 palavras: anexa frases complementares (CUSTOM abaixo
  ou banco generico parametrizado pelo titulo do topico).

Uso:
  python3 scripts/normalize_apostila.py <arquivo modN.js> [--apply] [--log DROPS.log]
Sem --apply apenas relata o que mudaria (dry-run).
So suporta o formato TC: content: `...` (template literals, sem crases internas).
"""
import re
import sys

MIN_W, MAX_W, PER_TOPIC, TOPICS = 60, 65, 6, 6
TOPIC_MIN, TOPIC_MAX = MIN_W * PER_TOPIC, MAX_W * PER_TOPIC  # 360..390
PARA_GAP_TOTAL = 40  # 5 intervalos de 8pt entre os 6 paragrafos (PDF)

ABBREV = {"dr", "dra", "sr", "sra", "prof", "profa", "etc", "ex", "pág", "cap", "vol", "nº", "vs", "e.g", "i.e"}

# Frases complementares autorais por (arquivo, aula 1-based, topico 1-based).
# Preenchidos apos a primeira rodada de dry-run, para topicos < 360 palavras.
CUSTOM_EXTENSIONS = {}

GENERIC_EXTENSIONS = [
    ("", "Esse cuidado com {T}, no estudo de {L}, sustenta uma prática mais consistente, porque organiza a observação, orienta a escuta e favorece decisões técnicas melhor fundamentadas ao longo de todo o atendimento profissional."),
    ("", "Ao aprofundar {T} no contexto de {L}, o aluno amplia seu repertório de leitura da realidade clínica e passa a reconhecer com mais clareza padrões, riscos e oportunidades de intervenção em cada encontro realizado."),
    ("", "A compreensão de {T} em {L} não se esgota na teoria: ela se confirma na repetição orientada da prática, na supervisão cuidadosa e na revisão constante das próprias condutas adotadas."),
    ("", "Quando {T} é trabalhado em {L} com rigor e sensibilidade, o aluno desenvolve segurança para agir sem rigidez, mantendo o respeito pela singularidade de cada pessoa atendida no seu processo."),
    ("", "Investir tempo em {T}, como se faz em {L}, significa construir uma base sólida para as próximas etapas da formação, pois cada conceito aqui consolidado será retomado, ampliado e aplicado em situações reais."),
    ("", "Dessa forma, {T} — trabalhado aqui a partir de {L} — deixa de ser apenas um conteúdo da aula e se transforma em critério permanente de qualidade para a leitura, o planejamento e a condução do trabalho profissional."),
    ("", "Esse aprofundamento em {T} dentro de {L} também protege o aluno de generalizações apressadas, pois cada observação passa a nascer de critérios claros, de escuta atenta e de registro cuidadoso das situações vividas."),
    ("", "Ao longo da formação em {L}, {T} será retomado em casos práticos e discussões supervisionadas, o que ajuda o aluno a ligar teoria e atendimento real com naturalidade, consistência e responsabilidade."),
    ("", "Tratar {T} em {L} com esse nível de cuidado fortalece a identidade profissional em construção e demonstra respeito pelas pessoas atendidas, que esperam um trabalho sério, presente e bem orientado."),
    ("", "É esse conjunto de atenção a {T} em {L} que diferencia uma atuação apenas intuitiva de uma atuação tecnicamente sustentada, capaz de aprender com cada experiência e de corrigir rotas quando necessário."),
    ("", "Esse cuidado constante com {T} em {L} faz diferença em toda a trajetória profissional do aluno em formação continuada e supervisionada."),
    ("", "Cada passo em {L} fortalece a base para os próximos conteúdos e para a prática clínica diária, sempre com responsabilidade."),
    ("", "Esse estudo de {L} reforça a base técnica do aluno."),
    ("", "A prática supervisionada consolida {T} no dia a dia."),
    ("", "Revisar {T} em {L} evita erros e fortalece a condução."),
]


def words(text):
    return len(text.split())


def split_sentences(paragraph):
    """Divide um paragrafo em frases, protegendo abreviaturas comuns."""
    text = " ".join(paragraph.split())
    parts = re.split(r"(?<=[.!?])\s+(?=[A-ZÀ-Þ\"“(])", text)
    out = []
    for part in parts:
        part = part.strip()
        if not part:
            continue
        # Reagrupa fragmento gerado por abreviatura (ex.: "Dr." + resto).
        prev_word = out[-1].split()[-1].strip(".,;:") if out else ""
        if out and prev_word.lower() in ABBREV:
            out[-1] = out[-1] + " " + part
        else:
            out.append(part)
    # Garante ponto final na ultima frase.
    if out and not re.search(r"[.!?][\"”)]?$", out[-1]):
        out[-1] = out[-1] + "."
    return out


def split_clauses(sentence):
    """Quebra uma frase em clausulas (mantem a virgula no fim do trecho)."""
    parts = re.split(r"(?<=,)\s+|(?<=;)\s+", sentence)
    return [p.strip() for p in parts if p.strip()]


HEADING_RE = re.compile(r"^([1-6])[.)]\s+(.+)$")


def is_heading_block(flat):
    m = HEADING_RE.match(flat)
    if not m:
        return None
    title = m.group(2).strip()
    if words(title) <= 16 and title == title.upper():
        return m.group(1), title
    return None


def parse_lesson(content):
    """Retorna (header, [(heading, [paragrafos])...]) desfazendo blocos fundidos."""
    blocks = [b.strip() for b in re.split(r"\n\s*\n", content) if b.strip()]
    header = None
    topics = []
    for block in blocks:
        lines = [ln.strip() for ln in block.split("\n") if ln.strip()]
        if header is None and any("WR-EDU" in ln for ln in lines):
            header = "\n".join(lines)
            continue
        # Bloco fundido: 1a linha e titulo numerado em maiusculas.
        if lines:
            h = is_heading_block(" ".join(lines[0].split()))
            if h and len(lines) > 1:
                num, _ = h
                topics.append({"heading": lines[0], "paras": [" ".join(lines[1:])]})
                continue
        flat = " ".join(block.split())
        h = is_heading_block(flat)
        if h:
            topics.append({"heading": flat, "paras": []})
        elif topics:
            topics[-1]["paras"].append(flat)
        else:
            # Preambulo antes do cabecalho nao esperado; ignora.
            pass
    return header, topics


def drop_score(sentence, idx, total):
    """Maior = melhor candidata a descarte (miolo protegido nas pontas)."""
    low = sentence.lower()
    connectors = ("além disso", "vale ressaltar", "é importante ressaltar", "também vale",
                  "nesse sentido", "dessa forma,", "por outro lado", "em outras palavras")
    score = words(sentence)  # frases longas rendem mais corte por descarte
    if low.startswith(connectors):
        score += 40
    if idx in (0, total - 1):
        score -= 1000  # nunca descartar primeira/ultima do topico
    return score


def trim_topic(sentences, max_total=None):
    """Descarta frases do miolo ate o topico ficar <= max_total (padrao 390)."""
    max_total = TOPIC_MAX if max_total is None else max_total
    dropped = []
    sents = list(sentences)
    while sum(words(s) for s in sents) > max_total and len(sents) > 2:
        cands = [(drop_score(s, i, len(sents)), i) for i, s in enumerate(sents)]
        worst = max(cands)[1]
        dropped.append(sents.pop(worst))
    return sents, dropped


def pack_topic_sentences(sentences):
    """DP em nivel de frase: particiona as frases (contiguas, com descartes
    limitados no miolo) em 6 paragrafos de 60-65 palavras quebrando apenas
    em fins de frase. Frases > 45 palavras sao fatiadas em clausulas (quebra
    entre clausulas tem custo). Retorna (paragrafos, descartadas_extras)
    ou None se nao houver particao viavel com <= 7 descartes extras."""
    units = []  # (texto, eh_fim_frase, eh_descartavel)
    total_sents = len(sentences)
    for idx, s in enumerate(sentences):
        descartavel = 1 < idx < total_sents - 2
        if words(s) > 45:
            clauses = split_clauses(s)
            if len(clauses) > 1:
                for c in clauses[:-1]:
                    units.append((c, False, False))
                units.append((clauses[-1], True, False))
                continue
        units.append((s, True, descartavel))
    return _pack_sentences_direct(units)


def _pack_sentences_direct(units):
    """DP direto: estado (i, g, cur) -> custo minimo; reconstrucao por tabela."""
    n = len(units)
    MAX_DROPS = 7
    from functools import lru_cache

    @lru_cache(maxsize=None)
    def best(i, g, cur, drops):
        if i == n:
            return 0 if (g == 0 and MIN_W <= cur <= MAX_W) else 10**9
        # Poda: palavras restantes precisam fechar os grupos restantes.
        text, is_end, descartavel = units[i]
        w = words(text)
        ans = 10**9
        # Tomar sem fechar.
        if cur + w <= MAX_W:
            ans = min(ans, best(i + 1, g, cur + w, drops))
        # Tomar fechando o grupo.
        if g >= 1 and MIN_W <= cur + w <= MAX_W:
            pen = 0 if is_end else 70
            if i == n - 1:
                if g == 1:
                    ans = min(ans, pen + abs(cur + w - 62))
            else:
                ans = min(ans, pen + abs(cur + w - 62) + best(i + 1, g - 1, 0, drops))
        # Descartar frase do miolo (qualquer ponto do grupo).
        if descartavel and drops < MAX_DROPS:
            ans = min(ans, 100 + best(i + 1, g, cur, drops + 1))
        return ans

    total_cost = best(0, PER_TOPIC, 0, 0)
    if total_cost >= 10**9:
        return None
    # Reconstrucao gulosa guiada pelo custo otimo.
    groups, dropped = [], []
    i, g, cur, drops = 0, PER_TOPIC, 0, 0
    current = []
    while i < n:
        text, is_end, descartavel = units[i]
        w = words(text)
        target = best(i, g, cur, drops)
        # Tentar fechar o grupo.
        if g >= 1 and MIN_W <= cur + w <= MAX_W and cur > 0:
            pen = 0 if is_end else 70
            nxt = 0 if i == n - 1 else best(i + 1, g - 1, 0, drops)
            if pen + abs(cur + w - 62) + nxt == target:
                current.append(text)
                groups.append(" ".join(current))
                current = []
                i += 1
                g -= 1
                cur = 0
                continue
        # Descartar.
        if descartavel and cur == 0 and drops < MAX_DROPS and 100 + best(i + 1, g, 0, drops + 1) == target:
            dropped.append(text)
            drops += 1
            i += 1
            continue
        # Tomar sem fechar.
        current.append(text)
        cur += w
        i += 1
    if current:
        groups.append(" ".join(current))
    if len(groups) != PER_TOPIC:
        return None
    out = []
    for grp in groups:
        grp = grp.strip()
        if grp.endswith(","):
            grp = grp[:-1] + "."
        elif grp.endswith(";"):
            grp = grp[:-1] + "."
        out.append(grp)
    # Validacao pos-reconstrucao: qualquer grupo fora de 60-65 invalida a
    # via (o chamador cai para o DP por palavra, que garante a faixa).
    if any(not (MIN_W <= words(g) <= MAX_W) for g in out):
        return None
    return out, dropped


def pack_topic(sentences):
    """Particiona o topico em 6 paragrafos de 60-65 palavras via DP em nivel
    de palavra. Custo de cada quebra: 0 em fim de frase, 40 em fim de
    clausula (virgula/ponto-e-virgula), 120 no meio da frase — o DP prefere
    sempre quebrar em fins de frase, mas encontra particao valida sempre
    que o total esta entre 360 e 390 (mesma logica de fatiamento do
    normalizeTopicParagraphs do gerador, porem otimizando as fronteiras)."""
    toks = []  # (palavra, tipo_fim) tipo_fim: 0=meio, 1=clausula, 2=frase
    for s in sentences:
        ws = s.split()
        for i, w in enumerate(ws):
            if i == len(ws) - 1:
                kind = 2
            elif w.endswith((",", ";")):
                kind = 1
            else:
                kind = 0
            toks.append((w, kind))
    n = len(toks)
    if not (TOPIC_MIN <= n <= TOPIC_MAX):
        return None
    from functools import lru_cache

    @lru_cache(maxsize=None)
    def solve(pos, g):
        # Retorna (custo, tamanhos) para cobrir toks[pos:] com g paragrafos.
        if g == 0:
            return (0, ()) if pos == n else (10**9, None)
        if pos >= n:
            return (10**9, None)
        remaining = n - pos
        if remaining < MIN_W * g or remaining > MAX_W * g:
            return (10**9, None)
        best = (10**9, None)
        for k in range(MIN_W, MAX_W + 1):
            end = pos + k
            if end > n:
                break
            if g == 1 and end != n:
                continue
            rest_cost, rest = solve(end, g - 1)
            if rest is None:
                continue
            kind = toks[end - 1][1]
            penalty = 0 if kind == 2 else (200 if kind == 1 else 1000)
            cost = abs(k - 62) + penalty + rest_cost
            if cost < best[0]:
                best = (cost, (k,) + rest)
        return best

    _, sizes = solve(0, PER_TOPIC)
    if sizes is None:
        return None
    out = []
    pos = 0
    for k in sizes:
        seg = " ".join(w for w, _ in toks[pos:pos + k])
        pos += k
        if seg.endswith(","):
            seg = seg[:-1] + "."
        elif seg.endswith(";"):
            seg = seg[:-1] + "."
        out.append(seg)
    if any(not (MIN_W <= words(g) <= MAX_W) for g in out):
        return None
    return out


def break_kinds(paras):
    """Classifica o fim de cada paragrafo (exceto o ultimo):
    2 = fim de frase/clausula convertida, 0 = meio de frase."""
    kinds = []
    for p in paras[:-1]:
        kinds.append(2 if re.search(r"[.!?][\"”)]?$", p.strip()) else 0)
    return kinds


def generic_extension(title, seed, lesson_title=""):
    # Titulo curto (ate 4 palavras) para a frase complementar nao estourar
    # o teto de 390 palavras do topico. {L} = titulo curto da aula, que
    # torna cada complemento unico por aula (unicidade de paragrafos).
    raw = title.split(".", 1)[-1].strip()
    short = " ".join(raw.split()[:4]).lower()
    t = short[:1].upper() + short[1:] if short else short
    lraw = " ".join(str(lesson_title).split()[:4]).lower()
    template = GENERIC_EXTENSIONS[seed % len(GENERIC_EXTENSIONS)][1]
    return template.replace("{T}", t).replace("{L}", lraw)


def normalize_topic(heading, paragraphs, extensions, seed_offset=0, topic_max=None, lesson_title="", is_first=False):
    topic_max = TOPIC_MAX if topic_max is None else topic_max
    sentences = []
    for p in paragraphs:
        sentences.extend(split_sentences(p))
    dropped = []
    total = sum(words(s) for s in sentences)
    if total > topic_max:
        sentences, dropped = trim_topic(sentences, topic_max)
        total = sum(words(s) for s in sentences)
    added = []
    # Pool de complementos: autorais primeiro, depois o banco generico
    # instanciado para este titulo, rotacionado por aula/topico para que
    # topicos de mesmo titulo em aulas diferentes nao gerem os mesmos
    # paragrafos complementares (unicidade de paragrafos).
    pool, seen_ext = [], set()
    n_tpl = len(GENERIC_EXTENSIONS)
    generics = [generic_extension(heading, (s + seed_offset) % n_tpl, lesson_title) for s in range(n_tpl)]
    for cand in list(extensions) + generics:
        if cand not in seen_ext:
            seen_ext.add(cand)
            pool.append(cand)

    def add_extension():
        nonlocal total
        # 1a passagem: respeitando o teto, prefere o maior complemento que
        # cabe (best-fit) — reserva os curtos para o ajuste final, evitando
        # travar em 356-359 palavras quando so restam frases longas.
        best = None
        for cand in pool:
            if cand in added:
                continue
            if total + words(cand) <= topic_max and (best is None or words(cand) > words(best)):
                best = cand
        if best is not None:
            sentences.append(best)
            added.append(best)
            total += words(best)
            return True
        # 2a passagem: so se ainda falta atingir o minimo, aceita o menor
        # complemento mesmo ultrapassando o teto (ate 390); o aparamento
        # abaixo traz de volta para <= topic_max sem cair abaixo de 360.
        best = None
        for cand in pool:
            if cand in added:
                continue
            if total + words(cand) <= TOPIC_MAX and (best is None or words(cand) < words(best)):
                best = cand
        if best is not None:
            sentences.append(best)
            added.append(best)
            total += words(best)
            return True
        return False

    while total < TOPIC_MIN:
        if not add_extension():
            break

    # Aparamento pos-complemento: se passou do teto (topico 1 com titulo em
    # 2 linhas), descarta frases do miolo que menos afastam do teto,
    # nunca deixando o topico abaixo de 360 palavras.
    while total > topic_max and len(sentences) > 2:
        excess = total - topic_max
        best_idx, best_new = None, None
        for i, s in enumerate(sentences):
            if i <= 1 or i >= len(sentences) - 2:
                continue
            new_total = total - words(s)
            if new_total < TOPIC_MIN:
                continue
            if best_idx is None or abs(new_total - topic_max) < abs(best_new - topic_max):
                best_idx, best_new = i, new_total
        if best_idx is None:
            break
        dropped.append(sentences.pop(best_idx))
        total = sum(words(s) for s in sentences)
    packed = None
    if sentences:
        via_frases = pack_topic_sentences(sentences)
        if via_frases is not None:
            packed, dropped_extra = via_frases
            dropped.extend(dropped_extra)
    if packed is None:
        packed = pack_topic(sentences) if sentences else None
    # Ajuste ganancioso de alinhamento: se houver quebra no meio de frase,
    # tenta descartar a frase cruzada pela quebra; mantem apenas se o numero
    # de quebras no meio diminuir (max. 4 iteracoes).
    if packed is not None:
        def mid_breaks(paras):
            return sum(1 for k in break_kinds(paras) if k == 0)

        current_mid = mid_breaks(packed)
        for _ in range(4):
            if current_mid == 0:
                break
            sizes = [words(p) for p in packed]
            kinds = break_kinds(packed)
            bad_at = next(i for i, k in enumerate(kinds) if k == 0)
            word_offset = sum(sizes[: bad_at + 1])
            # Localiza a frase que contem a quebra.
            spans, acc = [], 0
            for s in sentences:
                spans.append((acc, acc + words(s)))
                acc += words(s)
            target_idx = next((i for i, (a, b) in enumerate(spans) if a < word_offset < b), None)
            if target_idx is None or not (1 < target_idx < len(sentences) - 2):
                break
            if sum(words(s) for s in sentences) - words(sentences[target_idx]) < TOPIC_MIN:
                break
            trial = sentences[:target_idx] + sentences[target_idx + 1:]
            trial_packed = pack_topic(trial)
            if trial_packed is None:
                break
            trial_mid = mid_breaks(trial_packed)
            if trial_mid >= current_mid:
                break
            dropped.append(sentences[target_idx])
            sentences = trial
            total = sum(words(s) for s in sentences)
            packed = trial_packed
            current_mid = trial_mid
    # Guarda de altura estimada do PDF: contagem de palavras nao garante
    # linhas (palavras longas quebram mais). Estima linhas por caracteres
    # (76/linha, conservador) e, se estourar a capacidade da pagina,
    # descarta frases do miolo ate caber (sem baixar de 360 palavras).
    if packed is not None:
        import math

        def est_body_height(paras):
            # Linhas estimadas sobre o total de caracteres (84/linha aproxima
            # a quebra real do jsPDF; por paragrafo superestimava sempre).
            lines = math.ceil(sum(len(p) for p in paras) / 84)
            return lines * (10.8 * 1.45) + PARA_GAP_TOTAL

        heading_lines = math.ceil(len(heading) / 52)
        capacity = (615.89 if is_first else 689.89) - (heading_lines * 17.82 + 20)
        guard = 0
        while packed is not None and est_body_height(packed) > capacity and guard < 6:
            guard += 1
            total = sum(words(s) for s in sentences)
            cands = [(drop_score(s, i, len(sentences)), i) for i, s in enumerate(sentences)]
            dropped_idx = None
            for _, idx in sorted(cands, reverse=True):
                if total - words(sentences[idx]) >= TOPIC_MIN:
                    dropped_idx = idx
                    break
            if dropped_idx is None:
                # Fallback fino: remove uma clausula interior (6-14 palavras)
                # de uma frase do miolo, o suficiente para caber na pagina.
                clause_done = False
                for _, idx in sorted(cands, reverse=True):
                    if idx <= 1 or idx >= len(sentences) - 2:
                        continue
                    clauses = split_clauses(sentences[idx])
                    if len(clauses) < 2:
                        continue
                    for ci in range(1, len(clauses)):
                        cw = words(clauses[ci])
                        if 5 <= cw <= 16 and total - cw >= TOPIC_MIN:
                            rest = clauses[:ci] + clauses[ci + 1:]
                            joined = " ".join(rest)
                            if joined.rstrip().endswith(","):
                                joined = joined.rstrip()[:-1] + "."
                            sentences[idx] = joined
                            clause_done = True
                            break
                    if clause_done:
                        break
                if not clause_done:
                    break
                total = sum(words(s) for s in sentences)
                packed = pack_topic(sentences)
                continue
            dropped.append(sentences.pop(dropped_idx))
            total = sum(words(s) for s in sentences)
            packed = pack_topic(sentences)
    # Ajuste fino: se a particao falhar, completa (se < 360) ou descarta a
    # melhor frase do miolo (se > 360), ate 8 tentativas.
    attempts = 0
    while packed is None and attempts < 8 and len(sentences) > 2:
        attempts += 1
        if total < TOPIC_MIN:
            if not add_extension():
                break
        elif total > TOPIC_MIN:
            cands = [(drop_score(s, i, len(sentences)), i) for i, s in enumerate(sentences)]
            worst = max(cands)[1]
            dropped.append(sentences.pop(worst))
            total -= words(dropped[-1])
        else:
            break
        packed = pack_topic(sentences)
    return packed, dropped, added, total


def normalize_lesson(content, lesson_idx, fname):
    header, topics = parse_lesson(content)
    if header is None:
        return None, [f"aula {lesson_idx}: SEM cabecalho institucional"]
    if len(topics) != TOPICS:
        return None, [f"aula {lesson_idx}: {len(topics)} topicos (esperados {TOPICS}) — ignorada"]
    report = []
    new_topics = []
    ok = True
    for ti, topic in enumerate(topics, 1):
        exts = CUSTOM_EXTENSIONS.get((fname, lesson_idx, ti), [])
        # Topico 1 com titulo longo quebra em 2 linhas na pagina 1 do PDF:
        # teto menor garante caber na fonte-base sem sobrar para a pagina 2.
        topic_max = 372 if (ti == 1 and len(topic["heading"]) > 54) else TOPIC_MAX
        import zlib

        seed_key = (header.split("\n")[0] + "|" + topic["heading"]).encode("utf-8")
        packed, dropped, added, total = normalize_topic(
            topic["heading"], topic["paras"], exts,
            seed_offset=zlib.crc32(seed_key) % 97, topic_max=topic_max,
            lesson_title=header.split("\n")[0], is_first=(ti == 1),
        )
        if packed is None:
            ok = False
            report.append(f"aula {lesson_idx} t{ti}: FALHOU ao agrupar (total={total})")
            continue
        counts = [words(p) for p in packed]
        report.append(
            f"aula {lesson_idx} t{ti}: total={total} paras={counts} "
            f"descartadas={len(dropped)} complementos={len(added)}"
        )
        for d in dropped:
            report.append(f"    - DESCARTADA ({words(d)}p): {d[:110]}")
        new_topics.append((topic["heading"], packed))
    if not ok or len(new_topics) != TOPICS:
        return None, report
    body = []
    for heading, paras in new_topics:
        body.append(heading)
        body.extend(paras)
    return header + "\n\n" + "\n\n".join(body), report


def main():
    args = sys.argv[1:]
    apply = "--apply" in args
    log_path = None
    if "--log" in args:
        log_path = args[args.index("--log") + 1]
    paths = [a for a in args if not a.startswith("--") and a != log_path]
    if not paths:
        print(__doc__)
        return 2
    fname = paths[0].split("/")[-1]
    src = open(paths[0], encoding="utf-8").read()
    matches = list(re.finditer(r"content:\s*`([^`]*)`", src, flags=re.S))
    if not matches:
        # Formato array (familia/, sexologia/, idosos/, teologia/, trg/):
        # literais de template soltos; so contam os que sao aulas completas.
        matches = [m for m in re.finditer(r"`([^`]*)`", src, flags=re.S)
                   if "WR-EDU" in m.group(1) and len(m.group(1)) > 500]
    print(f"{paths[0]}: {len(matches)} aulas")
    new_contents = {}
    all_report = []
    for idx, m in enumerate(matches, 1):
        novo, report = normalize_lesson(m.group(1), idx, fname)
        all_report.extend(report)
        if novo is not None:
            new_contents[idx] = novo
    for line in all_report:
        print(line)
    if log_path:
        open(log_path, "w", encoding="utf-8").write("\n".join(all_report))
    if apply and len(new_contents) == len(matches):
        out = src
        for idx in sorted(new_contents, reverse=True):
            m = matches[idx - 1]
            out = out[: m.start(1)] + new_contents[idx] + out[m.end(1):]
        open(paths[0], "w", encoding="utf-8").write(out)
        print(f"APLICADO: {len(new_contents)} aulas normalizadas em {paths[0]}")
    elif apply:
        print("Nao aplicado: nem todas as aulas normalizaram (ver relatorio).")
    return 0


if __name__ == "__main__":
    sys.exit(main())

    sys.exit(main())
