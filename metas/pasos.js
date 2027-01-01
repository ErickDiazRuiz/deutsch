/* Pasos con cantidad: en el texto de un paso, {id} es un ingrediente de la receta. {id:1/2} es una parte, {id:Base} lo de ese grupo, {id|picado} lleva corte (y su foto, que vive en el producto: p.ct=[{n,foto,fc}]).
   {agua:60} no es un producto: son 60 ml para todas las porciones de la receta. En el formulario se escriben los nombres; al guardar pasan a id. */
Object.assign(DX,{'Después':'Danach','Así queda':'So sieht es aus','Añadir foto':'Foto hinzufügen','Cambiar foto':'Foto ändern','Foto guardada':'Foto gespeichert','Dibujo':'Zeichnung','Cantidad en el paso':'Menge im Schritt','Escribe el ingrediente entre llaves y la app pone la cantidad según las porciones: {Ajo}. Con corte y foto: {Ajo | picado}. Solo una parte: {Sal: 1/2}.':'Schreib die Zutat in geschweifte Klammern, die App setzt die Menge je nach Portionen ein: {Knoblauch}. Mit Schnitt und Foto: {Knoblauch | picado}. Nur ein Teil: {Salz: 1/2}.','No está en los ingredientes':'Nicht in den Zutaten','Empieza por la primera: es la que más tarda.':'Fang mit dem ersten an: Es dauert am längsten.'});
const PSX=/\{([^{}|]+?)(?::\s*([^{}|]+?))?\s*(?:\|\s*([^{}]+?)\s*)?\}/g;
/* 0,25 se escribe ¼; lo que no es un cuarto exacto va con decimales */
const frQ=n=>{const q=Math.round(n*4)/4;if(Math.abs(q-n)>.02||!q)return nf(Math.round(n*100)/100,2);const e=Math.floor(q),f=['','¼','½','¾'][Math.round((q-e)*4)];return(e||!f?nf(e,0):'')+f};
const psN=p=>{const t=p.n.replace(/\s*\([^)]*\)/g,'').replace(/,\s.*$/,'').replace(/^(.+) para jugo$/,'jugo de $1');return/^(Feldsalat|Speisequark|Schmand|Skyr|Schnitzel|Speck)/.test(t)?t:(t[0].toLowerCase()+t.slice(1)).replace(/^jugo de N/,'jugo de n')};
/* Cantidad como se dice en la cocina: «1 cucharadita de sillao (5 ml)», «½ limón», «100 g de pimiento en tiras (½ unidad)» */
const psQ=(p,g,c)=>{if(c&&nz(psN(p)).endsWith(nz(c)))c='';const nm=psN(p)+(c?' '+c:''),u=p.un||'';
 if(p.me==='u'){if(g<.2)return`un chorrito de ${nm}`;const w=u&&u!=='unidad'&&u!==psN(p)?pluN(u,g<=1?1:2)+' de '+nm:pluN(psN(p),g<=1?1:2)+(c?' '+c:'');return frQ(Math.max(.25,Math.round(g*4)/4))+' '+w}
 if(p.uw&&/^cuchara/.test(u)&&g/p.uw<=6){let k=g/p.uw,w=u;if(u==='cucharada'&&k<.5){k*=3;w='cucharadita'}if(k<.2)return`una pizca de ${nm} (${fq(g,p)})`;k=k<1?Math.max(1,Math.round(k*4))/4:Math.round(k*2)/2;return`${frQ(k)} ${pluN(w,k<=1?1:2)} de ${nm} (${fq(g,p)})`}
 if(p.uw&&['diente','tallo','hoja','rebanada'].includes(u)&&c!=='rallado'){const k=Math.max(.5,Math.round(g/p.uw*2)/2);return`${frQ(k)} ${pluN(u,k<=1?1:2)} de ${nm} (${fq(g,p)})`}
 const k=p.uw&&u&&u!=='lata'&&!/^cuchara/.test(u)&&c!=='rallado'?(g<p.uw?Math.round(g/p.uw*4)/4:Math.round(g/p.uw*2)/2):0;return`${fq(g,p)} de ${nm}${k>=.25?` (${frQ(k)} ${pluN(u,k<=1?1:2)})`:''}`};
/* Lo que pide cada {…} de una línea para n porciones */
const psL=(r,l,n)=>[...l.matchAll(PSX)].map(([t,id,q,c])=>{id=id.trim();const p=prod(id),k=n/r.por;if(!p)return{t,x:q&&+q?`${nf(Math.round(q*k),0)} ml de ${id}`:id};
 const it=r.ing.filter(x=>x[0]===id),s=sum(it,x=>x[1]),f=q&&q.match(/^(\d+)\/(\d+)$/),gr=q&&it.filter(x=>x[2]===q),g=(!q?s:f?s*f[1]/f[2]:gr.length?sum(gr,x=>x[1]):+q||s)*k;return{t,p,g,c,x:g?psQ(p,g,c):psN(p)}});
const psH=(r,l,n)=>{const o=psL(r,l,n);let i=0;return l.split(PSX).filter((_,j)=>j%4===0).map(a=>esc(o[i]?.x.startsWith('un chorrito')?a.replace(/(el )?jugo de $/,''):a)+(i<o.length?`<b>${esc(o[i++].x)}</b>`:'')).join('')};
const ctP=(p,c)=>(p.ct||[]).find(x=>nz(x.n)===nz(c));
/* Fotos de cómo queda cortado lo que se usa en el paso */
const psG=(r,l,n)=>{const o=psL(r,l,n).filter((x,i,a)=>x.c&&x.p&&a.findIndex(y=>y.p===x.p&&y.c===x.c)===i);return o.length?`<div class="psg">${o.map(x=>{const f=ctP(x.p,x.c),t=psN(x.p)+' '+x.c;return`<button class="psi" data-a="ctO" data-v="${x.p.id}|${esc(x.c)}"><span class="ph">${f?.foto?pic({foto:f.foto,n:t}):I('camera')}</span><span class="c">${esc(t[0].toUpperCase()+t.slice(1))}<span class="s">${f?.foto?fq(x.g,x.p)+(fu(x.g,x.p)?' · '+fu(x.g,x.p):''):T1('Añadir foto')}</span></span></button>`}).join('')}</div>`:''};
/* Formulario: id ⇄ nombre */
const psF=t=>(t||'').replace(PSX,(m,id,q,c)=>{const p=prod(id.trim());return p?`{${p.n}${q?': '+q:''}${c?' | '+c:''}}`:m}),
 psI=(t,nw=[])=>(t||'').replace(PSX,(m,a,q,c)=>{const k=nz(a),p=prod(a.trim())||[...S.pro,...nw].find(x=>nz(x.n)===k);return p?`{${p.id}${q?':'+q:''}${c?'|'+c:''}}`:m}),
 psU=t=>{const g=$('#f-ing')?.value;if(g===undefined)return[];const o=new Set(g.split('\n').map(x=>nz(x.trim().replace(/^[\d.,]+\s*(?:g|ml)?\s+/,''))));return[...new Set([...t.matchAll(PSX)].filter(([,a,q])=>!o.has(nz(a))&&!(+q)).map(x=>x[1].trim()))]};
const PSA={
 ctO(v){const[id,c]=v.split('|'),p=prod(id),f=ctP(p,c);if(!f?.foto)return PSA.ctE(v);const t=psN(p)+' '+c;sheet('pej',t[0].toUpperCase()+t.slice(1),`<div class="ctv">${pic({foto:f.foto,n:t})}</div>${f.fc?.[0]?`<p class="s">${f.fc[1]?T1('Foto')+': ':''}${safeU(f.fc[2])?`<a href="${safeU(f.fc[2])}" target="_blank" rel="noopener">${esc(f.fc[0])}</a>`:esc(T1(f.fc[0]))}${f.fc[1]?', '+esc(f.fc[1]):''}</p>`:''}<div class="act"><button data-a="ctE" data-v="${esc(v)}">${I('camera')} ${T1('Cambiar foto')}</button></div>`);fotosIn($('#pej'))},
 ctE(v){const[id,c]=v.split('|'),p=prod(id);shut('pej');form(psN(p)+' '+c,[['foto','Foto','file']],{},async x=>{if(!x.foto)return'Elige una foto';let f;try{f=await fotoPut(x.foto)}catch(e){return'No pude guardar la foto en este dispositivo'}change('Foto guardada',()=>{const q=prod(id);q.ct=[...(q.ct||[]).filter(y=>nz(y.n)!==nz(c)),{n:c,foto:f}]})})}
};
