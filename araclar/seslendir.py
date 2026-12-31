#!/usr/bin/env python3
"""Videoya Turkce yapay ses ekler, konusurken muzigi kisar.  python3 seslendir.py ses.json girdi.mp4 cikti.mp4
ses.json: {"muzik": 0-2 (istege bagli: videonun sesini atip kendi muzigimizi koyar),
 "satirlar": [[bas, en_gec_bitis, "a" | "b", "okunacak metin", "kontrol kelimesi"], ...]}
a = anlatici, b = ikinci karakter. Sayilari ve Ingilizce adlari okundugu gibi yaz: "Ef yuz bir", "Epp stor'da".
Her satir ve son miks yaziya dokulup denetlenir; "BAK" yazan satiri elle degistir. SIGMADI hata verir.
Motor ve sesler ilk calismada ~/.cache/reels-ses icine iner (sesler: piper fahrettin/fettah, veri CC0)."""
import base64, functools, json, os, subprocess as sp, sys, tempfile, urllib.error, urllib.request, wave
import numpy as np
H = os.path.expanduser('~/.cache/reels-ses'); G = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/'
SR = 22050
sys.path.insert(1, os.path.dirname(os.path.abspath(__file__)))

@functools.lru_cache(None)
def kur():
    os.makedirs(H, exist_ok=True)
    if not os.path.isdir(H + '/motor'):
        sp.run([sys.executable, '-m', 'pip', 'install', '-q', '--target', H + '/motor', 'sherpa-onnx==1.13.8', 'numpy'], check=True)
    for t, n in (('tts-models/', 'vits-piper-tr_TR-fahrettin-medium'), ('tts-models/', 'vits-piper-tr_TR-fettah-medium'), ('asr-models/', 'sherpa-onnx-whisper-small')):
        if not os.path.isdir(f'{H}/{n}'):
            sp.run(f'curl -fsSL "{G}{t}{n}.tar.bz2" -o "{H}/i.tbz" && tar xjf "{H}/i.tbz" -C "{H}" && rm "{H}/i.tbz"', shell=True, check=True)
    sys.path.insert(0, H + '/motor')
    import sherpa_onnx
    return sherpa_onnx

@functools.lru_cache(None)
def ses(v):
    s = kur()
    d = f'{H}/vits-piper-tr_TR-{v}-medium/'
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(num_threads=2, vits=s.OfflineTtsVitsModelConfig(
        model=d + f'tr_TR-{v}-medium.onnx', tokens=d + 'tokens.txt', data_dir=d + 'espeak-ng-data'))))

@functools.lru_cache(None)
def dinleyici():
    s = kur(); w = H + '/sherpa-onnx-whisper-small/small-'
    return s.OfflineRecognizer.from_whisper(encoder=w + 'encoder.int8.onnx', decoder=w + 'decoder.int8.onnx', tokens=w + 'tokens.txt', language='tr', num_threads=2)

def oku(x, sr):
    R = dinleyici(); q = R.create_stream()
    q.accept_waveform(sr, np.concatenate([np.zeros(sr // 4), x, np.zeros(sr // 3)]).astype('float32'))
    R.decode_stream(q); return q.result.text
kucuk = lambda t: t.replace('İ', 'i').replace('I', 'ı').lower()


def kirp(x):
    """Bastaki ve sondaki sessizligi atar, ses duzeyini esitler."""
    n = np.where(abs(x) > .015)[0]; x = x[max(0, n[0] - 200):n[-1] + 600]
    return x / np.sqrt((x ** 2).mean()) * .13

def piper(v, metin, hiz=1.0):
    return kirp(np.array(ses({'a': 'fahrettin', 'b': 'fettah'}[v]).generate(metin, sid=0, speed=hiz).samples))

def gemini(v, metin, ton=''):
    """Dogal ses. Anahtar ortamin Network secrets bolumunde (x-goog-api-key) ya da GEMINI_API_KEY'de durur. Anahtar yoksa PermissionError."""
    g = json.dumps({'contents': [{'parts': [{'text': (ton + ': ' if ton else '') + metin}]}], 'generationConfig': {'responseModalities': ['AUDIO'],
        'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': {'a': 'Charon', 'b': 'Puck'}[v]}}}}}).encode()
    q = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/models/' + os.environ.get('GEMINI_TTS_MODEL', 'gemini-2.5-flash-preview-tts')
        + ':generateContent', g, {'content-type': 'application/json', 'x-goog-api-key': os.environ.get('GEMINI_API_KEY', 'ag-secreti')})
    try: r = json.load(urllib.request.urlopen(q, timeout=90))
    except urllib.error.HTTPError as h:
        t = h.read().decode(errors='replace')
        if h.code in (401, 403) or 'API key' in t: raise PermissionError('Gemini anahtari yok ya da gecersiz')
        raise RuntimeError(f'Gemini {h.code}: {t[:300]}')
    x = np.frombuffer(base64.b64decode(r['candidates'][0]['content']['parts'][0]['inlineData']['data']), '<i2') / 32768
    return kirp(np.interp(np.arange(0, len(x), 24000 / SR), np.arange(len(x)), x))

def main():
    J = json.load(open(sys.argv[1])); src, out = sys.argv[2:4]
    L = float(sp.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
    M = np.zeros(int(L * SR))
    for b, e, v, metin, k in J['satirlar']:
        best = None
        for h in (1.0, 1.08, 1.16, 1.24, 1.32) * 2:
            x = piper(v, metin, h)
            if len(x) / SR > e - b: continue
            t = oku(x, SR); ok = kucuk(k) in kucuk(t)
            if ok or best is None: best = (x, h, t, ok)
            if ok: break
        if best is None: sys.exit(f'SIGMADI: {b}-{e} {metin}')
        x, h, t, ok = best; i = int(b * SR); x = x[:len(M) - i]; M[i:i + len(x)] += x
        print(f'{b:5.2f}-{b + len(x) / SR:5.2f} hiz {h}', 'OK ' if ok else 'BAK', metin, '=>', t)
    with tempfile.TemporaryDirectory() as d:
        with wave.open(d + '/s.wav', 'wb') as f:
            f.setparams((1, 2, SR, 0, 'NONE', '')); f.writeframes((np.clip(M, -.97, .97) * 32767).astype('<i2').tobytes())
        ekle = []
        if 'muzik' in J:
            import reel; reel.music([L], J['muzik'], d + '/m.wav'); ekle = ['-i', d + '/m.wav']
        sp.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', d + '/s.wav', *ekle, '-filter_complex',
            f"[1:a]aresample=48000,highpass=f=90,apad,asplit[v][k];[{2 if ekle else 0}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.55[m];"
            "[m][k]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=280[d];[v]aformat=channel_layouts=stereo[v2];"
            "[d][v2]amix=2:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9,aresample=48000[a]", '-map', '0:v', '-map', '[a]',
            '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(L), '-movflags', '+faststart', out], check=True)
    r = sp.run(['ffmpeg', '-v', 'error', '-i', out, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    print('SON MIKS:', oku(np.frombuffer(r, 'float32'), 16000))

if __name__ == '__main__':
    main()
