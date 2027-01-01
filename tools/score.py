# Turns the finished songs (wav) into the files the game loads: trims the silence, rounds off the ends, sets the loudness and notes the loop points. usage: python tools/score.py wavdir
# Songs play from beginning to end, so they need no seamless loop: each ends by itself, and going round simply begins it again.
import sys, subprocess, re, json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); D = sys.argv[1]
# id: file, first second, last second (None: the whole song), fade in, fade out
SONGS = {'score_menu': ('gannet', .1, None, .05, .6), 'score_brief': ('orders', .1, 192.9, .05, .6), 'score_blade': ('blade', .1, None, .05, 1.2), 'score_fuego': ('fuego', 0, None, .02, .8), 'score_iron': ('iron', .1, 207.4, .05, .5), 'score_corona': ('corona', 0, 203.8, .02, .5), 'score_cadam': ('cadam', .25, 209.2, .05, .5), 'score_letters': ('letters', .1, None, .04, .6),
         'score_win': ('cadam', 117.66, 209.2, .03, .5), 'score_loss': ('cadam', .25, 62.6, .05, 4)}
def ff(*a): return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', *a], capture_output=True, text=True, check=True).stderr
p = 'src/game/loops.json'; L = {k: v for k, v in json.load(open(p)).items() if not k.startswith(('mod_', 'score_'))}
for id, (f, a, b, i, o) in SONGS.items():
    src = f'{D}/{f}.wav'; b = b or float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout); n = b - a
    cut = f'atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d={i},afade=t=out:st={n - o}:d={o}'
    loud = float(re.findall(r'I:\s+(-[\d.]+) LUFS', ff('-i', src, '-af', cut + ',ebur128', '-f', 'null', '-'))[-1])
    ff('-i', src, '-af', f'{cut},volume={-16 - loud}dB,alimiter=limit=.9:level=0:latency=1', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '112k', '-joint_stereo', '1', f'public/music/{id}.mp3')
    L[id] = {'a': .02, 'b': round(n - .03, 4)}; print(id, round(n, 1), 's from', loud, 'LUFS')
json.dump(L, open(p, 'w'))
