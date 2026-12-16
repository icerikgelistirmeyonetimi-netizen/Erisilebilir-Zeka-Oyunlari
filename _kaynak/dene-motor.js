const fs=require('fs');const vm=require('vm');const path=require('path');
vm.runInThisContext(fs.readFileSync(path.join(__dirname,'motorlar.js'),'utf8'));
let t=Date.now();const r=salonTestleri();
r.forEach(x=>console.log(x.ok?'GECTI':'KALDI',x.name,x.detail?'('+x.detail+')':''));
console.log(r.filter(x=>x.ok).length+'/'+r.length,(Date.now()-t)+' ms');
// zor seviye süresi ve gücü
for(const [ad,G] of [['Dama',Dama],['DokuzTas',DokuzTas]]){let mx=0,w=0,d=0;for(let g=0;g<4;g++){let s=G.initialState(g%2),n=0;while(!s.over&&n<500){const a=Date.now();const m=G.chooseMove(s,s.turn===1?'hard':'medium');mx=Math.max(mx,Date.now()-a);s=G.applyMove(s,m);n++;}if(s.winner===1)w++;if(s.winner===-1)d++;}console.log(ad,'zor-orta 4 oyun: zor kazandi',w,'berabere',d,'en uzun hamle',mx,'ms');}
