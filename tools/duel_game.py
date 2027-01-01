# Puts the finished wav files of the Spanish guitar score into the game: a little air on top, -16 LUFS, MP3, loop points. usage: python tools/duel_game.py wavdir
import sys, subprocess, re, json, os
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); D = sys.argv[1]
SONGS = {'duel_chair': '1-the-empty-chair', 'duel_glass': '2-glass-horizon', 'duel_gallows': '3-gallows-wind', 'duel_burn': '4-burn-line', 'duel_iron': '5-low-iron', 'duel_last': '6-last-two-flying', 'duel_home': '7-who-flies-home'}
def ff(*a): return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-y', *a], capture_output=True, text=True, check=True).stderr
def one(x):
    id, f = x; src = f'{D}/{f}.wav'; air = 'treble=g=4:f=3200:t=q:w=.5'; loud = float(re.findall(r'I:\s+(-[\d.]+) LUFS', ff('-i', src, '-af', air + ',ebur128', '-f', 'null', '-'))[-1])
    ff('-i', src, '-af', f'{air},volume={-16 - loud}dB,alimiter=limit=.89:level=0:latency=1:release=120', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '112k', '-joint_stereo', '1', f'public/music/{id}.mp3')
    n = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout); return id, {'a': 0, 'b': round(n - .03, 4)}
p = 'src/game/loops.json'; L = {k: v for k, v in json.load(open(p)).items() if not k.startswith(('score_', 'duel_'))}
with ThreadPoolExecutor(4) as ex: L.update(ex.map(one, SONGS.items()))
json.dump(L, open(p, 'w'))
