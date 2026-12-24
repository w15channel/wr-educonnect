#!/usr/bin/env python3
"""Monta os mini vídeos realistas do lobby — um por curso profissionalizante.

Uso:
  python3 scripts/build_lobby_videos.py             # incremental: constrói só o que falta
  python3 scripts/build_lobby_videos.py --force     # reconstrói tudo
  python3 scripts/build_lobby_videos.py --only <slug>

Entradas (geradas fora do repositório, em public/videos/src/):
  <slug>.png        cena realista (imagem gerada)
  nar-<slug>.mp3   narração pt-BR (voz institucional)
Saída: public/videos/lobby-<slug>.mp4 (1280x720, h264 + AAC, zoom cinematográfico).

Formato do vídeo: cena realista com movimento lento de câmera (Ken Burns),
vinheta de entrada/saída e faixa inferior com o nome do curso:
  "CURSO PROFISSIONALIZANTE DE" + nome do curso + linha de essência + WR-EDU®.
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
SRC = os.path.join(ROOT, "public", "videos", "src")
OUT_DIR = os.path.join(ROOT, "public", "videos")
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

# slug, nome do curso (após "Curso Profissionalizante de"), linha de essência
COURSES = [
    ("tcc", "Terapia Comportamental", "Comportamento humano · Prática clínica · Método"),
    ("aconselhamento-familiar", "Aconselhamento Familiar", "Acolhimento · Orientação familiar · Proteção de crianças"),
    ("psicanalise", "Método Psicanalítico", "Escuta · Inconsciente · Experiência humana"),
    ("sexologia", "Sexualidade Integrativa", "Sexualidade humana · Relacionamentos · Cuidado"),
    ("cuidados-idosos", "Cuidados com Idosos", "Cuidado humanizado · Pessoa idosa · Responsabilidade"),
    ("consultoria-teologica", "Consultoria Teológica", "Fundamentos teológicos · Ética · Responsabilidade"),
    ("terapia-trg", "Terapia TRG", "Neurociência da memória · Relação terapêutica · Acolhimento"),
    ("logoterapia", "Logoterapia e Análise Existencial", "Sentido da existência · Viktor Frankl · Ciências do comportamento"),
    ("hipnoterapia-mentalista", "Hipnoterapia Mentalista", "Sugestão · Atenção · Expectativa · Performance"),
    ("contacao-terapeutica", "Contação Terapêutica", "Narrativas · Biblioterapia · Prática narrativa"),
    ("terapia-dialitica", "Terapia Comportamental Dialética (DBT)", "Regulação emocional · Atenção plena · Marsha Linehan"),
    ("terapia-aceitacao-compromisso", "Terapia de Aceitação e Compromisso (ACT)", "Flexibilidade psicológica · Valores · Ação comprometida"),
    ("analise-comportamento-aplicada", "Análise do Comportamento Aplicada", "Análise funcional · Evidências · Transformação de condutas"),
    ("mindfulness-regulacao-emocional", "Mindfulness e Regulação Emocional", "Atenção plena · MBSR · MBCT · Redução de estresse"),
    ("neurociencia-comportamental", "Neurociência do Comportamento", "Cérebro · Aprendizagem · Emoção · Decisão"),
]


def run(cmd):
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        sys.stderr.write(proc.stderr[-2000:] + "\n")
    return proc.returncode


def audio_duration(path):
    proc = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    for line in proc.stderr.splitlines():
        if "Duration:" in line:
            hms = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = hms.split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    raise RuntimeError(f"Não foi possível ler a duração de {path}")


def wrap(draw, text, font, max_width):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if draw.textlength(trial, font=font) <= max_width:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def make_title_png(name, essence, out_png):
    from PIL import Image, ImageDraw, ImageFont
    W, H = 1280, 720
    bar_h = 240
    img = Image.new("RGBA", (W, bar_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    # gradiente escuro da base para o topo da faixa
    for y in range(bar_h):
        alpha = int(200 * (y / bar_h) ** 1.4)
        draw.line([(0, y), (W, y)], fill=(8, 10, 16, alpha))
    f_small = ImageFont.truetype(FONT_BOLD, 30)
    f_big = ImageFont.truetype(FONT_BOLD, 54)
    f_ess = ImageFont.truetype(FONT_REG, 28)
    f_brand = ImageFont.truetype(FONT_BOLD, 24)
    # Filete decorativo
    draw.rectangle([72, 28, 132, 34], fill=(255, 255, 255, 230))
    y = 52
    draw.text((72, y), "CURSO PROFISSIONALIZANTE DE", font=f_small, fill=(226, 232, 255, 255))
    y += 44
    for line in wrap(draw, name, f_big, W - 320):
        draw.text((72, y), line, font=f_big, fill=(255, 255, 255, 255))
        y += 66
    y += 8
    for line in wrap(draw, essence, f_ess, W - 380):
        draw.text((72, y), line, font=f_ess, fill=(214, 222, 240, 255))
        y += 38
    brand = "WR-EDU® · Instituto de Desenvolvimento Humano"
    bw = draw.textlength(brand, font=f_brand)
    draw.text((W - 72 - bw, bar_h - 46), brand, font=f_brand, fill=(214, 222, 240, 255))
    img.save(out_png)


def build(slug, name, essence):
    img_path = os.path.join(SRC, f"{slug}.png")
    nar_path = os.path.join(SRC, f"nar-{slug}.mp3")
    out_path = os.path.join(OUT_DIR, f"lobby-{slug}.mp4")
    if not os.path.exists(img_path) or not os.path.exists(nar_path):
        print(f"[pula] {slug}: faltam entradas em {SRC}")
        return False
    dur = audio_duration(nar_path) + 1.4
    title_png = os.path.join(SRC, f"title-{slug}.png")
    make_title_png(name, essence, title_png)
    fade_out_st = max(dur - 0.8, 0.5)
    ov_out_st = max(dur - 1.5, 1.2)
    fc = (
        "[0:v]scale=2560:1440:force_original_aspect_ratio=increase,crop=2560:1440,"
        "zoompan=z='min(zoom+0.00045,1.12)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
        f":d=1:s=1280x720:fps=25,format=yuv420p,fade=t=in:st=0:d=0.8,"
        f"fade=t=out:st={fade_out_st:.2f}:d=0.8[bg];"
        f"[1:a]adelay=250|250,apad,afade=t=in:st=0:d=0.4,afade=t=out:st={dur - 1.0:.2f}:d=0.9[a];"
        f"[2:v]format=rgba,fade=t=in:st=0.9:d=0.7:alpha=1,fade=t=out:st={ov_out_st:.2f}:d=0.7:alpha=1[ov];"
        "[bg][ov]overlay=0:H-h[v]"
    )
    cmd = [
        FFMPEG, "-y",
        "-loop", "1", "-framerate", "25", "-t", f"{dur:.2f}", "-i", img_path,
        "-i", nar_path,
        "-loop", "1", "-framerate", "25", "-t", f"{dur:.2f}", "-i", title_png,
        "-filter_complex", fc,
        "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart",
        out_path,
    ]
    ok = run(cmd) == 0
    print(f"[{'ok' if ok else 'ERRO'}] {slug} -> {out_path}")
    return ok


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--only")
    args = ap.parse_args()
    targets = [c for c in COURSES if not args.only or c[0] == args.only]
    built = 0
    for slug, name, essence in targets:
        out_path = os.path.join(OUT_DIR, f"lobby-{slug}.mp4")
        if not args.force and os.path.exists(out_path):
            print(f"[existe] {slug}")
            continue
        if build(slug, name, essence):
            built += 1
    print(f"Construídos: {built}")


if __name__ == "__main__":
    main()
