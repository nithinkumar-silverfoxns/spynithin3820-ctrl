"""Generate narration per scene with Piper (en_US-ryan-high). node/ffmpeg then place and mix them."""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.environ.get('VOICE', os.path.join(HERE, 'voices', 'en_US-ryan-high.onnx'))
out = os.path.join(HERE, 'vo'); os.makedirs(out, exist_ok=True)
data = json.load(open(os.path.join(HERE, 'script.json')))
for theme, spec in data.items():
    for i, sc in enumerate(spec['scenes']):
        raw = os.path.join(out, f'{theme}-{i}-raw.wav'); wav = os.path.join(out, f'{theme}-{i}.wav')
        subprocess.run(['python3', '-m', 'piper', '-m', VOICE, '-f', raw, '--length-scale', '1.12', '--sentence-silence', '0.3'],
                       input=sc['say'].encode(), check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-af',
                        'aresample=48000,rubberband=pitch=0.94,highpass=f=70,equalizer=f=120:t=q:w=1:g=3,equalizer=f=3200:t=q:w=1.4:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,loudnorm=I=-16:TP=-2',
                        '-ac', '2', wav], check=True)
        d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).strip())
        print(theme, i, round(d, 2), 's', 'OVER' if d > 11.4 else 'ok')
