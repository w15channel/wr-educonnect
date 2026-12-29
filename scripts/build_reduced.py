#!/usr/bin/env python3
"""Constroi uma aula completa (cabecalho + 6 topicos x 6 paragrafos) num
arquivo de curso em formato reduzido, preservando o paragrafo-descricao
original como primeiro paragrafo do topico 1.

Uso: build_reduced.py <modN.js> <aula 1-based> <spec.txt>
Formato da spec:
  TITULO: <titulo em maiusculas>
  ## 1. <cabeca do topico 1>
  paragrafos do topico 1 (sem contar a descricao preservada)...
  ## 2. <cabeca do topico 2>
  ...
"""
import re
import sys

path, lesson_idx, spec_path = sys.argv[1], int(sys.argv[2]), sys.argv[3]
src = open(path, encoding="utf-8").read()
spans = [(m.start(1), m.end(1)) for m in re.finditer(r"`([^`]*)`", src, flags=re.S)]
a, b = spans[lesson_idx - 1]
original = " ".join(src[a:b].split())

spec = open(spec_path, encoding="utf-8").read()
title = re.search(r"^TITULO:\s*(.+)$", spec, flags=re.M).group(1).strip()
assert original[: len(title)] == title, f"titulo nao casa com o original: {title!r} vs {original[:60]!r}"
description = original[len(title):].strip()

topics = []
for chunk in re.split(r"^##\s+", spec, flags=re.M)[1:]:
    lines = chunk.strip().splitlines()
    heading = re.sub(r"^\d+\.\s*", "", " ".join(lines[0].split()))
    paras = [" ".join(p.split()) for p in "\n".join(lines[1:]).split("\n\n") if p.strip()]
    topics.append((heading, paras))
assert len(topics) == 6, f"esperados 6 topicos, obtidos {len(topics)}"

header = f"{title.upper()}\nProf. William Ribeiro | WR-EDU® | Instituto de Desenvolvimento Humano\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
blocks = [header]
for i, (heading, paras) in enumerate(topics, 1):
    blocks.append(f"{i}. {heading}")
    if i == 1:
        blocks.append(description)
    blocks.extend(paras)

new_content = "\n\n".join(blocks)
src = src[:a] + new_content + src[b:]
open(path, "w", encoding="utf-8").write(src)
print(f"aula {lesson_idx} construida: topicos={len(topics)}, paras={[len(p) for _, p in topics]}")
