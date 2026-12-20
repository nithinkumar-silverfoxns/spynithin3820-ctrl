# python3 build.py voice | mux   — narration + exact 15-minute timeline, then final audio mux.
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, 'script.json'); VO = os.path.join(HERE, 'vo'); OUT = os.path.join(HERE, 'out')
VOICE = os.environ.get('VOICE', os.path.join(HERE, '..', 'lesson', 'voices', 'en_GB-jenny_dioco-medium.onnx'))
TOTAL = 900.0; LEAD = 0.6; TAIL = 0.6; SCALE = os.environ.get('LENGTH_SCALE', '1.0')
def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).strip())
def voice():
    os.makedirs(VO, exist_ok=True); scenes = json.load(open(SCRIPT)); auds = []
    for i, sc in enumerate(scenes):
        raw = f'{VO}/{i}-raw.wav'; wav = f'{VO}/{i}.wav'
        subprocess.run(['python3', '-m', 'piper', '-m', VOICE, '-f', raw, '--length-scale', SCALE, '--sentence-silence', '0.35'],
                       input=sc['say'].encode(), check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-af',
                        'aresample=48000,highpass=f=70,equalizer=f=3200:t=q:w=1.4:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,loudnorm=I=-16:TP=-2',
                        '-ac', '2', wav], check=True)
        auds.append(dur(wav)); print('scene', i, round(auds[-1], 1), 's', flush=True)
    N = len(scenes); P = (TOTAL - sum(auds) - N * (LEAD + TAIL)) / N
    print('narration total', round(sum(auds), 1), 's; pad per scene', round(P, 2), 's', flush=True)
    assert P > 0, 'narration longer than 15 minutes'
    cur = 0.0; tl = []
    for i, (sc, a) in enumerate(zip(scenes, auds)):
        d = LEAD + a + TAIL + P
        tl.append({**sc, 'start': cur, 'dur': d, 'narr': cur + LEAD, 'wav': f'{VO}/{i}.wav'}); cur += d
    json.dump(tl, open(os.path.join(HERE, 'timeline.json'), 'w'), indent=1)
    keep = ('kind', 'title', 'head', 'sub', 'items', 'captions', 'start', 'dur')
    open(os.path.join(HERE, 'timeline.js'), 'w').write('window.TIMELINE=' + json.dumps([{k: s[k] for k in keep if k in s} for s in tl], ensure_ascii=False) + ';window.TOTAL=' + str(TOTAL) + ';')
    print('timeline ends at', round(cur, 2), 's', flush=True)
def mux():
    tl = json.load(open(os.path.join(HERE, 'timeline.json'))); os.makedirs(OUT, exist_ok=True)
    silent = os.path.join(OUT, 'silent.mp4'); outf = os.path.join(OUT, 'how-hacking-works-15min-subscribe.mp4')
    inputs = ['-i', silent]; fc = []; labels = []
    for i, s in enumerate(tl):
        inputs += ['-i', s['wav']]; d = int(round(s['narr'] * 1000))
        fc.append(f'[{i+1}:a]adelay={d}|{d},volume=1.0[v{i}]'); labels.append(f'[v{i}]')
    n = len(tl)
    fc.append(''.join(labels) + f'amix=inputs={n}:normalize=0,apad=pad_dur=12,volume=1.6,asplit=2[voice][vkey]')
    fc.append(f'aevalsrc=0.04*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.2*t))+0.025*sin(2*PI*165*t):s=48000:d={int(TOTAL)}[bed]')
    fc.append('[bed][vkey]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[ducked]')
    fc.append(f'[ducked][voice]amix=inputs=2:weights=0.35 1:normalize=0,afade=t=out:st={TOTAL-1.5}:d=1.5,loudnorm=I=-16:TP=-1.5[aout]')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inputs, '-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[aout]',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(int(TOTAL)), '-movflags', '+faststart', outf], check=True)
    print('wrote', outf, flush=True)
if __name__ == '__main__':
    {'voice': voice, 'mux': mux}[sys.argv[1]]()
