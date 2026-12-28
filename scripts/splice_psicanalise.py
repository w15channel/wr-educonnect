#!/usr/bin/env python3
"""Emenda complementos autorais numa aula legado da Psicanalise:
adiciona cabecalho institucional e insere paragrafos novos ao final de
cada topico, preservando titulos e paragrafos existentes.
Uso: splice_psicanalise.py <modN.js> <aula 1-based> <additions.txt> <TITULO DA AULA>"""
import re
import sys

path, lesson_idx, add_path, title = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
src = open(path, encoding="utf-8").read()
spans = [(m.start(1), m.end(1)) for m in re.finditer(r"`([^`]*)`", src, flags=re.S)]
a, b = spans[lesson_idx - 1]
content = src[a:b]

add_text = open(add_path, encoding="utf-8").read()
additions = {}
current = None
buf = []


def flush():
    if current and buf:
        para = " ".join(" ".join(buf).split())
        if para:
            additions.setdefault(current, []).append(para)


for raw_line in add_text.splitlines():
    line = raw_line.strip()
    m = re.match(r"^T(\d):\s*$", line)
    if m:
        flush()
        buf = []
        current = int(m.group(1))
        additions.setdefault(current, [])
    elif not line:
        flush()
        buf = []
    elif current:
        buf.append(line)
flush()

blocks = [bl.strip() for bl in re.split(r"\n\s*\n", content) if bl.strip()]
header = f"{title}\nProf. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
out = [header]
topic_no = 0
pending = []
for block in blocks:
    flat = " ".join(block.split())
    if re.match(r"^[1-6]\.\s", flat):
        out.extend(pending)
        pending = []
        topic_no += 1
        out.append(flat)
        pending.extend(additions.get(topic_no, []))
    else:
        pending.append(flat)
out.extend(pending)
new_content = "\n\n".join(out)
src = src[:a] + new_content + src[b:]
open(path, "w", encoding="utf-8").write(src)
print(f"aula {lesson_idx} emendada: topicos={topic_no}, complementos={ {k: len(v) for k, v in additions.items()} }")
