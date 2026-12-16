# Sesleri aynı gürlüğe getirip küçük mp3 yapar -> paket/*.mp3 (kur.py dosyanın içine koyar)
import sys,os,glob,subprocess,numpy as np
sys.dont_write_bytecode=True; sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0,r'C:\Users\HP\Desktop\esk\work\phillip-clara-icerik\ses'); import efekt3b as E
B=os.path.dirname(os.path.abspath(__file__)); A=r'C:\Users\HP\Desktop\esk\work\phillip-clara-icerik\ses\efekt3b\islenmis'; T=r'C:\Users\HP\Desktop\esk\work\phillip-clara-t5\ses-secim\efekt'
os.makedirs(B+'/paket',exist_ok=True)
# ad: (dosya, hedef LUFS, en uzun sn)
P={'koy0':(B+'/tas-koy-0.mp3',-23,.4),'koy1':(B+'/tas-koy-1.mp3',-23,.4),'kaydir':(B+'/tas-kaydir-1.mp3',-29,.6),'al':(B+'/tas-al-1.mp3',-22,.5),'bilye0':(B+'/bilye-0.mp3',-25,.35),'bilye1':(B+'/bilye-1.mp3',-25,.45),'avuc':(B+'/bilye-cok-0.mp3',-24,.8),
   'tik':(T+'/tik-0.mp3',-31,.3),'kart':(T+'/cevir-1.mp3',-27,.5),'cin':(T+'/cin-0.mp3',-26,1.),'kazan':(T+'/dogru-1.mp3',-22,1.36),'olmaz':(T+'/yumusak-1.mp3',-25,.5),'kaybet':(A+'/filiz-egil-1.mp3',-25,.65)}
for ad,(yol,hedef,uz) in P.items():
    x=E.isle(E.coz(yol),False)[:int(uz*E.SR)]; c=min(len(x),int(E.SR*.05)); x[-c:]*=np.linspace(1,0,c)**1.5; x=x*10**((hedef-E.gurluk(x))/20); tp=np.abs(x).max(); s=10**(-2/20)
    if tp>s: x=np.tanh(x/s*1.1)/np.tanh(1.1*tp/s)*s if tp<2.2*s else x*s/tp
    o=B+'/paket/%s.mp3'%ad; subprocess.run([E.FFMPEG,'-loglevel','error','-y','-f','f32le','-ar','44100','-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k','-map_metadata','-1',o],input=x.astype(np.float32).tobytes(),check=True)
    print('%-7s %.2f sn %5.1f LUFS tepe %5.1f dB %d bayt'%(ad,len(x)/E.SR,E.gurluk(x),20*np.log10(np.abs(x).max()),os.path.getsize(o)))
