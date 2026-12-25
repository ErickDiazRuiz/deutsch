// Genera data.js a partir de content/*.txt.  Uso: node build.mjs
import fs from 'fs';
const units=[];let u;const err=[];
for(const f of fs.readdirSync('content').filter(f=>/^[1-68]-/.test(f)).sort())fs.readFileSync('content/'+f,'utf8').split('\n').forEach((l,n)=>{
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
// Traducciones, títulos y etiquetas de gramática
let d,gi,wi;const QT={'negación':'Verneinung','können, cortés':'können, höflich','reflexivo':'reflexiv','pedir':'Speisen auswählen','recomendar':'einen Tipp geben','cita':'beim Arzt','receta':'vom Arzt','cancelar':'nicht kommen','delante':'davor','consecuencia, una palabra':'Folge, ein Wort','haben, deseo':'haben, Wunsch','en vez de':'Alternative','terminación':'Endung','durante':'in dieser Zeit','lugar':'Ort','alguien':'eine Person','transferir':'Geld schicken','retirar':'Geld bekommen','abrir':'neu anlegen','sufijo':'Suffix','schließen, estado':'schließen, Zustand','estilo indirecto':'indirekte Rede','steigen → sustantivo':'steigen → Nomen','en caso de que':'Bedingung','en su lugar':'Alternative','buchen, presente':'buchen, Präsens'};
const usedQ=new Set();const qde=q=>q.replace(/\(([^)]*)\)/g,(m,x)=>{if(QT[x]){usedQ.add(x);return'('+QT[x]+')'}return m});
fs.readFileSync('content/de.txt','utf8').split('\n').forEach((l,n)=>{if(!l.trim())return;const bad=m=>err.push(`de.txt:${n+1} ${m}: ${l.slice(0,90)}`),x=l.slice(2),p=x.split('|').map(s=>s.trim());
 if(l[0]==='U'){d=units.find(u=>u.id===p[0]);if(!d||p.length!==5)return bad('U');d.t=[p[1],p[2]];d.s=[p[3],p[4]];gi=wi=0;d.ok=0}
 else if(l[0]==='#'){if(p[0]==='*'){d.tag=Object.fromEntries(['grammar','choice','gap','order'].map(k=>[k,'W'.repeat(d[k].length)]));d.ok++;return}if(p.length!==4)bad('#');[['grammar',0],['choice',1],['gap',2],['order',3]].forEach(([k,i])=>{if(p[i].length!==d[k].length||/[^SVADPNKXGW]/.test(p[i]))bad('etiquetas '+k)});d.tag={grammar:p[0],choice:p[1],gap:p[2],order:p[3]};d.ok++}
 else if(l[0]==='G'){const g=d.grammar[gi++];if(!g||p.length!==2)return bad('G');const T=(g.h.match(/<table>.*<\/table>/)||[''])[0];if(!!T!==p[1].includes('{T}'))bad('tabla');g.t=[g.t,p[0]];g.h=[g.h,p[1].replace('{T}',T)]}
 else if(l[0]==='C'){if(p.length!==d.choice.length)bad('C '+p.length);d.choice.forEach((c,i)=>{c[3]=[c[3],p[i]];c[4]=qde(c[0])});d.ok++}
 else if(l[0]==='F'){if(p.length!==d.gap.length)bad('F '+p.length);d.gap.forEach((c,i)=>{c[2]=[c[2],p[i]];c[3]=qde(c[0])});d.ok++}
 else if(l[0]==='W'){const w=d.write[wi++];if(!w)return bad('W');w[1]=[w[1],x.trim()]}else bad('tipo')});
units.forEach(u=>{if(u.ok!==3||u.grammar.some(g=>!Array.isArray(g.t))||u.write.some(w=>!Array.isArray(w[1])))err.push('sin traducir '+u.id);delete u.ok});
Object.keys(QT).forEach(k=>usedQ.has(k)||err.push('sin uso '+k));
// Temas de gramática por nivel: cada tarjeta y cada ejercicio pertenece a un solo tema
const topics=[],own={},cown={},K3=['choice','gap','order'];
const lines=fs.readFileSync('content/temas-gramatica.txt','utf8').split('\n').filter(l=>l.trim()&&l[0]!=='#').map(l=>l.split('|'));
const U=id=>units.find(u=>u.id===id)||(err.push('unidad '+id),{grammar:[],choice:[],gap:[],order:[],tag:{}});
const take=(o,k,t)=>{if(o[k])err.push(`${k} repetido en ${t} y ${o[k]}`);o[k]=t};
for(const l of lines){if(l.length!==6||!/^(A1|A2|B1|B2)$/.test(l[1])){err.push('tema '+l);continue}const t={id:l[0],lvl:l[1],t:[l[2],l[3]],cards:[],ex:[]};topics.push(t);
 for(const c of l[4].split(' ')){const[u,i]=c.split(':');for(const n of i==='*'?U(u).grammar.keys():i.split(',').map(Number)){if(!U(u).grammar[n])err.push('tarjeta '+c);take(cown,u+':'+n,t.id);t.cards.push([u,n])}}
 for(const x of l[5].split(' ')){const m=x.match(/^(\w+)\.(\w+):(.*)$/);if(m)for(const n of m[3].split(',').map(Number)){if(!U(m[1])[m[2]][n])err.push('ejercicio '+x);take(own,`${m[1]}.${m[2]}.${n}`,t.id);t.ex.push([m[1],m[2],n])}}}
lines.forEach((l,ti)=>{for(const x of l[5].split(' ')){const m=x.match(/^(\w+)\/(.+)$/);if(!m)continue;const u=U(m[1]);let n=0;for(const k of K3)u[k].forEach((_,i)=>{const id=`${m[1]}.${k}.${i}`;if(!own[id]&&(m[2]==='*'||m[2].includes(u.tag[k][i]))){own[id]=l[0];topics[ti].ex.push([m[1],k,i]);n++}});if(!n)err.push(`selector vacío ${l[0]} ${x}`)}});
units.forEach(u=>{u.grammar.forEach((_,i)=>cown[u.id+':'+i]||err.push(`tarjeta sin tema ${u.id}:${i}`));K3.forEach(k=>u[k].forEach((_,i)=>own[`${u.id}.${k}.${i}`]||err.push(`ejercicio sin tema ${u.id}.${k}.${i} [${u.tag[k][i]}]`)))});
topics.forEach(t=>t.ex.length<3&&console.log('pocos ejercicios:',t.id,t.ex.length));
const ref=[];for(const l of fs.readFileSync('content/7-tablas.txt','utf8').split('\n'))if(l.startsWith('# '))ref.push({t:l.slice(2),r:[]});else if(l.trim())ref.at(-1).r.push(l.split('|'));
ref.forEach(t=>t.r.forEach(r=>r.length!==t.r[0].length&&err.push('tabla '+r.join('|'))));
// Verbos
const verbs=[];for(const l of fs.readFileSync('content/9-verbos.txt','utf8').split('\n')){if(!l.trim()||l[0]==='#')continue;const p=l.split('|'),m=p[0].match(/^(?:([^·_]+)([·_]))?(.+)$/),v={b:m[3],sep:m[2]==='·'?m[1]:'',ins:m[2]==='_'?m[1]:'',es:p[1],ej:p.at(-1)};v.full=v.sep+v.ins+v.b;
 if(p.length===8){const[du,er,ich]=p[2].split(',');Object.assign(v,{du,er,ich,pt:p[3],pp:p[4],k2:p[6],fl:p[5].split(',').filter(Boolean),ty:p[5].split(',').includes('m')?'mo':/e$/.test(p[3])?'mi':'st'})}
 else if(p.length===4&&p[2][0]==='='){const[f,...fl]=p[2].slice(1).split(','),o=verbs.find(x=>x.full===f);if(!o){err.push('verbo base '+l);continue}Object.assign(v,{du:o.du,er:o.er,ich:o.ich,pt:o.pt,pp:o.pp,k2:o.k2,ty:o.ty,of:f,fl})}
 else if(p.length===4)Object.assign(v,{fl:p[2].split(',').filter(Boolean),ty:'we'});else err.push('verbo '+l);
 if(verbs.some(x=>x.full===v.full))err.push('verbo repetido '+v.full);v.id=v.full.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');for(const k in v)if(v[k]===''||v[k]===undefined)if(!['sep','ins'].includes(k))delete v[k];verbs.push(v)}
// Traducciones al español de todo lo que está en alemán
const TR={},grp={};{let k='';for(const l of fs.readFileSync('content/10-traducciones.txt','utf8').split('\n')){if(!l.trim()||l[0]==='#')continue;if(l[0]==='@'){k=l.slice(1).trim();if(grp[k])err.push('grupo repetido '+k);grp[k]=[]}else grp[k].push(l.trim())}}
const need=(k,n)=>{const g=grp[k]||[];if(g.length!==n)err.push(`traducción ${k}: hay ${g.length}, faltan hasta ${n}`);delete grp[k];return g};
for(const u of units){[['c',u.choice],['g',u.gap],['l',u.listen],['s',u.sounds],['t',u.talk],['r',u.read],['q',u.read.flatMap(r=>r.q)],['e',u.grammar.flatMap(g=>g.ex)]].forEach(([k,a])=>{if(!a.length)return;const g=need(u.id+'.'+k,a.length);if('tr'.includes(k))g.forEach(x=>x.split(' ~ ').length===2||err.push('falta ~ en '+u.id+k+': '+x));if(k==='e'){let n=0;u.grammar.forEach((c,i)=>{if(c.ex.length)TR[`${u.id}.e${i}`]=g.slice(n,n+=c.ex.length)})}else g.forEach((x,i)=>TR[u.id+'.'+k+i]='tr'.includes(k)?x.split(' ~ '):x)})}
need('vb',verbs.length).forEach((x,i)=>verbs[i].ejs=x);Object.keys(grp).forEach(k=>err.push('grupo sobrante '+k));
const flat=x=>x.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
for(const l of fs.readFileSync('content/11-ejemplos.txt','utf8').split('\n')){if(!l.trim()||l[0]==='#')continue;const i=l.indexOf('|'),[u,n]=l.slice(0,i).split('.'),g=(units.find(x=>x.id===u)||{grammar:[]}).grammar[n];if(!g){err.push('tarjeta '+l);continue}
 TR[`${u}.h${n}`]=l.slice(i+1).split(' // ').map(x=>{const j=x.lastIndexOf(' = '),p=[x.slice(0,j).trim(),x.slice(j+3).trim()];if(j<0||!flat(g.h[0]).includes(p[0].replace(/[.…]+$/,'')))err.push(`ejemplo ${u}.${n} no está en la tarjeta: ${p[0]}`);return p})}
if(err.length){console.error(err.join('\n'));process.exit(1)}
fs.writeFileSync('data.js','// Generado por build.mjs; edita content/\nconst UNITS='+JSON.stringify(units)+';\nconst TOPICS='+JSON.stringify(topics)+';\nconst VERBS='+JSON.stringify(verbs)+';\nconst TR='+JSON.stringify(TR)+';\nconst REF='+JSON.stringify(ref)+';\n');
const c=k=>units.reduce((a,x)=>a+x[k].length,0);console.log(units.length,'unidades',Object.fromEntries(['grammar','vocab','choice','gap','order','trans','listen','read','write','talk'].map(k=>[k,c(k)])),'lectura preguntas',units.reduce((a,x)=>a+x.read.reduce((b,r)=>b+r.q.length,0),0));
