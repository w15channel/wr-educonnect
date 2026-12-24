"""Gera os mini vídeos animados (10s, em loop) do lobby dos cursos.

Pipeline v2 (animação real por compensação de movimento):

1. Para cada curso são usados três quadros-chave da MESMA cena com pessoas
   em poses progressivas (interagindo entre si):
       public/videos/src/anim/<slug>-a.png   (pose inicial / base)
       public/videos/src/anim/<slug>-f2.png  (interação intermediária)
       public/videos/src/anim/<slug>-f3.png  (resposta da interação)
2. Os quadros são normalizados para 1280x720 e encadeados na sequência
   a -> f2 -> f3 -> a (+ clones finais para o lookahead do filtro) lida a
   0,3 fps; o filtro ``minterpolate`` (motion compensation) sintetiza os
   quadros intermediários a 25 fps, produzindo movimento contínuo e fluido
   das pessoas. O ciclo completo de poses dura exatamente 10s e termina na
   pose inicial, garantindo um loop perfeito.
3. A narração (voz escolhida) é aparada do silêncio das pontas e ajustada
   com ``atempo`` para preencher exatamente os 10s do vídeo — sem sobra de
   silêncio e sem cortar fala.
4. Saída: public/videos/anim-<slug>.mp4 (H.1280x720 25fps + AAC 128k).

Requisitos: pip install imageio-ffmpeg pillow
"""

import os
import re
import subprocess
import sys

import imageio_ffmpeg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'public', 'videos', 'src', 'anim')
OUT_DIR = os.path.join(ROOT, 'public', 'videos')

SLUGS = [
    'tcc',
    'aconselhamento-familiar',
    'psicanalise',
    'sexologia',
    'cuidados-idosos',
    # lote 2
    'consultoria-teologica',
    'terapia-trg',
    'logoterapia',
    'hipnoterapia-mentalista',
    'contacao-terapeutica',
]

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 1280, 720, 25
DUR = 10.0


def run(args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-2000:])
        raise RuntimeError(f'ffmpeg falhou: {" ".join(args[:6])}…')
    return r


def duration_of(path):
    r = subprocess.run([FFMPEG, '-i', path], capture_output=True, text=True)
    m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', r.stderr)
    if not m:
        raise RuntimeError(f'duração não encontrada: {path}')
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))


def build(slug):
    frames = {n: os.path.join(SRC, f'{slug}-{n}.png') for n in ('a', 'f2', 'f3')}
    narration = os.path.join(SRC, f'nar-{slug}.mp3')
    missing = [p for p in (*frames.values(), narration) if not os.path.exists(p)]
    if missing:
        print(f'[pula] {slug}: faltam arquivos em public/videos/src/anim/')
        return False

    seq_dir = os.path.join(SRC, f'seq-{slug}')
    os.makedirs(seq_dir, exist_ok=True)

    # 1. normaliza os quadros-chave para 1280x720
    for name, path in frames.items():
        run([FFMPEG, '-y', '-i', path, '-vf',
             f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1',
             os.path.join(seq_dir, f'n-{name}.png')])

    # 2. sequência cíclica de poses: a -> f2 -> f3 -> a (+ clones p/ lookahead);
    #    0,3 fps => cada segmento de movimento dura 3,333s => ciclo = 10s
    for i, name in enumerate(['a', 'f2', 'f3', 'a', 'a', 'a']):
        src = os.path.join(seq_dir, f'n-{name}.png')
        dst = os.path.join(seq_dir, f'{i}.png')
        with open(src, 'rb') as fsrc, open(dst, 'wb') as fdst:
            fdst.write(fsrc.read())

    silent = os.path.join(seq_dir, 'video.mp4')
    run([FFMPEG, '-y', '-framerate', '3/10', '-i', os.path.join(seq_dir, '%d.png'),
         '-vf', f'minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none',
         '-t', str(DUR), '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', silent])

    # 3. narração: apara silêncio das pontas e preenche exatamente os 10s
    trimmed = os.path.join(seq_dir, 'nar-trim.wav')
    run([FFMPEG, '-y', '-i', narration, '-af',
         'silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,'
         'areverse,'
         'silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,'
         'areverse', trimmed])
    speech = duration_of(trimmed)
    tempo = speech / DUR
    audio = os.path.join(seq_dir, 'nar-10s.m4a')
    run([FFMPEG, '-y', '-i', trimmed, '-af',
         f'atempo={tempo:.4f},apad,atrim=0:{DUR},afade=t=in:d=0.05,afade=t=out:st={DUR - 0.07}:d=0.07',
         '-ar', '44100', '-ac', '2', '-c:a', 'aac', '-b:a', '128k', audio])

    # 4. multiplexa vídeo + áudio
    out = os.path.join(OUT_DIR, f'anim-{slug}.mp4')
    run([FFMPEG, '-y', '-i', silent, '-i', audio,
         '-map', '0:v', '-map', '1:a', '-c', 'copy', '-t', str(DUR),
         '-movflags', '+faststart', out])

    dv, da = duration_of(out), duration_of(audio)
    ok = abs(dv - DUR) < 0.05 and abs(da - DUR) < 0.05
    print(f'[ok] {slug}: vídeo {dv:.2f}s | áudio {da:.2f}s | fala {speech:.2f}s (atempo {tempo:.4f})')
    return ok


def main():
    built = 0
    for slug in SLUGS:
        if build(slug):
            built += 1
    print(f'\n{built} vídeo(s) animado(s) gerado(s).')


if __name__ == '__main__':
    main()
