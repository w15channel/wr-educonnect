#!/usr/bin/env python3
"""
Extensao da adequacao de SENTIDO (2026-12-31) aos demais cursos.

Mesmo pipeline de scripts/adequar_apostilas_sentido.py (TC, Familia e
Psicanalise, ja publicado): remove frases-banco, frases frequentes no
curso (8+ aulas), repetidas na aula e parafrases redundantes; reagrupa
em 6 paragrafos cortando somente em fins de frase. Novidades desta
extensao, calibradas pelo inventario dos cursos restantes:

- remove "esqueletos" com o titulo citado (ex.: '"Titulo" convida a
  olhar...'), frases cujo texto fora das aspas ocorre 8+ vezes no curso;
- operacoes autorais por topico em
  scripts/apostilas_sentido_dados/ext_dados.json: suplementos (frases
  inseridas a 65% do topico), cortes de frases concretas
  (drop_sentences), substituicao de frase corrida por prosa completa
  (replace_sentences), reescrita integral de topico quando o texto
  limpo nao sustenta a pagina (rewrite_topics) e troca de paragrafo
  (rewrite_paragraphs).

Cursos (pastas sob src/lib/apostila/): 12 completos x 50 aulas e os
15 educacionais x 25 aulas. Apos aplicar, rotear o curso no guard
permanente (src/lib/apostila/generatorCriteria.test.js) para o
caminho de sentido (expectLessonReadySense).

Uso: python3 scripts/adequar_apostilas_sentido_ext.py [--apply]
     [--courses pasta1,pasta2,...] [--out /tmp/ext_cleaned.json]
Sem --apply nao grava nada no repo; escreve o corpus limpo em --out
(para medicao de pagina) e relata estatisticas + violacoes de criterio.
"""
import os, re, sys, json
from collections import Counter, defaultdict

_HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(_HERE, 'adequar_apostilas_sentido.py')).read()
_g = {}
exec(_src.split('import os as _os')[0], _g)
parse_lesson = _g['parse_lesson']
split_sentences = _g['split_sentences']
clean_topic_sentences = _g['clean_topic_sentences']
regroup = _g['regroup']
rebuild = _g['rebuild']
norm_key = _g['norm_key']
words = _g['words']

LIT_RE = re.compile(r'`[^`]*`', re.S)
DADOS = json.load(open(os.path.join(_HERE, 'apostilas_sentido_dados', 'ext_dados.json')))
SUPPLEMENTS = DADOS.get('suplementos', {})
DROP_SENTENCES = {k: {norm_key(s) for s in v} for k, v in DADOS.get('drop_sentences', {}).items()}
REPLACE_SENTENCES = {
    k: {norm_key(old): new for old, new in v.items()}
    for k, v in DADOS.get('replace_sentences', {}).items()
}
REWRITE_TOPICS = DADOS.get('rewrite_topics', {})
REWRITE_PARAGRAPHS = DADOS.get('rewrite_paragraphs', {})

FULL_COURSES = ['aba', 'act', 'contacao', 'dbt', 'hipnoterapia', 'idosos',
                'logoterapia', 'mindfulness', 'neurociencia', 'sexologia',
                'teologia', 'trg']
EDU_COURSES = ['autoestima-autoimagem', 'casais', 'comunicacao-assertiva',
               'criatividade-solucao-problemas', 'falar-em-publico', 'filhos',
               'financas-familia', 'gestao-emocional-estresse',
               'habitos-produtividade', 'lideranca-equipes', 'noivos', 'novos',
               'sexualidade', 'sono-qualidade-vida', 'tecnicas-estudo-aprendizagem']


def course_path(folder, mod):
    if folder in EDU_COURSES:
        return f'src/lib/apostila/educacionais/{folder}/mod{mod}.js'
    return f'src/lib/apostila/{folder}/mod{mod}.js'


def course_mods(folder):
    return range(1, 6) if folder in EDU_COURSES else range(1, 11)


def extract_lessons(folder):
    lessons = []
    for m in course_mods(folder):
        text = open(course_path(folder, m)).read()
        lits = [x[1:-1] for x in LIT_RE.findall(text)]
        for n, content in enumerate(lits, 1):
            lessons.append({'id': f'{folder}-mod{m}-a{n}', 'folder': folder,
                            'mod': m, 'aula': n,
                            'title': content.split('\n')[0], 'content': content})
    return lessons


def skeleton_key(sentence):
    """Esqueleto de frase que abre citando o titulo entre aspas."""
    m = re.match(r'^[\u201c"“][^\u201d”"]*[\u201d”"]\s*(.*)$', sentence.strip(), re.S)
    if not m:
        return None
    k = norm_key(m.group(1))
    return k if len(k.split()) >= 7 else None


def course_frequencies(lessons):
    per_lesson = defaultdict(set)
    skel_occ = Counter()
    for l in lessons:
        _, topics = parse_lesson(l['content'])
        for t in topics:
            for s in split_sentences(' '.join(t['paras'])):
                if words(s) >= 7:
                    per_lesson[norm_key(s)].add(l['id'])
                sk = skeleton_key(s)
                if sk:
                    skel_occ[sk] += 1
    freq = {k: len(v) for k, v in per_lesson.items()}
    # Esqueleto repetido 8+ vezes no curso vira template, mesmo que
    # concentrado em poucas aulas (varios topicos por aula).
    skel_freq = {k for k, c in skel_occ.items() if c >= 8}
    return freq, skel_freq


def process_course(folder, out_cleaned):
    lessons = extract_lessons(folder)
    course_freq, skel_freq = course_frequencies(lessons)
    drop_stats = Counter()
    violations = []
    totals = []
    for l in lessons:
        header, topics = parse_lesson(l['content'])
        lesson_seen = set()
        for ti, t in enumerate(topics):
            key = f"{l['id']}|{ti + 1}"
            if key in REWRITE_TOPICS:
                paras = [p.strip() for p in REWRITE_TOPICS[key].split('\n\n') if p.strip()]
                assert len(paras) == 6, (key, len(paras))
                t['paras'] = paras
                for s in split_sentences(' '.join(paras)):
                    if words(s) >= 7:
                        lesson_seen.add(norm_key(s))
                totals.append(sum(words(p) for p in paras))
                continue
            sents = split_sentences(' '.join(t['paras']))
            if key in REPLACE_SENTENCES:
                rep = REPLACE_SENTENCES[key]
                expanded = []
                for s in sents:
                    if norm_key(s) in rep:
                        drop_stats['substituida'] += 1
                        expanded.extend(split_sentences(rep[norm_key(s)]))
                    else:
                        expanded.append(s)
                sents = expanded
            drops = DROP_SENTENCES.get(key, set())
            if drops:
                before = len(sents)
                sents = [s for s in sents if norm_key(s) not in drops]
                drop_stats['corte_autoral'] += before - len(sents)
            if skel_freq:
                kept_s = []
                for s in sents:
                    sk = skeleton_key(s)
                    if sk and sk in skel_freq:
                        drop_stats['esqueleto_titulo'] += 1
                        continue
                    kept_s.append(s)
                sents = kept_s
            kept = clean_topic_sentences(sents, course_freq, lesson_seen, drop_stats)
            supp = SUPPLEMENTS.get(key)
            if supp:
                have = {norm_key(s) for s in kept}
                ss = [s for s in split_sentences(supp)
                      if words(s) > 3 and norm_key(s) not in have]
                pos = int(len(kept) * 0.65)
                kept = kept[:pos] + ss + kept[pos:]
                for s in ss:
                    if words(s) >= 7:
                        lesson_seen.add(norm_key(s))
            t['paras'] = regroup(kept)
            if key in REWRITE_PARAGRAPHS:
                for idx, text in REWRITE_PARAGRAPHS[key].items():
                    t['paras'][int(idx) - 1] = text.strip()
            tw = sum(words(p) for p in t['paras'])
            totals.append(tw)
            if len(t['paras']) != 6:
                violations.append(f'{key}: {len(t["paras"])} paragrafos')
            for pi, p in enumerate(t['paras']):
                w = words(p)
                if w < 20 or w > 95:
                    violations.append(f'{key} p{pi + 1}: {w} palavras')
                if not re.search(r'[.!?]["”)]?$', p.strip()):
                    violations.append(f'{key} p{pi + 1}: sem ponto final')
                first = p.strip()[:1]
                if not (first.isupper() or first.isdigit() or first in '"“('):
                    violations.append(f'{key} p{pi + 1}: inicio invalido')
        out_cleaned[l['id']] = rebuild(header, topics)
    totals.sort()
    stats = {'aulas': len(lessons), 'drops': dict(drop_stats),
             'min': totals[0], 'p10': totals[len(totals) // 10],
             'mediana': totals[len(totals) // 2], 'max': totals[-1],
             'violacoes': violations[:20], 'n_violacoes': len(violations)}
    return stats, lessons


def _norm_title(s):
    s = re.sub(r'^Aula \d+\s*—\s*', '', s.strip())
    return ' '.join(s.upper().split())


def apply_files(cleaned, lessons_by_folder):
    for folder, lessons in lessons_by_folder.items():
        by_mod = defaultdict(list)
        for l in lessons:
            by_mod[l['mod']].append(l)
        for m, items in sorted(by_mod.items()):
            items.sort(key=lambda l: l['aula'])
            path = course_path(folder, m)
            text = open(path).read()
            lits = list(LIT_RE.finditer(text))
            assert len(lits) == len(items), (path, len(lits), len(items))
            out, last = [], 0
            for l, mm in zip(items, lits):
                content = cleaned[l['id']]
                assert '`' not in content and '${' not in content, l['id']
                first = content.split('\n')[0]
                assert _norm_title(first) == _norm_title(l['title']), (l['id'], first, l['title'])
                out.append(text[last:mm.start()])
                out.append('`' + content + '`')
                last = mm.end()
            out.append(text[last:])
            open(path, 'w').write(''.join(out))
            print('gravado', path)


def main():
    args = sys.argv[1:]
    apply_mode = '--apply' in args
    courses = None
    out_path = '/tmp/ext_cleaned.json'
    for i, a in enumerate(args):
        if a == '--courses' and i + 1 < len(args):
            courses = args[i + 1].split(',')
        if a == '--out' and i + 1 < len(args):
            out_path = args[i + 1]
    folders = courses or (FULL_COURSES + EDU_COURSES)
    cleaned = {}
    meta = {}
    all_lessons = {}
    for folder in folders:
        stats, lessons = process_course(folder, cleaned)
        all_lessons[folder] = lessons
        for l in lessons:
            meta[l['id']] = {'course': folder, 'path': course_path(folder, l['mod'])}
        print(folder, json.dumps(stats, ensure_ascii=False))
    json.dump(cleaned, open(out_path, 'w'), ensure_ascii=False)
    json.dump(meta, open('/tmp/ext_cleaned_meta.json', 'w'), ensure_ascii=False)
    print('corpus seco em', out_path, '| aulas:', len(cleaned))
    if apply_mode:
        apply_files(cleaned, all_lessons)
        print('ARQUIVOS GRAVADOS')


if __name__ == '__main__':
    main()
