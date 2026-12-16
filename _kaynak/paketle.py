import subprocess,json,base64,sys,os
ES=r'C:/Users/HP/Desktop/simulasyon/node_modules/@esbuild/win32-x64/esbuild.exe'; TR=r'C:/Users/HP/Desktop/simulasyon/04-mevsimler/lib/three.module.js'
K=os.path.dirname(os.path.abspath(__file__))
def veri(p):
    t={'webp':'image/webp','png':'image/png','mp3':'audio/mpeg'}[p.rsplit('.',1)[1]]; return 'data:%s;base64,%s'%(t,base64.b64encode(open(p,'rb').read()).decode())
def paket(giris,ad='Salon'):
    k=json.load(open(K+'/kamera.json')); y=lambda v:[y(x) for x in v] if isinstance(v,list) else (round(v,5) if isinstance(v,float) else v)
    k={a:{b:y(c) for b,c in v.items() if b in('w','h','f','R','t')} for a,v in k.items()}
    r=subprocess.run([ES,K+'/'+giris,'--bundle','--format=iife','--global-name='+ad,'--minify','--target=es2020','--charset=utf8','--legal-comments=inline','--define:__KAMERA__='+json.dumps(k,separators=(',',':')),'--define:__YER__='+json.dumps(json.load(open(K+'/parca/yer.json')),separators=(',',':')),'--define:__UC__='+json.dumps(json.load(open(K+'/uc.json')),separators=(',',':')),'--alias:three='+TR,'--log-level=warning'],capture_output=True,text=True,encoding='utf-8',cwd=K)
    if r.returncode: sys.exit(r.stderr)
    if r.stderr: print(r.stderr)
    return r.stdout
def dokular(): return {n:veri(K+'/doku/%s.webp'%n) for n in ('ahsap','koyu','yesil','tane','yaprak','mantar','cicek')}

PARCA=('raf','bitki','sandalye-sol','sandalye-sag','kiz','erkek','masa','erkek-on','tahta','tas-koyu','tas-acik')+tuple('%s-%s'%(k,f) for k in('kiz','erkek') for f in('uzgun','sevin','kirp'))+tuple(sorted(x[:-5] for x in os.listdir(K+'/parca') if '-p-' in x))
def parcalar(): return {n:veri(K+'/parca/%s.webp'%n) for n in PARCA}
