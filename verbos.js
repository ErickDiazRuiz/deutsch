/* Conjugador: calcula todas las formas a partir de las partes principales de content/9-verbos.txt */
const PERS=['ich','du','er','wir','ihr','sie'];
const VT={pres:[['Presente','Präsens'],'A1'],imp:[['Imperativo','Imperativ'],'A1'],perf:[['Perfekt','Perfekt'],'A2'],prat:[['Präteritum','Präteritum'],'B1'],plus:[['Plusquamperfekt','Plusquamperfekt'],'B1'],fut:[['Futur I','Futur I'],'B1'],k2:[['Konjunktiv II','Konjunktiv II'],'B1'],k2p:[['Konjunktiv II del pasado','Konjunktiv II der Vergangenheit'],'B2']};
const AUX={h:{pres:['habe','hast','hat','haben','habt','haben'],prat:['hatte','hattest','hatte','hatten','hattet','hatten'],k2:['hätte','hättest','hätte','hätten','hättet','hätten']},s:{pres:['bin','bist','ist','sind','seid','sind'],prat:['war','warst','war','waren','wart','waren'],k2:['wäre','wärst','wäre','wären','wärt','wären']},w:{pres:['werde','wirst','wird','werden','werdet','werden'],k2:['würde','würdest','würde','würden','würdet','würden']}};
const lastV=x=>(x.match(/[aeiouäöü]+/g)||['']).at(-1);
const REFL=['mich','dich','sich','uns','euch','sich'];
const needE=s=>/[td]$/.test(s)||/(?:[^aeiouäöülrhmn]|ch)[mn]$/.test(s), sib=s=>/(s|ß|z|x)$/.test(s);
/* v = {b: raíz del infinitivo, sep, ins, du, er, ich, pt, pp, k2, fl} → formas simples sin prefijo separable */
function simple(v){const b=v.b,st=/en$/.test(b)?b.slice(0,-2):b.slice(0,-1),e=needE(st)?'e':'',el=/(el|er)n$/.test(b),i=v.ins;
 const past=x=>/e$/.test(x)?[x,x+'st',x,x+'n',x+'t',x+'n']:[x,x+(/[tdsßz]$/.test(x)?'est':'st'),x,x+'en',x+(/[td]$/.test(x)?'et':'t'),x+'en'];
 const er=v.er||st+e+'t',du=v.du||(sib(st)?st+'t':st+e+'st'),ich=v.ich||(/eln$/.test(b)?b.slice(0,-3)+'le':st+'e');
 const pres=b==='sein'?AUX.s.pres:[ich,du,er,b,st+e+'t',b],prat=b==='sein'?AUX.s.prat:past(v.pt||st+e+'te');
 const k2=b==='sein'?AUX.s.k2:v.k2?past(v.k2):null;
 const iv=v.er&&lastV(st)==='e'&&/^i/.test(lastV(v.er))&&!v.ich&&b!=='werden';
 const imp=['m','3','i'].some(f=>v.fl.includes(f))?null:b==='sein'?['sei','seid','seien']:[iv?v.er.replace(/t$/,''):b==='haben'?'hab':b==='lassen'?'lass':/eln$/.test(b)?b.slice(0,-3)+'le':el||e?st+'e':b==='wissen'?'wisse':b==='werden'?'werde':st,st+e+'t',b];
 const g=v.pp||(/ieren$/.test(b)?'':'ge')+st+e+'t';
 return{pres:pres.map(x=>i+x),prat:prat.map(x=>i+x),k2:k2&&k2.map(x=>i+x),imp:imp&&imp.map(x=>i+x),pp:v.sep+(i?i+g.replace(/^ge/,''):g)}}
/* Todas las formas: cada una es una lista de respuestas válidas; la primera es la que se muestra */
function conj(v){const s=simple(v),r=v.fl.includes('r'),aux=AUX[v.fl.includes('s')?'s':'h'],only=v.fl.includes('3'),tail=v.sep?' '+v.sep:'',rf=i=>r?' '+REFL[i]:'',o={};
 const six=f=>PERS.map((_,i)=>only&&i!==2&&(i!==5||v.fl.includes('1'))?null:[].concat(f(i)));
 o.pres=six(i=>s.pres[i]+rf(i)+tail);const alt=i=>i===1&&/(s|ß|t)est$/.test(s.prat[1])&&!/te$/.test(s.prat[0])&&(/[sß]$/.test(s.prat[0])||v.b==='tun')?[s.prat[1].replace(/est$/,v.b==='tun'?'st':'t')]:[];
 o.prat=six(i=>(v.b==='tun'?[s.prat[i],...alt(i)]:[...alt(i),s.prat[i]]).map(x=>x+rf(i)+tail));
 o.perf=six(i=>aux.pres[i]+rf(i)+' '+s.pp);o.plus=six(i=>aux.prat[i]+rf(i)+' '+s.pp);
 o.fut=six(i=>AUX.w.pres[i]+rf(i)+' '+v.full);
 const w=i=>AUX.w.k2[i]+rf(i)+' '+v.full;o.k2=six(i=>s.k2?(v.full==='werden'?[s.k2[i]]:[s.k2[i]+rf(i)+tail,w(i)]):w(i));
 o.k2p=six(i=>aux.k2[i]+rf(i)+' '+s.pp);
 const [a,b2,c]=s.imp||[];o.imp=s.imp&&[[...new Set([a,/[^e]$/.test(a)&&a!=='sei'&&!(v.er&&/^i/.test(lastV(a.replace(/e$/,'')))&&lastV(v.b.slice(0,-2))==='e')?a+'e':a])].map(x=>x+(r?' dich':'')+tail+'!'),[b2+(r?' euch':'')+tail+'!'],[c+' Sie'+(r?' sich':'')+tail+'!']];
 o.pp=s.pp;return o}
if(typeof module!=='undefined')module.exports={conj,simple,PERS,VT};
