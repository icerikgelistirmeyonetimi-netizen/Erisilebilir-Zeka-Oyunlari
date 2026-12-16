# Kare kare canlandırma siparişi: her ara kare önce gövdeyle, sonra yalnız kol olarak çizdirilir.  python kare-siparis.py [ad ...]
import subprocess,sys,os,concurrent.futures as cf
from PIL import Image
src=open('kol-siparis.py',encoding='utf-8').read(); g={}; exec(src[:src.index("YER={")],g); tas=g['tas']
U=r'C:/Users/HP/.claude/skills/karakter-3b/scripts/uret.py'
ORT="""Everything that is already painted in Image 1 stays exactly as it is: same position, same size, same face, hair, sweater and the other hand. Do not move, turn, zoom or redraw it. Same format 3:2 landscape (1536x1024), same flat background colour, no table, no shadow, no text.
Same soft gouache painting with fine paper grain, same sleeve colour with soft knitted folds, same ribbed cuff, same skin colour, small child's hand with correct fingers.
The upper arm starts at exactly the same shoulder point of the sweater as in Image 2 and Image 3, with the same arm length, sleeve width and hand size."""
# ad: (önceki kare, sonraki kare, taş yeri ya da None, tarif)
K={'kiz-d1':('kiz-din','kiz-al',None,'The hand has just lifted a little from the table: the wrist is slightly raised, the fingers begin to curl to grip something. It holds nothing.'),
'kiz-al2':('kiz-al','kiz-c0',(550,646),'The disc has just been lifted from the table: the hand is a little higher than in Image 2, the elbow still rests low.'),
'kiz-t1':('kiz-al','kiz-c0',(608,622),'The hand with the disc is halfway on its way from the body to the game board, carried above the table.'),
'kiz-c0u':('kiz-al','kiz-c0',(664,592),'The hand with the disc hovers just above its target, clearly higher than in Image 3, the forearm rises a little.'),
'kiz-c0r0':('kiz-al','kiz-c0',(687,614),'The hand puts the disc down on a spot of the board that lies a little further away and a little to the right of the spot in Image 3.'),
'kiz-c0r2':('kiz-al','kiz-c0',(635,686),'The hand puts the disc down on a spot of the board that lies nearer to the viewer, lower and a little to the left of the spot in Image 3.'),
'kiz-g1':('kiz-din','kiz-ara',None,'The arm is being lifted: the elbow still low, the forearm points obliquely up, the loosely open hand is in front of the chest. It holds nothing.'),
'kiz-g2':('kiz-ara','kiz-zafer',None,'The arm swings up and outwards: the elbow is halfway out to the left, the open hand is beside the shoulder at chin height, fingers spreading. It holds nothing.'),
'kiz-gL':('kiz-zafer','kiz-zafer',None,'Almost the same pose as in Image 2: she waves. Only the forearm with the hand is tilted about 14 degrees more to the LEFT around the elbow; the upper arm does not change.'),
'kiz-gR':('kiz-zafer','kiz-zafer',None,'Almost the same pose as in Image 2: she waves. Only the forearm with the hand is tilted about 14 degrees more to the RIGHT around the elbow; the upper arm does not change.'),
'erkek-b1':('erkek-bek','erkek-c1',(720,600),'One third of the way from Image 2 to Image 3: the elbow begins to open, the forearm is lowered a little to the left.'),
'erkek-b2':('erkek-bek','erkek-c1',(692,628),'Two thirds of the way from Image 2 to Image 3: the arm is almost stretched, the hand with the disc is still a little above the final spot.'),
'erkek-a1':('erkek-bek','erkek-a2',(760,594),'Exactly halfway between Image 2 and Image 3: the elbow is half raised, the forearm turns towards the viewer.'),
'erkek-n1':('erkek-c1','erkek-c0',(588,628),'Exactly halfway between Image 2 and Image 3: the arm stretches further to the left, the hand with the disc is carried a little above the table.'),
'erkek-w1':('erkek-bek','erkek-ara',None,'Exactly halfway between Image 2 and Image 3: the hand turns upwards and opens, the palm begins to show, the elbow stays low. It holds nothing.'),
'erkek-w2':('erkek-ara','erkek-zafer',None,'Exactly halfway between Image 2 and Image 3: the open hand rises, the elbow lifts. It holds nothing.'),
'erkek-zL':('erkek-zafer','erkek-zafer',None,'Almost the same pose as in Image 2: he waves. Only the forearm with the hand is tilted about 14 degrees more to the LEFT around the elbow; the upper arm does not change.'),
'erkek-zR':('erkek-zafer','erkek-zafer',None,'Almost the same pose as in Image 2: he waves. Only the forearm with the hand is tilted about 14 degrees more to the RIGHT around the elbow; the upper arm does not change.')}
KOL=open('codex/kol-kiz-al-istem.txt',encoding='utf-8').read(); KOLE=open('codex/kol-erkek-bek-istem.txt',encoding='utf-8').read(); KOLB=open('codex/kol-kiz-din-istem.txt',encoding='utf-8').read(); KOLEB=open('codex/kol-erkek-zafer-istem.txt',encoding='utf-8').read()
def cagir(ad,ref):
    c=subprocess.run([sys.executable,U,'codex',ad]+ref+['--arac','codex','--deneme','2'],capture_output=True,text=True,encoding='utf-8',errors='replace'); return c.returncode
def bir(ad):
    a,b,t,tarif=K[ad]; k=ad.split('-')[0]; kiz=k=='kiz'; her,She,kim=('Her','She','the girl') if kiz else ('His','He','the boy')
    if not os.path.exists('codex/%s.png'%ad):
        r1=k+'.png'
        if t:
            im=Image.open('codex/%s.png'%k).convert('RGB'); d=tas(kiz); im.paste(d,(t[0]-d.width//2,t[1]-d.height//2),d); r1='sablon-%s.png'%ad; im.save('codex/'+r1)
        open('codex/%s-istem.txt'%ad,'w',encoding='utf-8').write("Image 1 is a cut-out figure of %s. %s arm on the LEFT side of the picture is missing%s. Paint the missing arm into Image 1.\nThis is one single frame of a hand-drawn animation. Image 2 is an earlier frame, Image 3 is a later frame of the same movement.\n%s%s\n%s\n"%(kim,her,', and a small round %s wooden disc floats in front of the body'%('dark brown' if kiz else 'cream-white') if t else '',tarif,' %s holds the disc at its upper edge between the thumb and the first two fingers, the back of the hand is up. The disc stays exactly at the place and in the size it has in Image 1.'%She if t else '',ORT))
        c=cagir(ad,[r1,a+'.png',b+'.png']); print(ad,'kod',c,flush=True)
    if not os.path.exists('codex/kol-%s.png'%ad):
        open('codex/kol-%s-istem.txt'%ad,'w',encoding='utf-8').write((KOL if kiz else KOLE) if t else (KOLB if kiz else KOLEB)); c=cagir('kol-'+ad,[ad+'.png']); print('kol-'+ad,'kod',c,flush=True)
if __name__=='__main__':
    with cf.ThreadPoolExecutor(3) as h: list(h.map(bir,sys.argv[1:] or list(K)))
