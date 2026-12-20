import json, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.environ.get('VOICE', os.path.join(HERE, 'voices', 'en_GB-jenny_dioco-medium.onnx'))
SCRIPT = os.environ.get('SCRIPT', os.path.join(HERE, 'script.json'))
out = os.environ.get('OUTDIR', os.path.join(HERE, 'vo')); os.makedirs(out, exist_ok=True)
for i, sc in enumerate(json.load(open(SCRIPT))):
    raw = os.path.join(out, f'{i}-raw.wav'); wav = os.path.join(out, f'{i}.wav')
    subprocess.run(['python3', '-m', 'piper', '-m', VOICE, '-f', raw, '--length-scale', '1.1', '--sentence-silence', '0.3'],
                   input=sc['say'].encode(), check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-af',
                    'aresample=48000,rubberband=pitch=1.0,highpass=f=70,equalizer=f=3200:t=q:w=1.4:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2,loudnorm=I=-16:TP=-2',
                    '-ac', '2', wav], check=True)
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).strip())
    print(i, round(d, 2), 's')
