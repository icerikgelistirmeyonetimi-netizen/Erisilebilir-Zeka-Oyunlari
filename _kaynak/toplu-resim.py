# ref/ altındaki ekran görüntülerini tek resimde toplar
from PIL import Image
def T(ad,L):
    C=Image.new('RGB',(2056,1740),(10,18,22))
    for i,a in enumerate(L): C.paste(Image.open('ref/%s.png'%a).convert('RGB').resize((1026,577),Image.LANCZOS),(i%2*1030,i//2*581))
    C.save('ref/%s.png'%ad)
G=['xox','mangala','dama','reversi','dokuztas','hafiza']
T('alt-sayfalar',['e-k-'+g for g in G]); T('T2',['e-a-xox','e-a-mangala','e-a-dokuztas','e-a-hafiza','s-hafiza-eslesme','s-xox-son2'])
C=Image.new('RGB',(6*396,844))
for i,a in enumerate(G): C.paste(Image.open('ref/e-tel-%s.png'%a).convert('RGB'),(i*396,0))
C.resize((1980,703),Image.LANCZOS).save('ref/T3.png')
