#!/usr/bin/env python3
"""Senaryodan animasyonlu, seslendirilmis, kurgulanmis 1080x1920 Reels uretir.
python3 animasyon.py tarif.json cikti.mp4        (tarif bicimi: .claude/skills/reels/tarif.md, ornek: senaryolar/)
Her sahnenin suresi okunan cumleden gelir. Yaninda cikti.kontrol.jpg (her sahneden iki kare) uretir."""
import json, os, subprocess as sp, sys, tempfile, wave
from concurrent.futures import ThreadPoolExecutor
import numpy as np
import reel, seslendir as S
FPS, SR = 30, S.SR
BURA = os.path.dirname(os.path.abspath(__file__)); HAM = os.path.expanduser('~/.cache/reels-kaynak')

def kaynak(k):
    """'drive:<id>' ise indirir (dosya baglantiyla herkese acik olmali), degilse yolu dondurur."""
    if k.startswith('ham:'):                          # sohbete yuklenen kayit: once ~/.cache/reels-kaynak icine kopyalanir
        if not os.path.exists(f'{HAM}/{k[4:]}'): sys.exit(f'Kayit bu makinede yok, {HAM} icine kopyala: {k[4:]}')
        return f'{HAM}/{k[4:]}'
    if not k.startswith('drive:'): return k
    os.makedirs(HAM, exist_ok=True); p = f'{HAM}/{k[6:]}'
    if not os.path.exists(p):
        sp.run(['curl', '-fsSL', '-o', p + '.yarim', f'https://drive.usercontent.google.com/download?id={k[6:]}&export=download&confirm=t'], check=True)
        if sp.run(['ffprobe', '-v', 'error', p + '.yarim']).returncode: sys.exit(f'Drive dosyasi video degil ya da paylasima kapali: {k}')
        os.rename(p + '.yarim', p)
    return p

def bant(x, a, b):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); f[(q < a) | (q > b)] = 0
    return np.fft.irfft(f, len(x))

def efekt(ad):
    r = np.random.default_rng(3); t = lambda d: np.arange(int(d * SR)) / SR
    if ad == 'bip':
        x = t(.16); return .16 * np.sign(np.sin(2*np.pi*1150*x)) * (x < .07) + .12 * np.sin(2*np.pi*1500*x) * (x >= .07)
    if ad == 'vis':
        x = t(.4); return bant(r.standard_normal(len(x)), 500, 5000) * np.sin(np.pi*x/.4)**3 * .35
    if ad == 'pat':
        x = t(.5); return (.6*np.sin(2*np.pi*(95*x-60*x*x)) + .2*r.standard_normal(len(x))*np.exp(-x*30)) * np.exp(-x*8)
    if ad == 'pop':
        x = t(.12); return .4 * np.sin(2*np.pi*(350*x+2600*x*x)) * np.exp(-x*22)
    if ad == 'lastik':
        x = t(.9); f = 1050 + 90*np.sin(2*np.pi*7*x); return .13*(np.sin(2*np.pi*np.cumsum(f)/SR) + bant(r.standard_normal(len(x)), 800, 2200)) * np.sin(np.pi*x/.9)
    if ad == 'motor':
        x = t(1.6); f = 95 + 120*(x/1.6); q = np.cumsum(f)/SR; return .16*np.tanh(3*sum(np.sin(2*np.pi*k*q)/k for k in (1, 2, 3, 5))) * np.sin(np.pi*x/1.6)
    if ad == 'ding':
        x = t(.9); return .22 * (np.sin(2*np.pi*1318*x) + .5*np.sin(2*np.pi*1976*x)) * np.exp(-x*5)
    sys.exit(f'Bilinmeyen efekt: {ad}')

def seslendirme(T):
    istek = T.get('motor', 'oto'); motor = istek
    dizi = [s for s in T['sahneler'] if s.get('soyle')]
    if istek == 'yok': return 'yok'
    if istek in ('oto', 'gemini') and dizi:
        try:
            K = T.get('karakterler', {}).get(dizi[0].get('kim'), {}); dizi[0]['_x'] = S.gemini(K.get('ses', 'a'), dizi[0]['soyle'], dizi[0].get('ton', '')); motor = 'gemini'
        except PermissionError as h:
            if istek == 'gemini': sys.exit(str(h))
            print('Gemini anahtari yok, yedek ses (piper) kullaniliyor'); motor = 'piper'
    for s in dizi:
        v = T.get('karakterler', {}).get(s.get('kim'), {}).get('ses', 'a'); son = None
        for d in range(4 if motor == 'gemini' else 12):
            x = s.pop('_x', None)
            if x is None: x = S.gemini(v, s['soyle'], s.get('ton', '')) if motor == 'gemini' else S.piper(v, s['soyle'], s.get('okuma_hizi', 1.08) - .04*(d % 3))
            if s.get('telsiz'): x = np.tanh(bant(x, 260, 4600) * 2.2) * .4 + x * .25      # denetim, izleyicinin duyacagi sesle yapilir
            t = S.oku(x, SR); ok = S.kucuk(s['denet']) in S.kucuk(t) if s.get('denet') else True
            if ok or son is None: son = (x, t, ok)
            if ok: break
        s['_ses'], t, ok = son
        print('OK ' if ok else 'BAK', s['soyle'], '=>', t)
    return motor

def main(tarif, out):
    T = json.load(open(tarif)); H = T['sahneler']; kok = os.path.dirname(os.path.abspath(tarif))
    print('SES MOTORU:', seslendirme(T))
    bas = 0
    for s in H:
        x = s.get('_ses'); s['on'] = s.get('on', .12); s['okuma'] = len(x)/SR if x is not None else s.get('sure', 1.5) - s['on']
        L = max(s.get('sure', 0), s['on'] + s['okuma'] + s.get('ek', .22)); s['kare'] = round(L * FPS); s['bas_kare'] = bas; bas += s['kare']
        s['agiz'] = [] if x is None else [round(float(min(1, np.sqrt((x[int(k/FPS*SR):int((k+1)/FPS*SR)]**2).mean() + 1e-9) / .2)), 3) for k in range(int(s['okuma']*FPS))]
    N = bas; D = N / FPS; M = np.zeros(int(D * SR) + SR)
    ekle = lambda t, x: M.__setitem__(slice(i := int(t*SR), i + len(x[:len(M)-i])), M[i:i + len(x[:len(M)-i])] + x[:len(M)-i])
    E = np.zeros_like(M); ekef = lambda t, x: E.__setitem__(slice(i := int(max(0, t)*SR), i + len(x[:len(E)-i])), E[i:i + len(x[:len(E)-i])] + x[:len(E)-i])
    for s in H:
        t = s['bas_kare'] / FPS; x = s.pop('_ses', None)
        if x is not None:
            if s.get('telsiz'): ekef(t, efekt('bip'))
            ekle(t + s['on'], x)
        for e in s.get('efektler', []): ekef(t + e[1], efekt(e[0]))
    with tempfile.TemporaryDirectory() as d:
        def kareler(i):
            s = H[i]
            if not s.get('kaynak'): return
            os.mkdir(f'{d}/k{i}'); h = s.get('hiz', 1); x, y, w, b = s['kirp'] if 'kirp' in s else (0, 0, 'iw', 'ih')
            p = kaynak(s['kaynak']) if s['kaynak'].startswith(('drive:', 'ham:')) else os.path.join(kok, s['kaynak'])
            sp.run(['ffmpeg', '-v', 'error', '-ss', str(s['bas']), '-t', str(s['kare']/FPS*h + .2), '-i', p, '-vf', f"setpts=(PTS-STARTPTS)/{h},fps={FPS},crop={w}:{b}:{x}:{y},scale='min(1080,iw*2)':-2:flags=lanczos",
                    '-frames:v', str(s['kare']), '-q:v', '2', f'{d}/k{i}/%d.jpg'], check=True)
            s['klip_kare'] = len(os.listdir(f'{d}/k{i}'))
            if not s['klip_kare']: sys.exit(f'Sahne {i+1}: kaynakta bu saniyede goruntu yok')
        for s in H:                                   # ayni dosyayi iki kez indirmemek icin once sirayla
            if s.get('kaynak', '').startswith('drive:'): kaynak(s['kaynak'])
        with ThreadPoolExecutor(3) as P: list(P.map(kareler, range(len(H))))
        ozel = ''.join(open(os.path.join(kok, f)).read() + '\n' for f in T.get('js', []))
        json.dump(T, open(f'{d}/t.json', 'w'))
        open(f'{d}/i.html', 'w').write('<meta charset=utf-8><style>*{margin:0}canvas{display:block}</style><canvas id=c width=1080 height=1920></canvas><script>const T='
            + json.dumps(T).replace('</', '<\\/') + ';\n' + open(BURA + '/cizim.js').read() + '\n' + ozel + '</script>')
        os.mkdir(d + '/f'); W = min(4, os.cpu_count() or 2)
        open(d + '/r.js', 'w').write('''const {chromium}=require('playwright');const [,,d,w,W,N]=process.argv;(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>{console.error(String(e));process.exit(1)});await p.goto('file://'+d+'/i.html');await p.evaluate(()=>hazirla());
for(let f=+w;f<+N;f+=+W){await p.evaluate(f=>kare(f),f);await p.screenshot({path:`${d}/f/${f}.jpg`,type:'jpeg',quality:94})}await b.close()})().catch(e=>{console.error(e);process.exit(1)})''')
        P = [sp.Popen(['node', d + '/r.js', d, str(w), str(W), str(N)]) for w in range(W)]
        if any([p.wait() for p in P]): sys.exit('Cizim hatasi')
        def yaz(ad, x):
            with wave.open(f'{d}/{ad}.wav', 'wb') as f: f.setparams((1, 2, SR, 0, 'NONE', '')); f.writeframes((np.clip(x, -.97, .97)*32767).astype('<i2').tobytes())
        yaz('s', M[:int(D*SR)]); yaz('e', E[:int(D*SR)]); reel.music([s['kare']/FPS for s in H], T.get('ezgi', 0), d + '/m.wav')
        sp.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-start_number', '0', '-i', d + '/f/%d.jpg', '-i', d + '/s.wav', '-i', d + '/m.wav', '-i', d + '/e.wav', '-filter_complex',
            f"[1:a]aresample=48000,highpass=f=90,asplit[v][k];[2:a]aresample=48000,volume={T.get('muzik_ses', .32)}[m];[3:a]aresample=48000,volume=0.8[e];"
            f"[m][k]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=280[d];[d][v][e]amix=3:duration=first:normalize=0,afade=t=out:st={D-.6}:d=0.6,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000,aformat=channel_layouts=stereo[a]",
            '-map', '0:v', '-map', '[a]', '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-t', f'{D:.3f}', '-movflags', '+faststart', out], check=True)
        sec = [s['bas_kare'] + int(s['kare']*o) for s in H for o in (.2, .75)]; sut = 6; sat = -(-len(sec)//sut)
        sp.run(['ffmpeg', '-v', 'error', '-y', *sum((['-i', f'{d}/f/{k}.jpg'] for k in sec), []), '-filter_complex', ''.join(f'[{i}]scale=300:-1[a{i}];' for i in range(len(sec))) + ''.join(f'[a{i}]' for i in range(len(sec)))
            + f'concat=n={len(sec)}:v=1:a=0,tile={sut}x{sat}', '-frames:v', '1', os.path.splitext(out)[0] + '.kontrol.jpg'], check=True)
    r = sp.run(['ffmpeg', '-v', 'error', '-i', out, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    print(f'SURE: {D:.1f} sn'); print('SON MIKS:', S.oku(np.frombuffer(r, 'float32')[:16000*29], 16000))
if __name__ == '__main__':
    main(*sys.argv[1:3])
