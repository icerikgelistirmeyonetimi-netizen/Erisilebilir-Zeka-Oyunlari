# Codex'e kol duruşları siparişi: gövdesi sabit figür + taşın duracağı yer (şablon) -> istem dosyaları
from PIL import Image
import numpy as np
TK=Image.open('codex/taslar.png').convert('RGB')
def tas(koyu):
    a=np.asarray(TK.crop((60,320,730,720) if koyu else (800,320,1470,720))).astype(float); m=np.minimum(a[...,0],a[...,2])-a[...,1]; al=np.clip(1-(m-8)/230,0,1)
    im=Image.fromarray(np.dstack([a,al*255]).astype(np.uint8)); b=im.getbbox(); ys,xs=np.where(al>.5); im=im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1)); return im.resize((58,round(58*im.height/im.width)),Image.LANCZOS)
YER={'kiz-al':(532,690),'kiz-c0':(668,650),'kiz-c1':(828,650),'erkek-bek':(736,582),'erkek-c2':(830,655),'erkek-c1':(668,655),'erkek-c0':(508,655)}
ORT="""Everything that is already painted in Image 1 stays exactly as it is: same position, same size, same face, hair, sweater and the other hand. Do not move, turn, zoom or redraw it. Same format 3:2 landscape (1536x1024), same flat background colour, no table, no shadow, no text.
Same soft gouache painting with fine paper grain, same sleeve colour with soft knitted folds, same ribbed cuff, same skin colour, small child's hand with correct fingers."""
K={'kiz':('her','She','the girl','LEFT','green','right','dark brown'),'erkek':('his','He','the boy','LEFT','terracotta','left','cream-white')}
for ad,(x,y) in YER.items():
    k=ad.split('-')[0]; her,She,kim,yan,renk,yon,tr=K[k]
    g=Image.open('codex/%s.png'%k).convert('RGB'); t=tas(k=='kiz'); g.paste(t,(x-t.width//2,y-t.height//2),t); g.save('codex/sablon-%s.png'%ad)
    ne={'al':'picks up the disc from the table beside the body: the arm is relaxed and bent, the elbow rests low near the waist, the hand comes from above',
        'bek':'thinks about the next move and holds the disc ready in the air, exactly like in Image 2: the elbow rests low at table height, the forearm goes up from the elbow to the hand, the hand hangs loosely down from the wrist'}.get(ad.split('-')[1],
        'reaches forward over the table and sets the disc down on a game board: a natural, gently bent reaching arm, the elbow low, the forearm almost level, the hand a little above the disc')
    open('codex/%s-istem.txt'%ad,'w',encoding='utf-8').write(f"""Image 1 is a cut-out figure of {kim}. {her.capitalize()} arm on the {yan} side of the picture is missing, and a small round {tr} wooden disc floats in front of {her} body. Paint the missing arm into Image 1.
{She} {ne}. {She} holds the disc at its upper edge between the thumb and the first two fingers, the other fingers are softly curled, the back of the hand is up. The disc stays exactly at the place and in the size it has in Image 1.
The arm starts at the {yan} shoulder of the sweater, lies in front of the body and is one natural, anatomically correct arm: shoulder, upper arm, elbow, forearm, ribbed cuff, wrist, hand. Image 2 shows how the arms, sleeves and hands of these two children look.
{ORT}
""")
for k in ('kiz','erkek'):
    her,She,kim,yan,renk,yon,tr=K[k]
    open('codex/%s-zafer-istem.txt'%k,'w',encoding='utf-8').write(f"""Image 1 is a cut-out figure of {kim}. {her.capitalize()} arm on the {yan} side of the picture is missing. Paint the missing arm into Image 1.
{She} has just won the game and throws this arm up in joy: the upper arm goes out from the {yan} shoulder to the {yan.lower()}, the elbow is bent, the forearm points up, the open hand with spread fingers is beside {her} head at the height of {her} forehead. The arm does not cover {her} face.
It is one natural, anatomically correct arm in the {renk} sweater: shoulder, upper arm, elbow, forearm, ribbed cuff, wrist, hand. Image 2 shows how the arms, sleeves and hands of these two children look.
{ORT}
""")
