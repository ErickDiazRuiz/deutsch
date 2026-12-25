// Genera data.js a partir de content/*.txt.  Uso: node build.mjs
import fs from 'fs';
const units=[];let u;const err=[];
for(const f of fs.readdirSync('content').filter(f=>/^[1-6]/.test(f)).sort())fs.readFileSync('content/'+f,'utf8').split('\n').forEach((l,n)=>{
 if(!l.trim())return;const k=l[0],p=l.slice(2).split('|').map(s=>s.trim()),bad=m=>err.push(`${f}:${n+1} ${m}: ${l}`);
 if(l[1]!==' ')return bad('formato');
 const blank=q=>(q.match(/___/g)||[]).length===1;
 ({U(){u={id:p[0],lvl:p[1],t:p[2],s:p[3],grammar:[],vocab:[],choice:[],gap:[],order:[],trans:[],listen:[],sounds:[],read:[],write:[],talk:[]};units.push(u)},
 G(){if(p.length!==3)bad('G');u.grammar.push({lvl:p[0],t:p[1],h:p[2],ex:[]})},
 E(){if(p.length!==4)bad('E');u.grammar.at(-1).ex.push(['e',...p])},
 N(){if(p.length!==4)bad('N');u.grammar.at(-1).ex.push(['n',...p])},
 V(){p[0].split(';').forEach(x=>{const w=x.split('=').map(s=>s.trim());if(w.length!==2||!w[1])bad('V '+x);u.vocab.push(w)})},
 C(){if(p.length!==5||!blank(p[0])||new Set(p.slice(1,4)).size!==3)bad('C');u.choice.push([p[0],p[1],[p[2],p[3]],p[4]])},
 F(){if(p.length!==3||!(blank(p[0])))bad('F');u.gap.push([p[0],p[1].split('/'),p[2]])},
 O(){const s=(p[1]||'').split('/');const key=x=>x.toLowerCase().split(' ').sort().join(' ');if(p.length!==2||s.some(x=>key(x)!==key(s[0])))bad('O');u.order.push([p[0],s])},
 T(){if(p.length!==2)bad('T');u.trans.push(p)},D(){u.listen.push(p[0])},A(){u.sounds.push(p)},
 R(){u.read.push({t:p[0],x:p[1],q:[]})},Q(){if(!/^[rf]$/.test(p[1]))bad('Q');u.read.at(-1).q.push([p[0],p[1]==='r'])},
 W(){u.write.push(p)},S(){if(p.length!==3)bad('S');u.talk.push(p)}}[k]||(()=>bad('tipo')))()});
const ref=[];for(const l of fs.readFileSync('content/7-tablas.txt','utf8').split('\n'))if(l.startsWith('# '))ref.push({t:l.slice(2),r:[]});else if(l.trim())ref.at(-1).r.push(l.split('|'));
ref.forEach(t=>t.r.forEach(r=>r.length!==t.r[0].length&&err.push('tabla '+r.join('|'))));
if(err.length){console.error(err.join('\n'));process.exit(1)}
fs.writeFileSync('data.js','// Generado por build.mjs; edita content/\nconst UNITS='+JSON.stringify(units)+';\nconst REF='+JSON.stringify(ref)+';\n');
const c=k=>units.reduce((a,x)=>a+x[k].length,0);console.log(units.length,'unidades',Object.fromEntries(['grammar','vocab','choice','gap','order','trans','listen','read','write','talk'].map(k=>[k,c(k)])),'lectura preguntas',units.reduce((a,x)=>a+x.read.reduce((b,r)=>b+r.q.length,0),0));
