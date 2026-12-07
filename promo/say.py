# Speaks lines with Kokoro (Apache 2.0 model, https://github.com/thewh1teagle/kokoro-onnx).
# usage: venv/bin/python say.py VOICE MODELDIR lines.json   (lines.json = [[out.wav, "text"], ...])
# The model files (kokoro-v1.0.int8.onnx, voices-v1.0.bin) are downloaded from the kokoro-onnx GitHub release "model-files-v1.0"; not in git.
import sys,json,soundfile as sf
from kokoro_onnx import Kokoro
voice,md,lines=sys.argv[1],sys.argv[2],json.load(open(sys.argv[3]))
k=Kokoro(md+'/kokoro-v1.0.int8.onnx',md+'/voices-v1.0.bin')
for out,text in lines:
    s,sr=k.create(text,voice=voice,speed=1.0,lang='en-gb' if voice[0]=='b' else 'en-us')
    sf.write(out,s,sr)
