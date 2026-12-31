#!/usr/bin/env python3
"""
Adequacao de SENTIDO das apostilas de TCC, Aconselhamento Familiar e
Psicanalise (2026-12-30; ver docs/auditoria-sentido-apostilas-tres-cursos.md).

O que faz, por topico:
- remove frases-banco (padroes parametrizados + frases repetidas em 8+
  aulas do curso) e fragmentos de preenchimento (<=3 palavras);
- remove frases repetidas dentro da aula e parafrases redundantes
  (Jaccard >= 0,60 contra frase ja mantida no topico);
- insere, quando necessario para a pagina cheia, frases complementares
  autorais sob medida (scripts/apostilas_sentido_dados/suplementos.json);
- substitui as aulas mod5-a2..a5 do TCC pela reescrita em
  scripts/apostilas_sentido_dados/mod5-a{n}.txt (molde repetido);
- reagrupa as frases em 6 paragrafos quebrando somente em fins de frase
  (nunca no meio da frase, nunca repetindo palavras para completar).

Distribuicao que se mantem: 6 topicos x 6 paragrafos, 1 topico por
pagina no PDF (6 paginas/aula). Criterio permanente correspondente:
src/lib/apostila/generatorCriteria.test.js (expectLessonReadySense);
normalizacao em execucao: src/lib/apostilaStructure.js. Idempotente:
frases de suplemento ja presentes no topico sao ignoradas.

Uso:  python3 scripts/adequar_apostilas_sentido.py [--apply]
Sem --apply apenas relata as estatisticas do que mudaria.
"""
import re, sys, json, unicodedata
from collections import Counter, defaultdict

ABBREV = {"dr","dra","sr","sra","prof","profa","etc","ex","pág","cap","vol","vols","nº","vs","art","arts","inc","par","al","fl","p","ed","org","apud","cf","fig","tab","seg","ter","min","máx"}

def words(t): return len(t.split())
def norm_acc(s):
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9\s-]', ' ', s.lower()).split()

def norm_key(s): return ' '.join(norm_acc(s))

# --- padroes de frases-banco (sobre texto normalizado sem acentos) ---
BANK_PATTERNS = [
    r'^esse cuidado com .*sustenta uma pratica',
    r'^ao aprofundar .*o aluno amplia seu repertorio',
    r'nao se esgota na teoria',
    r'deixa de ser apenas um conteudo da aula e se transforma em criterio',
    r'^quando .*e trabalhado em .*com rigor e sensibilidade o aluno desenvolve seguranca',
    r'^investir tempo em .*significa construir uma base solida',
    r'^esse aprofundamento em .*tambem protege o aluno',
    r'sera retomado em casos praticos e discussoes supervisionadas',
    r'^tratar .*com esse nivel de cuidado fortalece',
    r'^e esse conjunto de atencao a .*que diferencia uma atuacao',
    r'^esse cuidado constante com .*faz diferenca em toda a trajetoria',
    r'^cada passo em .*fortalece a base para os proximos conteudos',
    r'^esse estudo de .*reforca a base tecnica do aluno',
    r'^a pratica supervisionada consolida',
    r'^revisar .*evita erros e fortalece a conducao',
    # familia
    r'^a pratica deliberada',
    r'^essa pratica deliberada e acompanhada e o que transforma conteudo de aula',
    r'^profissionais que dominam esses conceitos',
    r'^profissionais que observam com metodo enxergam',
    r'^a fundamentacao apresentada sustenta decisoes profissionais seguras',
    r'^essa base de conhecimento orienta observacoes que respeitam',
    r'^trabalhar esses elementos com clareza e sensibilidade e o que protege familias',
    r'^trabalhar essas dimensoes com tecnica e sensibilidade e o que protege',
    r'^para o profissional, .* competencia de [a-z]',
    r'^esta aula propoe desenvolver essa competencia',
    r'^e o que transforma conteudo de aula em competencia',
    r'^essa pratica deliberada e acompanhada',
]
BANK_RE = [re.compile(p) for p in BANK_PATTERNS]
def is_bank(sent):
    k = norm_key(sent)
    return any(r.search(k) for r in BANK_RE)

HEADING_RE = re.compile(r'^([1-6])\.\s+(.+)$')

def split_sentences(text):
    text = ' '.join(text.split())
    # Repara quebras falsas: ponto final seguido de minuscula (artefato do fatiamento por palavras)
    def repair(m):
        prev = m.group(1)
        if prev.lower().strip('.,;:') in ABBREV: return m.group(0)
        return prev + ' '
    text = re.sub(r"([A-Za-zÀ-ÿ])\.\s+([a-zà-ÿ])", lambda m: m.group(0) if m.group(1).lower() in ABBREV else m.group(1)+' '+m.group(2), text)
    parts = []
    _last = 0
    for _m in re.finditer(r'(?P<end>[.!?]["”)]?)\s+(?=[A-ZÀ-Þ"“(])', text):
        _e = _m.end('end')
        parts.append(text[_last:_e]); _last = _m.end()
    parts.append(text[_last:])
    out = []
    for part in parts:
        part = part.strip()
        if not part: continue
        prev_word = out[-1].split()[-1].strip('.,;:\"”') if out else ''
        if out and prev_word.lower() in ABBREV:
            out[-1] = out[-1] + ' ' + part
        else:
            out.append(part)
    if out and not re.search(r'[.!?]["”)]?$', out[-1]):
        out[-1] = out[-1] + '.'
    return out

def parse_lesson(content):
    blocks = [b.strip() for b in re.split(r'\n\s*\n', content) if b.strip()]
    header, topics = None, []
    for block in blocks:
        lines = [ln.strip() for ln in block.split('\n') if ln.strip()]
        if header is None and any('WR-EDU' in ln for ln in lines):
            header = lines; continue
        m = HEADING_RE.match(' '.join(lines[0].split())) if lines else None
        if m and m.group(2) == m.group(2).upper() and words(m.group(2)) <= 16:
            topics.append({'heading': lines[0], 'title': m.group(2).strip(), 'paras': []})
            if len(lines) > 1: topics[-1]['paras'].append(' '.join(lines[1:]))
            continue
        flat = ' '.join(block.split())
        m = HEADING_RE.match(flat)
        if m and m.group(2) == m.group(2).upper() and words(m.group(2)) <= 16:
            topics.append({'heading': flat, 'title': m.group(2).strip(), 'paras': []})
        elif topics:
            topics[-1]['paras'].append(flat)
    return header, topics

def jaccard(a, b):
    A, B = set(a), set(b)
    if not A or not B: return 0.0
    return len(A & B) / len(A | B)

def clean_topic_sentences(sents, course_freq, lesson_seen, drop_stats):
    kept = []
    kept_tokens = []
    for s in sents:
        w = words(s)
        if w <= 3:
            drop_stats['fragmento'] += 1; continue
        if is_bank(s):
            drop_stats['banco'] += 1; continue
        k = norm_key(s)
        if w >= 7 and course_freq.get(k, 0) >= 8:
            drop_stats['frequente_curso'] += 1; continue
        if w >= 7 and k in lesson_seen:
            drop_stats['repetida_aula'] += 1; continue
        toks = norm_acc(s)
        dup = False
        if w >= 8:
            for kt in kept_tokens:
                if jaccard(toks, kt) >= 0.60:
                    dup = True; break
        if dup:
            drop_stats['parafrase_redundante'] += 1; continue
        kept.append(s); kept_tokens.append(toks)
        if w >= 7: lesson_seen.add(k)
    return kept

def regroup(sents, n_groups=6):
    """DP: particiona frases contiguas em n_groups minimizando desvio de 62 palavras."""
    n = len(sents)
    if n == 0: return []
    G = min(n_groups, n)
    amb = [words(s) for s in sents]
    total = sum(amb); target = total / G
    # custo(i,j) = desvio do grupo sents[i:j]
    INF = float('inf')
    dp = [[INF]*(n+1) for _ in range(G+1)]
    parent = [[-1]*(n+1) for _ in range(G+1)]
    dp[0][0] = 0
    pref = [0]
    for x in amb: pref.append(pref[-1]+x)
    for g in range(1, G+1):
        for j in range(g, n+1):
            for i in range(g-1, j):
                if dp[g-1][i] == INF: continue
                gw = pref[j]-pref[i]
                c = dp[g-1][i] + (gw-target)**2
                if gw < 38: c += ((38-gw)*5)**2
                if gw > 85: c += ((gw-85)*5)**2
                if c < dp[g][j]:
                    dp[g][j] = c; parent[g][j] = i
    groups = []
    j = n
    for g in range(G, 0, -1):
        i = parent[g][j]
        groups.append(' '.join(sents[i:j]))
        j = i
    return list(reversed(groups))

def rebuild(header, topics):
    parts = ['\n'.join(header)]
    for t in topics:
        parts.append(t['heading'])
        parts.append('\n\n'.join(t['paras']))
    return '\n\n'.join(parts)

import os as _os
_BASE = _os.path.dirname(_os.path.abspath(__file__))
_DADOS = _os.path.join(_BASE, 'apostilas_sentido_dados')
SUPPLEMENTS = json.load(open(_os.path.join(_DADOS, 'suplementos.json')))
MOD5_REWRITE = {}
for _n in (2, 3, 4, 5):
    MOD5_REWRITE[f'mod5-a{_n}'] = open(_os.path.join(_DADOS, f'mod5-a{_n}.txt')).read()
print(f'suplementos: {len(SUPPLEMENTS)} | mod5 reescrito: {sorted(MOD5_REWRITE)}')

def extract_repo_lessons():
    lessons = []
    lits_re = re.compile(r'`[^`]*`', re.S)
    for m in range(1, 11):
        text = open(f'src/lib/apostila/mod{m}.js').read()
        ids = re.findall(r"id: '(mod\d+-a\d)'", text)
        lits = [x[1:-1] for x in lits_re.findall(text)]
        assert len(ids) == len(lits) == 5, (f'mod{m}.js', len(ids), len(lits))
        for lid, content in zip(ids, lits):
            lessons.append({'id': lid, 'course': 'tcc', 'title': content.split('\n')[0], 'content': content})
    for course, prefix, folder in [('aconselhamento-familiar', 'familia', 'familia'),
                                   ('psicanalise', 'psicanalise', 'psicanalise')]:
        for m in range(1, 11):
            text = open(f'src/lib/apostila/{folder}/mod{m}.js').read()
            lits = [x[1:-1] for x in lits_re.findall(text)]
            assert len(lits) == 5, (folder, m, len(lits))
            for n, content in enumerate(lits, 1):
                lessons.append({'id': f'{prefix}-mod{m}-a{n}', 'course': course,
                                'title': content.split('\n')[0], 'content': content})
    return lessons

def _norm_title(s):
    s = re.sub(r'^Aula \d+\s*—\s*', '', s.strip())
    return ' '.join(s.upper().split())
def apply_files(cleaned, lessons):
    from collections import defaultdict as _dd
    files = _dd(list)
    for l in lessons:
        m = re.search(r'mod(\d+)-a(\d+)$', l['id'])
        mod, aula = int(m.group(1)), int(m.group(2))
        if l['course'] == 'tcc': path = f'src/lib/apostila/mod{mod}.js'
        elif l['course'] == 'aconselhamento-familiar': path = f'src/lib/apostila/familia/mod{mod}.js'
        else: path = f'src/lib/apostila/psicanalise/mod{mod}.js'
        files[path].append((aula, l))
    for path, items in sorted(files.items()):
        items.sort()
        text = open(path).read()
        lits = list(LIT_RE.finditer(text))
        assert len(lits) == len(items) == 5, (path, len(lits), len(items))
        out, last = [], 0
        for (aula, l), m in zip(items, lits):
            content = cleaned[l['id']]
            assert '`' not in content and '${' not in content, l['id']
            first = content.split('\n')[0]
            assert _norm_title(first) == _norm_title(l['title']), (l['id'], first, l['title'])
            out.append(text[last:m.start()])
            out.append('`' + content + '`')
            last = m.end()
        out.append(text[last:])
        open(path, 'w').write(''.join(out))
        print('gravado', path)

def main():
    lessons = extract_repo_lessons()
    by_course = defaultdict(list)
    for l in lessons: by_course[l['course']].append(l)
    course_freq = {}
    for c, ls in by_course.items():
        freq = Counter(); per_lesson = defaultdict(set)
        for l in ls:
            _, topics = parse_lesson(l['content'])
            for t in topics:
                for s in split_sentences(' '.join(t['paras'])):
                    k = norm_key(s)
                    if words(s) >= 7: per_lesson[k].add(l['id'])
        course_freq[c] = {k: len(v) for k, v in per_lesson.items()}
    stats = {}
    samples = []
    cleaned = {}
    for c, ls in by_course.items():
        drop = Counter()
        buckets = Counter()
        totals = []
        for l in ls:
            header, topics = parse_lesson(MOD5_REWRITE.get(l['id'], l['content']))
            lesson_seen = set()
            for ti, t in enumerate(topics):
                sents = split_sentences(' '.join(t['paras']))
                kept = clean_topic_sentences(sents, course_freq[c], lesson_seen, drop)
                supp = SUPPLEMENTS.get(f"{l['id']}|{ti+1}")
                if supp:
                    _kept_keys = {norm_key(s) for s in kept}
                    ss = [s for s in split_sentences(supp) if words(s) > 3 and norm_key(s) not in _kept_keys]
                    pos = int(len(kept)*0.65)
                    kept = kept[:pos] + ss + kept[pos:]
                t['paras'] = regroup(kept)
                tw = sum(words(p) for p in t['paras'])
                totals.append(tw)
                buckets['<280' if tw<280 else '280-319' if tw<320 else '320-359' if tw<360 else '360-399' if tw<400 else '>=400'] += 1
            cleaned[l['id']] = rebuild(header, topics)
            if l['id'] in ('familia-mod7-a2','psicanalise-mod6-a3','mod3-a2') and len(samples)<3:
                samples.append((l['id'], rebuild(header, topics)))
        totals.sort()
        stats[c] = {'drops': dict(drop), 'buckets': dict(buckets), 'min': totals[0], 'p10': totals[len(totals)//10], 'mediana': totals[len(totals)//2], 'max': totals[-1]}
    print(json.dumps(stats, ensure_ascii=False, indent=1))
    if '--apply' in sys.argv:
        apply_files(cleaned, lessons)
        print('ARQUIVOS GRAVADOS')

main()
