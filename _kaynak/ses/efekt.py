# Ana sayfa ses efektleri (ElevenLabs Sound Effects). Anahtar, esk'in kurulu istemcisinden (el3b.py) okunur ve hiçbir yere yazılmaz.
# Yalnız arşivde olmayan beş ses üretilir; ötekiler (kazanma, kart çevirme, parıltı, olmaz, tık) kullanıcının hazır ElevenLabs sesleridir (ses_paket.py).
# Anahtar dosyası EL3B_ENV ile verilir (kullanıcının gösterdiği klasör). Bu işin kendi defteri ve kendi üst sınırı vardır. Var olan dosya yeniden üretilmez. Kullanım: python efekt.py
import sys, os, json
sys.stdout.reconfigure(encoding='utf-8', errors='replace'); sys.dont_write_bytecode = True
B = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, r'C:\Users\HP\Desktop\esk\work\phillip-clara-icerik\ses')
import el3b
el3b.DEFTER = os.path.join(B, 'harcama.json'); el3b.BUTCE = 400
import efekt3b as E
NO = ', close and dry, gentle, one-shot, no music, no voices, no reverb tail'
L = [('tas-koy', 'One wooden checkers piece being set down on a wooden game board: a single soft warm wooden tock', .5, 2, .6),
     ('tas-kaydir', 'A wooden game piece sliding a short way across a smooth wooden board and stopping with a tiny soft tap', .6, 2, .55),
     ('tas-al', 'A wooden checkers piece hopping over another piece and knocking it off: two quick light wooden clacks', .6, 2, .6),
     ('bilye', 'One small glass marble dropped into a small carved wooden bowl: a soft rounded woody clink', .5, 2, .6),
     ('bilye-cok', 'A small handful of glass marbles poured into a carved wooden bowl, soft woody clinks', .9, 2, .55)]
S = {}
for ad, istem, sure, n, pi in [(a, i + NO, s, n, p) for a, i, s, n, p in L]:
    S[ad] = []
    for v in range(n):
        p = os.path.join(B, '%s-%d.mp3' % (ad, v))
        if not os.path.exists(p):
            b, _ = el3b.ses_uret(istem, sure, pi); open(p, 'wb').write(b)
        y = E.isle(E.coz(p), False); o = E.olc(y); S[ad].append(o)
    print('%-11s %s' % (ad, ' | '.join('%.2f sn %s LUFS tepe %s dB @%.2f' % (o['sure'], o['lufs'], o['tepe_db'], o['tepe_an']) for o in S[ad])), flush=True)
json.dump(S, open(os.path.join(B, 'olcum.json'), 'w'), indent=1); print('harcanan kredi (bu iş):', el3b.defter()['toplam'])
