#!/usr/bin/env python3
"""Oyun kaydindan 1080x1920 Reels uretir.  Kullanim: python3 reel.py tarif.json cikti.mp4
tarif: {"kaynak": "kayit.mp4", "ses": "muzik" | "orijinal", "ezgi": 0-2, "rozet": "Oyun Adi · App Store'da",
 "duzen": "bant" (yatay kayit: ustte yazi, altta goruntu) | "tam" (dikey kayit: tum ekran),
 "kirp": [genislik, yukseklik, y],           # yalniz "bant", kaynak pikseli, oran 1080:1300
 "yazi_y": 300,                              # yalniz "tam", yazinin ust kenari; her sahnede ayri verilebilir
 "kirp_y": 60, "rozet_y": 1400,              # istege bagli: "tam" duzeninde ustten kirpma, rozetin yeri
 "sahneler": [{"bas": 1.0, "son": 2.5, "hiz": 1, "x": [[1.0, 600], [2.5, 620]], "yazi": "..."}]}
"x": [saniye, kirpma merkezinin x pikseli]; "tam" duzeninde gerekmez.  "orijinal" ses yalniz kesintisiz, hiz=1 sahnelerde."""
import html, json, os, subprocess, sys, tempfile, wave
import numpy as np

def probe(p):
    s = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
        'stream=width,height:stream_side_data=rotation', '-of', 'json', p]))['streams'][0]
    w, h = s['width'], s['height']
    r = next((d['rotation'] for d in s.get('side_data_list', []) if 'rotation' in d), 0)
    return (h, w) if abs(int(r)) % 180 == 90 else (w, h)

def captions(T, d):
    page = []
    for i, s in enumerate(T['sahneler']):
        tam = T['duzen'] == 'tam'
        top = s.get('yazi_y', T.get('yazi_y', 300)) if tam else 185
        t = html.escape(s.get('yazi', '')).replace('\n', '<br>')
        b = T.get('rozet') if i == len(T['sahneler']) - 1 else None
        page.append(f'''<style>body{{margin:0;font-family:"Inter Display",Inter,sans-serif;text-align:center}}
.t{{position:absolute;top:{top}px;left:60px;right:60px;height:215px;display:flex;align-items:center;justify-content:center}}
.t p{{margin:0;font-weight:800;font-size:88px;line-height:1.12;letter-spacing:-2px;color:#fff;text-wrap:balance;-webkit-text-stroke:14px #0a1420;paint-order:stroke fill}}
.b{{position:absolute;top:{T.get('rozet_y', 1400)}px;left:0;right:0}}.b span{{display:inline-block;background:#ff6a1f;color:#fff;font-weight:800;font-size:50px;padding:16px 36px;border-radius:60px}}</style>
<div class=t><p>{t}</p></div>''' + (f'<div class=b><span>{html.escape(b)}</span></div>' if b else ''))
    json.dump(page, open(f'{d}/p.json', 'w'))
    open(f'{d}/p.js', 'w').write('''const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
const P=require('./p.json');for(let i=0;i<P.length;i++){await p.setContent(P[i]);await p.screenshot({path:__dirname+`/t${i}.png`,omitBackground:true})}await b.close()})()''')
    subprocess.run(['node', f'{d}/p.js'], check=True)

def music(L, mood, path):
    sr = 44100; rng = np.random.default_rng(mood); o = np.zeros(int(sum(L) * sr)); N = len(o)
    def add(t, x):
        s = int(max(0, t) * sr); x = x[:max(0, N - s)]; o[s:s + len(x)] += x
    T = lambda d: np.arange(int(d * sr)) / sr
    x = T(.22); note = lambda n, a: a * (np.sin(2*np.pi*440*2**((n-69)/12)*x) + .35*np.sin(4*np.pi*440*2**((n-69)/12)*x)) * np.exp(-x*16)
    mel = [[72,0,76,79,0,76,72,74,71,0,74,79,0,77,74,71], [67,0,72,0,76,75,76,0,69,0,72,0,77,76,72,0], [69,69,0,72,0,76,74,0,69,69,0,67,0,64,67,0]][mood % 3]
    bas = [[48,55,48,55,43,50,43,50], [48,55,48,55,45,52,41,43], [45,52,45,52,41,48,43,50]][mood % 3]
    for q in range(int(sum(L) / .2) + 1):
        if mel[q % 16]: add(q*.2, note(mel[q % 16], .16))
        add(q*.2, note(bas[(q//2) % 8], .34) if q % 2 == 0 else .05*rng.standard_normal(len(x))*np.exp(-x*60))
    for c in np.cumsum(L)[:-1]:
        w = T(.35); add(c-.3, .1*rng.standard_normal(len(w))*(w/.35)**2)
        b = T(.45); add(c, .45*np.sin(2*np.pi*(90*b-60*b*b))*np.exp(-b*9))
    o = np.tanh(1.5*o/np.abs(o).max())*.85
    with wave.open(path, 'wb') as f:
        f.setparams((1, 2, sr, 0, 'NONE', '')); f.writeframes((o*32000).astype('<i2').tobytes())

def main(tarif, out):
    T = json.load(open(tarif)); S = T['sahneler']; n = len(S); src = T['kaynak']; W, H = probe(src)
    L = [(s['son'] - s['bas']) / s.get('hiz', 1) for s in S]; D = sum(L)
    with tempfile.TemporaryDirectory() as d:
        captions(T, d); inp = []; fc = ''
        for i, s in enumerate(S):
            a = s['bas']; inp += ['-ss', str(a), '-t', str(s['son'] - a), '-i', src]
            tail = f"setpts=PTS/{s.get('hiz', 1)},fps=30"
            if T['duzen'] == 'tam':
                fc += f"[{i}:v]setpts=PTS-STARTPTS,{tail},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920:0:'min(ih-1920,{s.get('kirp_y', T.get('kirp_y', '(ih-1920)/2'))})',setsar=1[o{i}];"
            else:
                w, h, y = T['kirp']; X = s['x']; e = str(X[-1][1])
                for (t0, x0), (t1, x1) in reversed(list(zip(X, X[1:]))):
                    e = f"if(lt(t,{t1-a}),{x0}+({x1-x0})*max(0,t-{t0-a})/{t1-t0},{e})"
                fc += (f"[{i}:v]setpts=PTS-STARTPTS,crop={w}:{h}:'max(0,min({W-w},{e}-{w/2}))':{y},{T.get('renk', 'null')},{tail},split[p{i}][q{i}];"
                       f"[q{i}]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,gblur=14,eq=brightness=-0.12,scale=1080:1920,setsar=1[g{i}];"
                       f"[p{i}]scale=1080:1300:flags=lanczos,setsar=1[v{i}];[g{i}][v{i}]overlay=0:400[o{i}];")
            fc += f"[o{i}][{n+i}:v]overlay=0:0,trim=duration={L[i]:.4f},setpts=PTS-STARTPTS[s{i}];"
        for i in range(n): inp += ['-i', f'{d}/t{i}.png']
        fc += ''.join(f'[s{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=0,format=yuv420p[v]'
        if T.get('ses') == 'orijinal': au = ['-ss', str(S[0]['bas']), '-t', str(D), '-i', src]
        else: music(L, T.get('ezgi', 0), f'{d}/m.wav'); au = ['-i', f'{d}/m.wav']
        subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, *au, '-filter_complex', fc, '-map', '[v]', '-map', f'{2*n}:a',
            '-af', f'afade=t=out:st={D-.5}:d=0.5,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100', '-c:v', 'libx264', '-crf', '19',
            '-c:a', 'aac', '-b:a', '192k', '-t', str(D), '-movflags', '+faststart', out], check=True)
if __name__ == '__main__':
    main(*sys.argv[1:])
