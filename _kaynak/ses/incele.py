import sys,os,glob,numpy as np
sys.dont_write_bytecode=True; sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0,r'C:\Users\HP\Desktop\esk\work\phillip-clara-icerik\ses'); import efekt3b as E
A=r'C:\Users\HP\Desktop\esk\work\phillip-clara-icerik\ses\efekt3b\islenmis'; T=r'C:\Users\HP\Desktop\esk\work\phillip-clara-t5'
t5=[p for p in glob.glob(T+r'\**\*.mp3',recursive=True) if 'efekt' in p.lower()]
for ad in ('paravan','saat-tik','cekmece','posta-kapak','pencere','filiz-egil','cicek-ac'):
    for p in sorted(glob.glob(A+'\\'+ad+'-*.mp3')):
        x=E.coz(p); z=np.sqrt(np.convolve(x**2,np.ones(220)/220,'same')); n=len(z)//220; e=z[:n*220].reshape(n,220).max(1); d=20*np.log10(e/e.max()+1e-6); on=[i for i in range(2,n) if d[i]>-16 and d[i]-d[i-2]>7 and d[i]>=d[max(0,i-3):i+1].max()-.1]; s=[]
        for i in on:
            if not s or i-s[-1]>12: s.append(i)
        X=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2; f=np.fft.rfftfreq(len(x),1/44100); print('%-14s %.2fs %s LUFS agirlik %4.0f Hz vuruslar %s'%(os.path.basename(p)[:-4],len(x)/44100,round(E.gurluk(x),1),(X*f).sum()/X.sum(),[round(i*220/44100,2) for i in s]))
for ad in ('kart','cevir','tik','cin','dogru','yumusak','yengec','adim'):
    for p in sorted(q for q in t5 if os.path.basename(q).startswith(ad+'-') or os.path.basename(q)==ad+'.mp3')[:6]:
        x=E.coz(p); X=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2; f=np.fft.rfftfreq(len(x),1/44100); z=np.sqrt(np.convolve(x**2,np.ones(220)/220,'same')); n=len(z)//220; e=z[:n*220].reshape(n,220).max(1); d=20*np.log10(e/e.max()+1e-6); s=[]
        for i in range(2,n):
            if d[i]>-16 and d[i]-d[i-2]>7 and (not s or i-s[-1]>10): s.append(i)
        print('%-40s %.2fs %s LUFS agirlik %4.0f Hz vuruslar %s'%(p[len(T)+1:],len(x)/44100,round(E.gurluk(x),1),(X*f).sum()/X.sum(),[round(i*220/44100,2) for i in s][:12]))
