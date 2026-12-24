#!/usr/bin/env python3
"""Monta os mini vídeos animados do lobby — 10 segundos em loop, com narração.

Uso:
  python3 scripts/build_animated_lobby_videos.py             # incremental: constrói só o que falta
  python3 scripts/build_animated_lobby_videos.py --force     # reconstrói tudo
  python3 scripts/build_animated_lobby_videos.py --only <slug>

Entradas (geradas fora do repositório, em public/videos/src/anim/):
  <slug>-a.png     cena realista A (pessoas interagindo, essência do curso)
  <slug>-b.png     cena realista B (segundo momento da mesma interação)
  nar-<slug>.mp3   narração pt-BR de ~10 s (voz escolhida pelo usuário)
Saída: public/videos/anim-<slug>.mp4 (1280x720, h264 + AAC, 10,0 s exatos).

Estrutura do loop (perfeito, sem salto):
  0,0–4,0 s  cena A com zoom lento de entrada
  3,4–4,0 s  fusão suave para a cena B
  4,0–6,6 s  cena B com zoom lento de entrada
  6,0–6,6 s  fusão suave de volta à cena A
  6,6–10,0 s cena A com zoom de saída até o enquadramento inicial
  O primeiro e o último quadro são idênticos → loop contínuo.
"""
import argparse
import os
import subprocess
import sys

try:
    import imageio_ffmpeg
    FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
except Exception:
    FFMPEG = "/usr/local/lib/python3.11/dist-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2"

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "public", "videos", "src", "anim")
OUT_DIR = os.path.join(ROOT, "public", "videos")

SLUGS = [
    "tcc", "aconselhamento-familiar", "psicanalise", "sexologia", "cuidados-idosos",
    "consultoria-teologica", "terapia-trg", "logoterapia", "hipnoterapia-mentalista",
    "contacao-terapeutica", "terapia-dialitica", "terapia-aceitacao-compromisso",
    "analise-comportamento-aplicada", "mindfulness-regulacao-emocional",
    "neurociencia-comportamental", "preparatorio-noivos-namorados",
    "criacao-educacao-filhos", "relacionamento-casais", "sexualidade-conjugal",
    "novos-relacionamentos", "falar-em-publico", "financas-familia",
    "autoestima-autoimagem", "gestao-emocional-estresse", "habitos-produtividade",
    "comunicacao-assertiva", "tecnicas-estudo-aprendizagem", "sono-qualidade-vida",
    "lideranca-equipes", "criatividade-solucao-problemas",
]

DUR = 10.0
FADE = 0.6
A_LEN, B_LEN, A2_LEN = 4.0, 3.2, 4.0
X1_OFFSET = A_LEN - FADE          # 3.4
X2_OFFSET = A_LEN + B_LEN - 2 * FADE  # 6.0


def run(cmd):
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        sys.stderr.write(proc.stderr[-2500:] + "\n")
    return proc.returncode


def audio_duration(path):
    proc = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    for line in proc.stderr.splitlines():
        if "Duration:" in line:
            hms = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = hms.split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    raise RuntimeError(f"Não foi possível ler a duração de {path}")


def zoom_in(src, frames, target):
    return (
        f"[{src}]scale=2560:1440:force_original_aspect_ratio=increase,crop=2560:1440,"
        f"zoompan=z='min(1+0.045*on/{frames - 1},1.045)'"
        ":x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1280x720:fps=25,setsar=1"
    )


def zoom_out(src, frames):
    return (
        f"[{src}]scale=2560:1440:force_original_aspect_ratio=increase,crop=2560:1440,"
        f"zoompan=z='max(1.045-0.045*on/{frames - 1},1.0)'"
        ":x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1280x720:fps=25,setsar=1"
    )


def build(slug):
    img_a = os.path.join(SRC, f"{slug}-a.png")
    img_b = os.path.join(SRC, f"{slug}-b.png")
    nar = os.path.join(SRC, f"nar-{slug}.mp3")
    out = os.path.join(OUT_DIR, f"anim-{slug}.mp4")
    if not (os.path.exists(img_a) and os.path.exists(img_b) and os.path.exists(nar)):
        print(f"[pula] {slug}: faltam entradas em {SRC}")
        return False

    dur = audio_duration(nar)
    # alonga levemente a narração curta para ocupar melhor os 10 s
    tempo = min(1.0, dur / 9.2) if dur < 9.2 else 1.0
    tempo_filter = f"atempo={tempo:.4f}," if tempo < 0.999 else ""

    fa, fb, fa2 = int(A_LEN * 25), int(B_LEN * 25), int(A2_LEN * 25)
    fc = (
        f"{zoom_in('0:v', fa, 1.045)}[va];"
        f"{zoom_in('1:v', fb, 1.04)}[vb];"
        f"{zoom_out('2:v', fa2)}[va2];"
        f"[va][vb]xfade=transition=fade:duration={FADE}:offset={X1_OFFSET}[vab];"
        f"[vab][va2]xfade=transition=fade:duration={FADE}:offset={X2_OFFSET}[v];"
        f"[3:a]{tempo_filter}aformat=sample_rates=44100:channel_layouts=stereo,"
        f"apad,atrim=0:{DUR},afade=t=in:st=0:d=0.12,afade=t=out:st={DUR - 0.15:.2f}:d=0.15[a]"
    )
    cmd = [
        FFMPEG, "-y",
        "-loop", "1", "-framerate", "25", "-t", f"{A_LEN}", "-i", img_a,
        "-loop", "1", "-framerate", "25", "-t", f"{B_LEN}", "-i", img_b,
        "-loop", "1", "-framerate", "25", "-t", f"{A2_LEN}", "-i", img_a,
        "-i", nar,
        "-filter_complex", fc,
        "-map", "[v]", "-map", "[a]",
        "-t", f"{DUR}",
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
        out,
    ]
    ok = run(cmd) == 0
    print(f"[{'ok' if ok else 'ERRO'}] {slug} -> {out}")
    return ok


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--only")
    args = ap.parse_args()
    targets = [s for s in SLUGS if not args.only or s == args.only]
    built = 0
    for slug in targets:
        out = os.path.join(OUT_DIR, f"anim-{slug}.mp4")
        if not args.force and os.path.exists(out):
            print(f"[existe] {slug}")
            continue
        if build(slug):
            built += 1
    print(f"Construídos: {built}")


if __name__ == "__main__":
    main()
