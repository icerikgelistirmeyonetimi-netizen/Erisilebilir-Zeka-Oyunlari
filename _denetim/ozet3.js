const fs=require('fs');let T={state:0,text:0,ctl:0,fail:0};
for(const f of process.argv.slice(2)){ if(!fs.existsSync(f)){console.log('--- '+f+' (yok)');continue;} const r=JSON.parse(fs.readFileSync(f,'utf8'));
  if(r.count&&typeof r.count==='object'){T.state+=r.count.state;T.text+=r.count.text;T.ctl+=r.count.ctl;T.fail+=r.fail.length;
    const low=r.worst.map(w=>parseFloat(/kontrastı ([\d.]+)/.exec(w)[1])).sort((a,b)=>a-b)[0];
    console.log(`${f.padEnd(24)} durum ${String(r.count.state).padStart(4)} yazı ${String(r.count.text).padStart(5)} düğme ${String(r.count.ctl).padStart(5)} | HATA ${r.fail.length} | en düşük yazı kontrastı ${low} | küçük yazı ${Object.keys(r.small).length} | küçük hedef ${Object.keys(r.target).map(k=>k.replace('button.rv-cell ','rv ')).join(',')} | not ${r.note.length} | mürekkepsiz ${r.noInk.length}`);
    r.fail.slice(0,8).forEach(x=>console.log('     '+x.slice(0,250)));
    [...new Set(r.note.map(n=>n.replace(/: \d+$/,'')))].slice(0,4).forEach(x=>console.log('     not: '+x.slice(0,200)));
  } else { console.log(`${f.padEnd(24)} odak durağı ${r.count} | HATA ${r.fail.length} | sınıra yakın ${r.near.length} | en zayıf ${r.min.k&&r.min.k.toFixed(2)}`); r.fail.slice(0,8).forEach(x=>console.log('     '+x.slice(0,250))); }
}
console.log('TOPLAM durum',T.state,'yazı',T.text,'düğme',T.ctl,'hata',T.fail);
