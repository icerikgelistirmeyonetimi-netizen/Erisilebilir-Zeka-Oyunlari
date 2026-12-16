# Codex siparişlerini sırayla koşar: python sira.py "ad|ref1,ref2" ...   (aynı anda 2)
import sys, subprocess, concurrent.futures as cf, os, time
U=r'C:/Users/HP/.claude/skills/karakter-3b/scripts/uret.py'; K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'codex')
def bir(a):
    ad,_,r=a.partition('|'); t=time.time()
    c=subprocess.run([sys.executable,U,K,ad]+[x for x in r.split(',') if x]+['--arac','codex','--deneme','2'],capture_output=True,text=True,encoding='utf-8',errors='replace')
    print(ad,'kod',c.returncode,'%.0f sn'%(time.time()-t),(c.stdout or '')[-200:].replace('\n',' '),(c.stderr or '')[-200:],flush=True)
with cf.ThreadPoolExecutor(3) as h: list(h.map(bir,sys.argv[1:]))
