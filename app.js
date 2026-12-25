const $=s=>document.querySelector(s), main=$('#main');
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=(d=new Date())=>d.toLocaleDateString('sv');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

const I=n=>`<svg class="i" aria-hidden="true"><use href="icons.svg#${n}"/></svg>`;

/* Idioma: L(es,de) para la interfaz, T([es,de]) para el contenido */
let lang=cfg('lang')||'es';
const L=(es,de)=>lang==='de'?de:es, T=x=>Array.isArray(x)?x[lang==='de'?1:0]:x;

/* Organización por temas y por gramática */
const LV={a:[['Base A1–A2','Basis A1–A2'],'a'],v:[['Vida diaria A2','Alltag A2'],'v0'],b:[['B1','B1'],'b'],p:[['B2','B2'],'p'],x:[['Examen','Prüfung'],'x']};
const cls=l=>LV[l][1], ORD='avbpx', byId=Object.fromEntries(UNITS.map(u=>[u.id,u]));
const AREAS=[
 [['Día a día','Alltag'],[['alltag','sun',['Vida diaria y recuerdos','Alltag und Erinnerungen'],['a1','a3','a5']],['essen','utensils',['Comida, compras y ropa','Essen, Einkaufen, Kleidung'],['a6','v1']],['wohnen','door-open',['Vivienda, caminos y trámites','Wohnen, Wege, Behörden'],['a2','a4','v4']],['gesund','heart-pulse',['Salud y bienestar','Gesundheit und Wohlbefinden'],['a7','v2','c8']],['reisen','luggage',['Viajes y tiempo libre','Reisen und Freizeit'],['v3','c1']]]],
 [['Trabajo y dinero','Arbeit und Geld'],[['arbeit','briefcase',['Trabajo y estudios','Arbeit und Studium'],['v5','c4','p4']],['technik','plug',['Tecnología y consumo','Technik und Konsum'],['c2','p1']],['geld','wallet',['Dinero y banco','Geld und Bank'],['c12']]]],
 [['Personas y planes','Menschen und Pläne'],[['freunde','handshake',['Amistad y relaciones','Freundschaft und Beziehungen'],['c7','p6']],['leben','shuffle',['Cambios y decisiones','Veränderungen und Entscheidungen'],['c3','p2']],['zukunft','telescope',['Planes y futuro','Pläne und Zukunft'],['c6']]]],
 [['El mundo','Die Welt'],[['umwelt','leaf',['Medio ambiente y clima','Umwelt und Wetter'],['c5']],['stadt','building-2',['Ciudad y campo','Stadt und Land'],['c11']],['kultur','drama',['Cultura y noticias','Kultur und Nachrichten'],['c9','p3']],['gesellschaft','scale',['Sociedad y debate','Gesellschaft und Debatte'],['c10','p5']]]],
 [['Examen','Prüfung'],[['pruefung','graduation-cap',['Goethe-Zertifikat B1','Goethe-Zertifikat B1'],['x1']]]]];
const THEMES=AREAS.flatMap(a=>a[1]).map(([id,ic,t,us])=>({id,ic,t,units:us.map(i=>byId[i])})), themeById=Object.fromEntries(THEMES.map(t=>[t.id,t])), themeOf=u=>THEMES.find(t=>t.units.includes(u));
const GL={A1:['a',['A1: lo básico','A1: Grundlagen'],['Aprende todos estos temas primero, en el orden que quieras.','Lerne zuerst alle diese Themen, die Reihenfolge ist egal.']],A2:['v0',['A2: base ampliada','A2: Aufbau'],['Cuando domines A1. El orden dentro del nivel es libre.','Wenn du A1 kannst. Die Reihenfolge ist egal.']],B1:['b',['B1: intermedio','B1: Mittelstufe'],['Tu nivel de curso actual.','Dein aktuelles Kursniveau.']],B2:['p',['B2: avanzado','B2: Fortgeschritten'],['Para después de B1.','Für die Zeit nach B1.']]};
const TOP=Object.fromEntries(TOPICS.map(t=>[t.id,t]));TOPICS.forEach(t=>t.cards.forEach(([u,i])=>byId[u].grammar[i].lv=t.lvl));

/* Ejercicios. El tema de viajes conserva los identificadores de la primera versión */
const pre=u=>u.id==='c1'?'':u.id+'.';
const extras=u=>S.extra.filter(x=>(x[4]||'c1')===u.id);
const gaps=u=>[...u.gap,...extras(u).map(x=>[x[1],x[2],x[3]])];
const idOf=(u,k,i)=>k==='gap'&&i>=u.gap.length?'ia:'+gaps(u)[i][0]:pre(u)+k+i;
const reads=u=>u.read.flatMap(r=>r.q);
const KINDS={choice:['Elegir','Auswählen'],gap:['Completar','Ergänzen'],order:['Ordenar','Ordnen'],trans:['Traducir','Übersetzen'],read:['Leer','Lesen']};
const list=(u,k)=>k==='gap'?gaps(u):k==='read'?reads(u):u[k];
const refs=u=>Object.keys(KINDS).flatMap(k=>list(u,k).map((_,i)=>({u,k,i,id:idOf(u,k,i)})));
const allRefs=()=>UNITS.flatMap(refs);
const topRefs=t=>[...t.ex.map(([u,k,i])=>({u:byId[u],k,i,id:idOf(byId[u],k,i)})),...S.extra.filter(x=>x[5]===t.id).flatMap(x=>{const u=byId[x[4]||'c1'],i=u.gap.length+extras(u).indexOf(x);return[{u,k:'gap',i,id:idOf(u,'gap',i)}]})];
const lvRefs=l=>TOPICS.filter(t=>t.lvl===l).flatMap(topRefs);
const themeRefs=t=>t.units.flatMap(refs);
const isOk=id=>!!(S.done[id]&&S.done[id][0]);
const score=x=>{const r=Array.isArray(x)?x:refs(x);return[r.filter(y=>isOk(y.id)).length,r.length]};

function mark(id,ok,err){if(!S.days.includes(day()))S.days.push(day());
 if(id)S.done[id]=[ok?1:0,Date.now()];
 if(!ok&&err){S.errors=S.errors.filter(e=>ekey(e)!==ekey(err));S.errors.push({...err,t:Date.now()})}save()}
function streak(){let n=0,d=new Date();if(!S.days.includes(day(d)))d.setDate(d.getDate()-1);while(S.days.includes(day(d))){n++;d.setDate(d.getDate()-1)}return n}
const norm=s=>s.toLowerCase().replace(/[.,!?;:„“"”»«–]/g,' ').replace(/\s+/g,' ').trim();
const fold=s=>norm(s).replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss').replace(/([aou])e/g,'$1');

/* Vocabulario: repaso espaciado */
const STEP=[0,1,3,7,14,30,60];
const due=w=>{const s=S.srs[w];return !!s&&Date.now()>=s[1]+STEP[s[0]]*864e5-36e5};
const allVocab=()=>UNITS.flatMap(u=>u.vocab.map(v=>({u,v})));
const dueCards=()=>{const seen=new Set();return allVocab().filter(({v})=>due(v[0])&&!seen.has(v[0])&&seen.add(v[0]))};

/* Voz */
function say(t,rate=.95){if(!window.speechSynthesis)return alert(L('Este navegador no puede leer en voz alta.','Dieser Browser kann nicht vorlesen.'));speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=rate;speechSynthesis.speak(u)}
const sayWord=w=>say(w.replace(/\(.*?\)/g,'').split(',')[0]);
function listenMic(btn,cb){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return alert(L('El dictado no está disponible en este navegador. Prueba Chrome, o usa el micrófono del teclado.','Diktieren geht in diesem Browser nicht. Nimm Chrome oder das Mikrofon der Tastatur.'));
 const r=new R(),old=btn.innerHTML;r.lang='de-DE';btn.textContent=L('● Escuchando…','● Ich höre zu …');btn.disabled=true;
 r.onresult=e=>cb(e.results[0][0].transcript);
 r.onerror=e=>alert(L('Micrófono: ','Mikrofon: ')+({'not-allowed':L('falta el permiso.','Die Erlaubnis fehlt.'),'no-speech':L('no he oído nada.','Ich habe nichts gehört.'),'network':L('sin conexión.','Keine Verbindung.')}[e.error]||e.error));
 r.onend=()=>{btn.innerHTML=old;btn.disabled=false};r.start()}
const mic=(target,btn)=>listenMic(btn,t=>{target.value=(target.value+' '+t).trim();target.dispatchEvent(new Event('input'))});

const NUM={1:'eins',2:'zwei',3:'drei',4:'vier',5:'fünf',6:'sechs',7:'sieben',8:'acht',9:'neun',10:'zehn',11:'elf',12:'zwölf',20:'zwanzig'};
const toks=s=>norm(s).split(' ').filter(Boolean).map(w=>NUM[w]||w);
const same=(a,b)=>toks(a).join(' ')===toks(b).join(' ');
// Marca en verde las palabras del modelo que aparecen, en orden, en la respuesta (LCS)
function diff(model,got){const M=model.split(/\s+/),A=M.map(w=>toks(w)[0]||''),B=toks(got),n=A.length,m=B.length,L=Array.from({length:n+1},()=>Array(m+1).fill(0));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=A[i]===B[j]?1+L[i+1][j+1]:Math.max(L[i+1][j],L[i][j+1]);
 let j=0;return M.map((w,i)=>{if(!A[i])return esc(w);while(j<m&&A[i]!==B[j]&&L[i][j+1]===L[i][j])j++;const ok=j<m&&A[i]===B[j];if(ok)j++;return`<span class="${ok?'ok':'no'}">${esc(w)}</span>`}).join(' ')}

/* Gemini */
async function gemini(system,contents){const key=cfg('key');if(!key)throw new Error(L('Falta tu clave de Gemini. Ponla en Ajustes.','Dein Gemini-Schlüssel fehlt. Trag ihn in den Einstellungen ein.'));
 const models=[cfg('model')||'gemini-3.8-flash','gemini-3.5-flash-lite'];let last;
 for(const m of [...new Set(models)]){
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({system_instruction:{parts:[{text:system}]},contents,generationConfig:{responseMimeType:'application/json'}})});
  const j=await r.json().catch(()=>({}));
  if(r.ok){const t=(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');try{return JSON.parse(t.replace(/^\s*```(json)?|```\s*$/g,''))}catch(e){last=new Error(L('Gemini dio una respuesta incompleta. Prueba otra vez.','Die Antwort von Gemini war unvollständig. Versuch es noch einmal.'));continue}}
  last=new Error(r.status===429?L('Has llegado al límite gratuito de Gemini. Espera un poco.','Das kostenlose Limit von Gemini ist erreicht. Warte ein bisschen.'):`Gemini ${r.status}: ${j.error?.message||'error'}`);if(![404,429,500,503].includes(r.status))break}
 throw last}
const NIVEL={a:'A2',v:'A2-B1',b:'B1',p:'B2',x:'B1 (examen Goethe)'};
const inLang=()=>L('en español','in einfachem Deutsch (B1)');
const tutor=u=>`Eres profesor de alemán de un hispanohablante. Nivel: ${NIVEL[u.lvl]}. Tema: ${u.t[1]} (${u.s[1]}). Todas las explicaciones, notas, tipos, reglas y pistas van ${inLang()}, breves. Vigila: inversión tras dann/zuerst/danach/also, mayúscula de sustantivos, wenn/als, pronombres reflexivos, auxiliar del Perfekt, declinación de adjetivos, género, negación omitida, posición del verbo.`;
const ask=(u,text)=>gemini(tutor(u),[{role:'user',parts:[{text}]}]);
const CORR=`"corregido": texto completo corregido en alemán, "errores": [{"original","correccion","tipo","regla"}] (vacío si no hay errores reales)`;
function showCorr(box,r){const e=r.errores||[];box.innerHTML=`<div class="card b">${r.nota?`<p><b>${esc(r.nota)}</b></p>`:''}<p>${esc(r.corregido)}</p><button data-say>${I('volume-2')} ${L('Escuchar','Anhören')}</button>
 ${e.length?e.map(x=>`<div class="card"><p class="no">${esc(x.original)}</p><p class="ok">${esc(x.correccion)}</p><p class="s">${esc(x.tipo)}: ${esc(x.regla)}</p></div>`).join(''):`<p class="ok">${L('Sin errores.','Keine Fehler.')}</p>`}
 ${r.frases?.length?`<h2>${L('Frases útiles','Nützliche Sätze')}</h2>${r.frases.map(f=>`<p>• ${esc(f)}</p>`).join('')}`:''}</div>`;
 box.querySelector('[data-say]').onclick=()=>say(r.corregido);
 e.forEach(x=>mark(null,false,{q:x.original,a:x.correccion,why:x.regla}));mark(null,true)}
async function run(btn,box,fn){btn.disabled=true;box.innerHTML=`<p class="mut">${L('Un momento…','Einen Moment …')}</p>`;try{await fn()}catch(e){box.innerHTML=`<p class="no">${esc(e instanceof TypeError?L('Sin conexión con Gemini.','Keine Verbindung zu Gemini.'):e.message)}</p>`}btn.disabled=false}

/* Tarjeta de ejercicio */
function card({u,k,i,id},showUnit){const it=list(u,k)[i], de=lang==='de';
 const mk=h=>{const c=el(`<div class="card ${cls(u.lvl)}" data-id="${esc(id)}">${showUnit?`<p class="s">${T(u.t)}</p>`:''}${h}<div class="fb"></div></div>`);if(isOk(id))c.querySelector('.fb').innerHTML=`<p class="s">${L('Ya lo hiciste bien','Schon richtig gelöst')}</p>`;return c};
 const fb=(c,ok,txt)=>{c.classList.toggle('good',ok);c.classList.toggle('miss',!ok);c.querySelector('.fb').innerHTML=`<p class="${ok?'ok':'no'}">${ok?L('Correcto.','Richtig.'):L('No.','Nein.')} ${txt}</p>`};
 const CHK=L('Comprobar','Prüfen'),SOL=L('Solución: ','Lösung: ');
 if(k==='choice'){const[q0,a,w,why,qd]=it,q=de?qd:q0,c=mk(`<p class="q">${q}</p>${shuffle([a,...w]).map(v=>`<button class="opt">${v}</button>`).join('')}`);
  c.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=b.textContent===a;mark(id,ok,{q,a,why:T(why)});fb(c,ok,T(why))});return c}
 if(k==='gap'){const[q0,a,h0,qd]=it,q=de&&qd||q0,h=T(h0),c=mk(`<p class="q">${esc(q)}</p><p class="s">${esc(h)}</p><input autocomplete="off" autocapitalize="off" spellcheck="false"><button class="chk">${CHK}</button>`),inp=c.querySelector('input');
  c.querySelector('.chk').onclick=()=>{const v=inp.value.trim();if(!v)return;const ok=a.some(z=>norm(z)===norm(v)),near=!ok&&a.some(z=>fold(z)===fold(v));mark(id,ok,{q,a:a.join(' / '),why:h});
   const caps=ok&&!a.includes(v)&&a.find(z=>norm(z)===norm(v));
   fb(c,ok,ok?(caps?L('Ojo con la mayúscula: ','Achte auf die Großschreibung: ')+esc(caps):''):(near?L('Casi, revisa ä/ö/ü/ß. ','Fast! Prüfe ä/ö/ü/ß. '):'')+SOL+esc(a.join(' / ')))};
  inp.onkeydown=e=>{if(e.key==='Enter')c.querySelector('.chk').click()};return c}
 if(k==='order'){const[es,sol]=it,words=shuffle(sol[0].split(' ')),c=mk(`<p class="s">${L('Ordena la traducción','Ordne die Übersetzung')}</p><p class="q">${es}</p><div class="msg line">&nbsp;</div><div class="pool">${words.map(w=>`<button>${w}</button>`).join('')}</div><button class="pri chk">${CHK}</button><button class="clr">${L('Borrar','Löschen')}</button>`);
  let got=[];const line=c.querySelector('.line');c.querySelectorAll('.pool button').forEach(b=>b.onclick=()=>{got.push(b.textContent);b.disabled=true;line.textContent=got.join(' ')});
  c.querySelector('.clr').onclick=()=>{got=[];line.innerHTML='&nbsp;';c.querySelectorAll('.pool button').forEach(b=>b.disabled=false)};
  c.querySelector('.chk').onclick=()=>{if(got.length<words.length)return fb(c,false,L('Usa todas las palabras.','Benutze alle Wörter.'));const ok=sol.some(s=>norm(s)===norm(got.join(' ')));mark(id,ok,{q:es,a:sol[0],why:L('Orden de palabras','Wortstellung')});fb(c,ok,ok?'':SOL+sol.join(' / '))};return c}
 if(k==='trans'){const[es,m]=it,c=mk(`<p class="s">${L('Traduce al alemán','Übersetze ins Deutsche')}</p><p class="q">${es}</p><textarea rows="2"></textarea><button class="mc">${I('mic')} ${L('Hablar','Sprechen')}</button><button class="pri chk">${L('Corregir','Korrigieren')}</button>`),b=c.querySelector('.chk'),f=c.querySelector('.fb'),ta=c.querySelector('textarea');
  c.querySelector('.mc').onclick=e=>mic(ta,e.target);
  b.onclick=()=>{const v=ta.value.trim();if(!v)return;
   if(norm(v)===norm(m)){mark(id,true);return fb(c,true,v===m?'':L('Modelo: ','Muster: ')+esc(m))}
   if(!cfg('key')){f.innerHTML=`<p>${L('Modelo (puede haber otras correctas)','Muster (andere Lösungen sind möglich)')}: <b>${m}</b></p><button>${L('La mía está bien','Meine ist richtig')}</button><button>${L('Me equivoqué','Ich hatte einen Fehler')}</button>`;const[y,n]=f.querySelectorAll('button');y.onclick=()=>{mark(id,true);fb(c,true,'')};n.onclick=()=>{mark(id,false,{q:es,a:m,why:L('Traducción','Übersetzung')});fb(c,false,m)};return}
   run(b,f,async()=>{const r=await ask(u,`Traducir: "${es}". Modelo: "${m}". Mi respuesta: "${v}". Acepta variantes correctas. JSON: {${CORR}}`);showCorr(f,r);mark(id,!(r.errores||[]).length)})};return c}
 if(k==='read'){const[q,a]=it;let n=0,r=u.read.find(x=>{if(i<n+x.q.length)return true;n+=x.q.length});
  const c=mk(`${showUnit?`<details><summary>${r.t}</summary><p>${r.x}</p></details>`:''}<p>${q}</p><button data-v="1">Richtig</button><button data-v="">Falsch</button>`);
  c.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const ok=!!b.dataset.v===a;mark(id,ok,{q:`${r.t}: ${q}`,a:a?'Richtig':'Falsch',why:L('Comprensión lectora','Leseverstehen')});fb(c,ok,ok?'':a?'Das ist richtig.':'Das ist falsch.')});return c}}
function flash(cards,box){let n=0;const next=()=>{if(n>=cards.length){box.innerHTML=`<p class="ok">${L('Tarjetas terminadas.','Alle Karten geschafft.')}</p>`;return}
  const{u,v}=cards[n],s=S.srs[v[0]]||[0,0];box.innerHTML=`<div class="card flash"><p class="s">${n+1} / ${cards.length}</p><div class="big">${v[1]}</div><button class="pri sh">${L('Mostrar en alemán','Deutsch zeigen')}</button></div>`;
  box.querySelector('.sh').onclick=()=>{box.querySelector('.card').innerHTML=`<p class="s">${v[1]}</p><div class="big">${v[0]}</div><button class="sp">${I('volume-2')}</button><button class="n">${L('No la sabía','Nicht gewusst')}</button><button class="pri y">${L('La sabía','Gewusst')}</button>`;sayWord(v[0]);
   box.querySelector('.sp').onclick=()=>sayWord(v[0]);const set=b=>{S.srs[v[0]]=[b,Date.now()];mark(null,true);n++;next()};
   box.querySelector('.n').onclick=()=>set(0);box.querySelector('.y').onclick=()=>set(Math.min(STEP.length-1,s[0]+1))}};next()}

/* Bloque de práctica: muchos ejercicios en una pantalla, filtrables por tipo */
function practice(get,box,gen){let kind='',pend=true,shown=10,frozen;
 const draw=()=>{const all=get();if(!frozen)frozen=new Set(all.filter(r=>!isOk(r.id)).map(r=>r.id));const kinds=Object.keys(KINDS).filter(k=>all.some(r=>r.k===k)),f=all.filter(r=>(!kind||r.k===kind)&&(!pend||frozen.has(r.id)));
  box.innerHTML=`<div class="chips"><button data-k="">${L('Todos','Alle')}</button>${kinds.map(k=>`<button data-k="${k}">${T(KINDS[k])}</button>`).join('')}</div><label class="s"><input type="checkbox" id="pe" ${pend?'checked':''}> ${L('Solo pendientes','Nur offene')}</label><div id="ls"></div>`;
  box.querySelectorAll('[data-k]').forEach(b=>{b.classList.toggle('on',b.dataset.k===kind);b.onclick=()=>{kind=b.dataset.k;shown=10;frozen=null;draw()}});box.querySelector('#pe').onchange=e=>{pend=e.target.checked;frozen=null;draw()};
  const ls=box.querySelector('#ls');let prev='';const add=(a,b)=>f.slice(a,b).forEach(r=>{if(r.k==='read'){let n=0,t=r.u.read.find(x=>{if(r.i<n+x.q.length)return true;n+=x.q.length});if(prev!==r.u.id+t.t){prev=r.u.id+t.t;ls.append(el(`<div class="card full"><h2>${t.t}</h2><p>${t.x}</p></div>`))}}ls.append(card(r))});add(0,shown);
  if(!f.length)ls.innerHTML=`<p class="ok">${L('Nada pendiente aquí.','Hier ist alles erledigt.')}</p>`;
  const more=el(`<button class="pri">${L('Mostrar 10 más','10 weitere zeigen')}</button>`);const upd=()=>more.hidden=shown>=f.length;more.onclick=()=>{add(shown,shown+10);shown+=10;upd()};box.append(more);upd();
  if(gen){const g=el(`<div><button>${I('plus')} ${L('5 ejercicios nuevos con Gemini','5 neue Übungen mit Gemini')}</button><div></div></div>`);box.append(g);g.firstChild.onclick=()=>run(g.firstChild,g.lastChild,async()=>{const[u,tag,topic]=gen(),r=await ask(u,`Crea 5 ejercicios NUEVOS de completar sobre: ${topic}. Cada uno con un solo hueco ___ y solución inequívoca (palabra base entre paréntesis). No repitas: ${gaps(u).slice(-12).map(g=>g[0]).join(' | ')}. JSON: {"items":[{"frase","respuestas":[],"pista"}]}`);
   const n=(r.items||[]).filter(i=>i.frase?.split('___').length===2&&Array.isArray(i.respuestas)&&i.respuestas.length);if(!n.length)throw new Error(L('No llegaron ejercicios válidos. Prueba otra vez.','Keine gültigen Übungen erhalten. Versuch es noch einmal.'));S.extra.push(...n.map(i=>['ia',i.frase,i.respuestas.map(String),i.pista||'',u.id,tag]));save();
   g.lastChild.innerHTML='';const ids=new Set(n.map(i=>'ia:'+i.frase));refs(u).filter(x=>ids.has(x.id)).forEach(x=>g.lastChild.append(card(x)))})}};draw()}

/* Gramática */
function row([k,a,b,c,d]){const s=(x,z)=>`<span class="${x?z:'em'}">${x}</span>`;return k==='e'?`<div class="g4">${s(a,'')}${s(b,'vb')}${s(c,'')}${s(d,'vb')}</div>`:`<div class="g4">${s(a,'')}${s(b,'cn')}${s(c,'')}${s(d,'vb')}</div>`}
const HD=k=>`<div class="g4 hd">${(k==='e'?[L('Posición 1','Position 1'),L('Verbo','Verb'),L('Centro','Mitte'),L('Final','Ende')]:[L('Principal','Hauptsatz'),L('Conector','Konnektor'),L('Centro','Mitte'),L('Verbo al final','Verb am Ende')]).map(x=>`<span>${x}</span>`).join('')}</div>`;
const gcard=(x,open)=>{let last='';const c=GL[x.lv][0];return`<details class="card ${c}" ${open||innerWidth>=760?'open':''}><summary><span class="tag ${c}">${x.lv}</span>${T(x.t)}</summary><div class="scroll"><div>${T(x.h)}</div></div>${x.ex.map(r=>{const h=r[0]!==last?HD(r[0]):'';last=r[0];return h+row(r)}).join('')}</details>`};
const legend=()=>`<p class="s"><span class="v">${L('Dorado','Gold')}</span>: ${L('verbo','Verb')} · <span style="color:var(--plus)">${L('lila','Lila')}</span>: ${L('conector','Konnektor')}</p>`;
function doubt(box,u){const w=el(`<div class="card"><p>${L('¿Tienes una duda?','Hast du eine Frage?')}</p><textarea rows="2"></textarea><button class="pri">${L('Preguntar a Gemini','Gemini fragen')}</button><div></div></div>`),a=w.querySelector('textarea'),b=w.querySelector('button'),o=w.lastElementChild;box.append(w);
 b.onclick=()=>a.value.trim()&&run(b,o,async()=>{const j=await ask(u,`Responde mi duda con claridad, mostrando la posición del verbo si es relevante: ${a.value}\nJSON: {"explicacion", "ejemplos":[{"de","es"}]}`);o.innerHTML=`<p>${esc(j.explicacion)}</p>${(j.ejemplos||[]).map(e=>`<p><b>${esc(e.de)}</b><br><span class="s">${esc(e.es)}</span></p>`).join('')}`})}
const RT={'Conectores y posición del verbo':'Konnektoren und Verbposition','Tipo':'Typ','Conectores':'Konnektoren','Verbo':'Verb','Posición 0':'Position 0','2.º, orden normal':'Position 2, normale Folge','Adverbio (inversión)':'Adverb (Inversion)','justo después':'direkt danach','Subordinante':'Nebensatz','al final':'am Ende','Con zu':'Mit zu','zu + infinitivo al final':'zu + Infinitiv am Ende','Doble':'Zweiteilig','según la parte':'je nach Satzteil','Pronombres personales':'Personalpronomen','Reflexivo Akk / Dat':'Reflexiv Akk / Dat','Artículos en los cuatro casos':'Artikel in den vier Fällen','Caso':'Fall','Terminaciones del adjetivo':'Adjektivendungen','Tras…':'Nach …','sin artículo':'ohne Artikel','Pronombres relativos':'Relativpronomen','Preposiciones y casos':'Präpositionen und Fälle','Preposiciones':'Präpositionen','Verbos irregulares':'Unregelmäßige Verben','3.ª pers.':'3. Pers.','Español':'Spanisch','Verbos con preposición':'Verben mit Präposition'};
const rt=x=>lang==='de'&&RT[x]||x;

/* Pantallas y rutas (#/…): el botón Atrás del teléfono funciona */
const bar=(l,[a,b])=>`<div class="bar ${l}"><i style="width:${b?100*a/b:0}%"></i></div>`;
const syncText=()=>({off:L('Solo en este dispositivo','Nur auf diesem Gerät'),pending:L('Guardando…','Wird gespeichert …'),busy:L('Guardando…','Wird gespeichert …'),ok:L('Guardado en línea','Online gespeichert'),error:esc(sync.msg)})[sync.state];
const syncIcon=()=>I({off:'cloud-off',error:'cloud-off',ok:'cloud'}[sync.state]||'cloud-upload');
let path='',seen='';onSync=()=>{document.querySelectorAll('.sy').forEach(e=>e.innerHTML=syncIcon()+` <span class="t">${syncText()}</span>`);if(sync.state==='ok'){const k=Object.keys(S.done).length+'/'+S.days.length+'/'+S.errors.length;if(path===''&&k!==seen)R['']();seen=k}};
const go=p=>{if(location.hash==='#/'+p)render();else location.hash='#/'+p};
const lvls=t=>[...new Set(t.units.map(u=>u.lvl))].map(l=>`<span class="dot ${cls(l)}" title="${T(LV[l][0])}"></span>`).join('');
const tile=(href,ic,t,sub,sc)=>`<a class="tile" href="#/${href}">${I(ic)}<b>${t}</b>${sub?`<span class="lvs">${sub}</span>`:''}${sc?bar('b',sc):''}</a>`;
const legendLv=()=>`<p class="s">${Object.values(LV).map(([n,k])=>`<span class="nb"><span class="dot ${k}"></span>${T(n)}</span>`).join(' ')}</p>`;
const lastTheme=()=>{const u=byId[S.cur&&S.cur[0]];return u?themeOf(u):THEMES[0]};
const R={};let sub='';
const DEMO=[{m:['ich','gestern','im Café','Deutsch'],v:'habe',e:'gelernt'},{m:['wir','heute','im Labor','die Spannung'],v:'müssen',e:'messen'},{m:['sie','im Sommer','in Peru','ihre Familie'],v:'möchte',e:'besuchen'}];
function demo(box){const d=DEMO[new Date().getDate()%3];let f=0;const cap=x=>x[0].toUpperCase()+x.slice(1);
 const draw=()=>{const old={};box.querySelectorAll('[data-i]').forEach(b=>old[b.dataset.i]=b.getBoundingClientRect());const rest=d.m.map((_,i)=>i).filter(i=>i!==f),b=i=>`<button data-i="${i}">${i===f?cap(d.m[i]):d.m[i]}</button>`;
  box.innerHTML=`${b(f)}<b>${d.v}</b>${rest.map(b).join('')}<b>${d.e}</b>`;box.querySelectorAll('[data-i]').forEach(x=>{x.onclick=()=>{f=+x.dataset.i;draw();say([...box.children].map(c=>c.textContent).join(' ')+'.')};
   const o=old[x.dataset.i],n=x.getBoundingClientRect();if(o&&!matchMedia('(prefers-reduced-motion:reduce)').matches)x.animate([{transform:`translate(${o.left-n.left}px,${o.top-n.top}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})})};draw()}
R['']=()=>{const all=score(allRefs()),d=dueCards().length,t=lastTheme(),wk=[...Array(7)].map((_,i)=>{const x=new Date();x.setDate(x.getDate()-6+i);return x}),nm=n=>`<span class="mut" style="margin-left:auto">${n}</span>`;
 main.innerHTML=`<div class="home"><section class="demo w8"><div class="st"></div><p>${L('Toca un bloque y pasa al principio. El verbo no se mueve.','Tippe auf einen Block: Er rückt nach vorn. Das Verb bleibt stehen.')}</p><a class="btn" href="#/gram/satz1">${L('Ver el orden de la frase','Satzbau ansehen')}</a></section>
 <section class="card w4"><h2>${L('Hoy','Heute')}</h2><p class="s">${L('Tus fallos, material nuevo y repaso.','Deine Fehler, Neues und Wiederholung.')}</p><a class="btn pri wide" href="#/sesion">${I('play')} ${L('Empezar la sesión','Übung starten')}</a><a class="btn wide" href="#/tema/${t.id}">${I(t.ic)} ${T(t.t)}</a>
 <div class="days">${wk.map(x=>`<span><i class="${S.days.includes(day(x))?'y':''}">${S.days.includes(day(x))?I('check'):''}</i>${x.toLocaleDateString(lang,{weekday:'narrow'})}</span>`).join('')}</div><p class="s">${L('Días seguidos','Tage in Folge')}: ${streak()}</p></section>
 <section class="card w4"><h2>${L('Gramática por nivel','Grammatik nach Niveau')}</h2>${Object.keys(GL).map(l=>{const c=score(lvRefs(l));return`<a class="lvrow ${GL[l][0]}" href="#/gram/${l}"><b>${l}</b>${bar('',c)}<span class="s">${Math.round(100*c[0]/c[1])} %</span></a>`}).join('')}<p class="s">${all[0]} ${L('de','von')} ${all[1]} ${L('ejercicios resueltos en todo el curso','Übungen im ganzen Kurs gelöst')}</p></section>
 <section class="card w4"><h2>${L('Repasar','Wiederholen')}</h2><a class="btn wide" href="#/tarjetas">${I('layers')} ${L('Tarjetas','Karteikarten')}${nm(d)}</a><a class="btn wide" href="#/errores">${I('rotate-ccw')} ${L('Mis errores','Meine Fehler')}${nm(S.errors.length)}</a><a class="btn wide" href="#/tablas">${I('table-2')} ${L('Tablas de consulta','Nachschlagetabellen')}</a></section>
 <section class="card w4"><h2>${L('Hablar y escribir','Sprechen und Schreiben')}</h2><a class="btn wide" href="#/hablar/libre">${I('message-circle')} ${L('Conversación libre','Freies Gespräch')}</a><a class="btn wide" href="#/tema/${t.id}/hablar">${I('mic')} ${L('Situación de tu tema','Situation zu deinem Thema')}</a><a class="btn wide" href="#/escribir">${I('pen-line')} ${L('Escribir un texto','Einen Text schreiben')}</a></section></div>
 <h2>${L('Más práctica fuera','Mehr Übungen im Netz')}</h2>${[['https://learngerman.dw.com/de/nicos-weg/c-36519687','DW Nicos Weg'],['https://deutsch-lernen.zum.de/wiki/Interaktive_%C3%9Cbungen','ZUM Deutsch Lernen'],['https://www.goethe.de/ins/ar/de/spr/ueb/sst.html','Goethe-Institut'],['https://soundcloud.com/dw-learngerman','DW Audios']].map(([h,n])=>`<a class="btn" href="${h}" target="_blank" rel="noopener">${n} ${I('external-link')}</a>`).join('')}`;demo($('.st'))};
R.temas=()=>{main.innerHTML=`<h1>${L('Temas','Themen')}</h1>${legendLv()}${AREAS.map(([n,ts])=>`<h2>${T(n)}</h2><div class="grid">${ts.map(([id])=>{const t=themeById[id];return tile('tema/'+id,t.ic,T(t.t),lvls(t),score(themeRefs(t)))}).join('')}</div>`).join('')}`};
const SEC=()=>[['vocab','layers',L('Palabras','Wörter')],['gram','book-open',L('Gramática','Grammatik')],['uben','list-checks',L('Ejercicios','Übungen')],['oir','headphones',L('Escuchar','Hören')],['leer','book-text',L('Leer','Lesen')],['hablar','message-circle',L('Hablar','Sprechen')],['escribir','pen-line',L('Escribir','Schreiben')]];
R.tema=(id,sec='vocab')=>{const t=themeById[id];if(!t)return go('temas');const i=THEMES.indexOf(t),pv=THEMES[i-1],nx=THEMES[i+1];
 if(!t.units.some(u=>u.id===(S.cur||[])[0])){S.cur=[t.units[0].id,Date.now()];save()}
 main.innerHTML=`<h1>${T(t.t)}</h1><div class="chips stick">${SEC().map(([k,ic,n])=>`<a class="${k===sec?'on':''}" href="#/tema/${id}/${k}">${I(ic)} ${n}</a>`).join('')}</div><div id="x"></div><div class="pn">${pv?`<a class="btn" href="#/tema/${pv.id}/${sec}">${I('chevron-left')} ${T(pv.t)}</a>`:'<span></span>'}${nx?`<a class="btn" href="#/tema/${nx.id}/${sec}">${T(nx.t)} ${I('chevron-right')}</a>`:''}</div>`;
 const on=main.querySelector('.chips .on');if(on)on.parentElement.scrollLeft=on.offsetLeft-60;const x=$('#x'),us=t.units,h=u=>us.length>1?`<h2><span class="dot ${cls(u.lvl)}"></span> ${T(u.t)}</h2>`:'';
 if(sec==='vocab'){x.innerHTML=`<button class="pri" id="fc">${I('layers')} ${L('Practicar con tarjetas','Mit Karten üben')}</button><p class="s">${L('Toca para escuchar.','Tippe zum Anhören.')}</p>`+us.map(u=>h(u)+`<div class="words">${u.vocab.map(word).join('')}</div>`).join('');bindWords(x);
  $('#fc').onclick=()=>{const v=us.flatMap(u=>u.vocab.map(v=>({u,v}))),d=v.filter(({v})=>!S.srs[v[0]]||due(v[0]));flash(shuffle(d.length?d:v).slice(0,20),x)}}
 if(sec==='gram'){x.innerHTML=legend()+us.map(u=>h(u)+`<p class="s">${T(u.s)}</p>`+`<div class="cols">${u.grammar.map((g,i)=>gcard(g,u===us[0]&&!i)).join('')}</div>`).join('');doubt(x,us.at(-1))}
 if(sec==='uben')practice(()=>themeRefs(t),x,()=>{const u=us[Math.random()*us.length|0];return[u,'',u.t[1]+': '+u.s[1]]});
 if(sec==='oir'){us.forEach(u=>{if(h(u))x.append(el(h(u)));const g=el('<div class="cardgrid"></div>');x.append(g);listenCards(u,g)})}
 if(sec==='leer'){const g=el('<div class="cardgrid"></div>');x.append(g);us.forEach(u=>{let n=0;u.read.forEach(r=>{const c=el(`<div class="card full"><h2>${r.t}</h2><p>${r.x}</p><button>${I('volume-2')} ${L('Escuchar','Anhören')}</button><button>${I('turtle')} ${L('Lento','Langsam')}</button></div>`),[a,b]=c.querySelectorAll('button');a.onclick=()=>say(r.x);b.onclick=()=>say(r.x,.7);g.append(c);r.q.forEach(()=>{g.append(card({u,k:'read',i:n,id:idOf(u,'read',n)}));n++})})});newRead(us.at(-1),x)}
 if(sec==='hablar')x.innerHTML=talkList(us);
 if(sec==='escribir')x.innerHTML=writeList(us)};
function listenCards(u,x){const box=h=>{const c=el(`<div class="card ${cls(u.lvl)}">${h}<div class="fb"></div></div>`);x.append(c);return c};
 u.listen.forEach((t,i)=>{const c=box(`<p>${L('Dictado','Diktat')} ${i+1}</p><button>${I('volume-2')} Normal</button><button>${I('turtle')} ${L('Lento','Langsam')}</button><textarea rows="2" placeholder="${L('Escribe lo que oyes','Schreib, was du hörst')}"></textarea><button class="pri">${L('Comprobar','Prüfen')}</button><button>${I('mic')} ${L('Repetir','Nachsprechen')}</button>`),[a,s,o,m]=c.querySelectorAll('button'),fb=c.querySelector('.fb');a.onclick=()=>say(t);s.onclick=()=>say(t,.65);
  o.onclick=()=>{const v=c.querySelector('textarea').value;if(!v.trim())return;const ok=same(v,t);mark(null,ok,{q:L('Dictado: ','Diktat: ')+t.split(' ').slice(0,2).join(' ')+'…',a:t,why:L('Comprensión auditiva','Hörverstehen')});fb.innerHTML=(ok?`<p class="ok">${L('Correcto.','Richtig.')}</p>`:`<p class="s">${L('Compara:','Vergleiche:')}</p>`)+`<p>${diff(t,v)}</p>`};m.onclick=()=>rep(m,t,fb)});
 u.sounds.forEach(([s,w])=>{const c=box(`<p class="s">${L('Pronunciación','Aussprache')}: ${s}</p><p>${w}</p><button>${I('volume-2')} ${L('Escuchar','Anhören')}</button><button class="pri">${I('mic')} ${L('Repetir','Nachsprechen')}</button>`),[a,m]=c.querySelectorAll('button');a.onclick=()=>say(w,.8);m.onclick=()=>rep(m,w,c.querySelector('.fb'))})}
const rep=(m,w,fb)=>listenMic(m,t=>{mark(null,true);fb.innerHTML=`<p>${diff(w,t)}</p><p class="s">${L('El teléfono entendió','Das Handy hat verstanden')}: ${esc(t)}</p>`});
function newRead(u,x){const g=el(`<div><button class="pri">${I('plus')} ${L('Lectura nueva con Gemini','Neuer Text mit Gemini')}</button><div></div></div>`),b=g.firstChild,o=g.lastChild;x.append(g);b.onclick=()=>run(b,o,async()=>{const r=await ask(u,'Escribe un texto original en alemán (100-130 palabras) del nivel y tema, con 4 afirmaciones en alemán para richtig/falsch. JSON: {"titulo","texto","preguntas":[{"frase","correcta": true/false}]}');o.innerHTML='';const c=el(`<div class="card ${cls(u.lvl)}"><h2>${esc(r.titulo)}</h2><p>${esc(r.texto)}</p><button>${I('volume-2')} ${L('Escuchar','Anhören')}</button></div>`);c.querySelector('button').onclick=()=>say(r.texto);o.append(c);
 (r.preguntas||[]).forEach(q=>{const d=el(`<div class="card"><p>${esc(q.frase)}</p><button data-v="1">Richtig</button><button data-v="">Falsch</button><p class="fb"></p></div>`);d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const ok=!!b.dataset.v===!!q.correcta;mark(null,true);d.querySelector('.fb').innerHTML=ok?`<span class="ok">${L('Correcto.','Richtig.')}</span>`:`<span class="no">${L('Vuelve a leer.','Lies noch einmal.')}</span>`});o.append(d)})})}

R.gram=(g,mode)=>{const LVS=Object.keys(GL);if(!GL[g]&&!TOP[g]){g=GL[cfg('glv')]?cfg('glv'):'A1'}
 if(GL[g]){setCfg('glv',g);const[k,n,d]=GL[g],ts=TOPICS.filter(t=>t.lvl===g),nx=LVS[LVS.indexOf(g)+1],pc=l=>{const[a,b]=score(lvRefs(l));return Math.round(100*a/b)+' %'};
  main.innerHTML=`<h1>${L('Gramática','Grammatik')}</h1><div class="lv4">${LVS.map(l=>`<a class="${GL[l][0]} ${l===g?'on':''}" href="#/gram/${l}"><b>${l}</b><span class="s">${pc(l)}</span>${bar('',score(lvRefs(l)))}</a>`).join('')}</div><h2>${T(n)}</h2><p class="s">${T(d)}</p><div id="x"></div>`;const x=$('#x');
  if(mode)return practice(()=>lvRefs(g),x);
  x.innerHTML=`<div class="grid">${ts.map(t=>{const[a,b]=score(topRefs(t));return`<a class="tile ${k} ${a===b?'done':''}" href="#/gram/${t.id}"><b>${a===b?'':''}${T(t.t)}</b><span class="s">${a} / ${b}</span>${bar('',[a,b])}</a>`}).join('')}</div><a class="btn wide pri" href="#/gram/${g}/uben">${I('list-checks')} ${L('Practicar todo el nivel','Das ganze Niveau üben')} ${g}</a><a class="btn wide" href="#/tablas">${I('table-2')} ${L('Tablas de consulta','Nachschlagetabellen')}</a>${nx?`<a class="btn wide" href="#/gram/${nx}">${L('Siguiente nivel','Nächstes Niveau')}: ${nx} ${I('chevron-right')}</a>`:''}`;return}
 const t=TOP[g],k=GL[t.lvl][0],same=TOPICS.filter(x=>x.lvl===t.lvl),i=same.indexOf(t),pv=same[i-1],nx=same[i+1],m=mode?'/uben':'';
 main.innerHTML=`<h1>${T(t.t)}</h1><p><span class="tag ${k}">${t.lvl}</span></p><div class="chips stick"><a class="${mode?'':'on'}" href="#/gram/${g}">${I('book-open')} ${L('Explicación','Erklärung')}</a><a class="${mode?'on':''}" href="#/gram/${g}/uben">${I('list-checks')} ${L('Ejercicios','Übungen')}</a></div><div id="x"></div><div class="pn">${pv?`<a class="btn" href="#/gram/${pv.id}${m}">${I('chevron-left')} ${T(pv.t)}</a>`:'<span></span>'}${nx?`<a class="btn" href="#/gram/${nx.id}${m}">${T(nx.t)} ${I('chevron-right')}</a>`:''}</div>`;const x=$('#x');
 if(mode)practice(()=>topRefs(t),x,()=>[byId[t.ex[0][0]],g,`${t.t[1]} (nivel ${t.lvl})`]);
 else{x.innerHTML=legend()+`<div class="cols">${t.cards.map(([u,i],n)=>gcard(byId[u].grammar[i],!n)).join('')}</div>`+`<a style="margin-top:16px" class="btn pri" href="#/gram/${g}/uben">${I('list-checks')} ${L('Practicar','Üben')}</a>`;doubt(x,{lvl:{A1:'a',A2:'a',B1:'b',B2:'p'}[t.lvl],t:t.t,s:['','']})}};
R.tablas=()=>{main.innerHTML=`<h1>${L('Tablas','Tabellen')}</h1><input id="q" placeholder="${L('Buscar','Suchen')}: helfen, warten, weil…"><div id="g" class="cols">${REF.map(t=>`<details class="card"><summary>${rt(t.t)}</summary><div class="scroll"><table>${t.r.map((r,i)=>`<tr>${r.map(c=>i?`<td>${rt(c)}</td>`:`<th>${rt(c)}</th>`).join('')}</tr>`).join('')}</table></div></details>`).join('')}</div>`;const g=$('#g');
 $('#q').oninput=e=>{const q=e.target.value.toLowerCase().trim();g.querySelectorAll('details').forEach(d=>{let hit=0;d.querySelectorAll('tr').forEach((r,i)=>{const ok=!q||!i||r.textContent.toLowerCase().includes(q);r.hidden=!ok;if(ok&&i)hit++});d.hidden=!hit;d.open=!!q&&!!hit})}};
function find(text,o){const s=fold(text);if(s.length<2)return o.innerHTML='';const has=(...x)=>x.some(y=>fold(String(y).replace(/<[^>]*>/g,' ')).includes(s)),out=[];
 THEMES.forEach(t=>{if(has(...t.t,...t.units.flatMap(u=>[...u.t,...u.s])))out.push(`<a class="btn wide" href="#/tema/${t.id}">${I(t.ic)} ${T(t.t)}</a>`)});
 TOPICS.forEach(t=>{if(has(...t.t))out.push(`<a class="btn wide ${GL[t.lvl][0]}" href="#/gram/${t.id}"><span class="tag">${t.lvl}</span> ${T(t.t)}</a>`)});
 const w=allVocab().filter(({v})=>has(...v)).slice(0,30);if(w.length)out.push(`<div class="words">${w.map(({v})=>word(v)).join('')}</div>`);
 REF.forEach(t=>{const r=t.r.filter((r,i)=>i&&r.some(c=>has(c)));if(r.length&&r.length<9)out.push(`<div class="card"><h3>${rt(t.t)}</h3><div class="scroll"><table>${[t.r[0],...r].map((r,i)=>`<tr>${r.map(c=>i?`<td>${rt(c)}</td>`:`<th>${rt(c)}</th>`).join('')}</tr>`).join('')}</table></div></div>`)});
 UNITS.forEach(u=>u.grammar.forEach(g=>{if(has(...g.t,...g.h))out.push(gcard(g))}));
 UNITS.forEach(u=>u.talk.forEach((t,i)=>{if(has(t[0]))out.push(`<a class="btn wide" href="#/hablar/${u.id}/${i}">${I('message-circle')} ${t[0]}</a>`)}));
 o.innerHTML=out.join('')||`<p class="mut">${L('Nada con ese texto. Prueba con otra palabra.','Nichts gefunden. Versuch ein anderes Wort.')}</p>`;bindWords(o)}
const word=([d,e])=>`<button data-w="${esc(d)}"><span>${d}</span><span class="mut">${e}</span></button>`;
const bindWords=o=>o.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>sayWord(b.dataset.w));
R.buscar=()=>{main.innerHTML=`<h1>${L('Buscar','Suchen')}</h1><input id="q" placeholder="${L('Palabra, gramática o situación','Wort, Grammatik oder Situation')}"><div id="o"></div>`;const q=$('#q');q.focus();q.oninput=()=>find(q.value,$('#o'))};

R.sesion=()=>{const all=allRefs(),t=lastTheme(),bad=shuffle(all.filter(r=>S.done[r.id]&&!isOk(r.id))).slice(0,5),mine=shuffle(themeRefs(t).filter(r=>!S.done[r.id])).slice(0,6),old=shuffle(all.filter(r=>isOk(r.id)&&Date.now()-S.done[r.id][1]>5*864e5)).slice(0,4);
 let pick=[...bad,...mine,...old];if(pick.length<8){const lv=t.units.map(u=>u.lvl);pick=[...pick,...shuffle(all.filter(r=>lv.includes(r.u.lvl)&&!S.done[r.id]&&!pick.some(p=>p.id===r.id))).slice(0,8-pick.length)]}
 main.innerHTML=`<h1>${L('Sesión de hoy','Heutige Übung')}</h1><p class="s">${L('Fallos anteriores, material nuevo de tu tema y repaso. Después, 5 minutos hablando.','Alte Fehler, Neues aus deinem Thema und Wiederholung. Danach 5 Minuten sprechen.')}</p><div id="x" class="cardgrid"></div><a class="btn pri" style="margin-top:20px" href="#/tema/${t.id}/hablar">${I('message-circle')} ${L('Ahora a hablar','Jetzt sprechen')}</a>`;
 pick.forEach(r=>$('#x').append(card(r,true)));if(!pick.length)$('#x').innerHTML=`<p class="ok">${L('Has completado todo.','Du hast alles geschafft.')}</p>`};
R.tarjetas=()=>{const t=lastTheme(),nw=t.units.flatMap(u=>u.vocab.filter(v=>!S.srs[v[0]]).map(v=>({u,v})));main.innerHTML=`<h1>${L('Tarjetas','Karteikarten')}</h1><p class="s">${L('Repasos pendientes y palabras nuevas de','Fällige Wörter und neue Wörter aus')}: ${T(t.t)}</p><div id="x"></div>`;flash([...shuffle(dueCards()).slice(0,20),...shuffle(nw).slice(0,10)],$('#x'))};
R.errores=()=>{main.innerHTML=`<h1>${L('Mis errores','Meine Fehler')}</h1><div id="x" class="cardgrid"></div>`;const x=$('#x');if(!S.errors.length)x.innerHTML=`<p class="mut">${L('No hay errores guardados.','Keine Fehler gespeichert.')}</p>`;[...S.errors].reverse().slice(0,40).forEach(e=>{const c=el(`<div class="card b"><p>${esc(e.q)}</p><p class="s">${L('Piensa o di la versión correcta.','Überlege oder sag die richtige Version.')}</p><button>${L('Ver solución','Lösung zeigen')}</button><div class="fb"></div></div>`),f=c.querySelector('.fb');x.append(c);c.querySelector('button').onclick=()=>{f.innerHTML=`<p class="ok">${esc(e.a)}</p><p class="s">${esc(e.why)}</p><button>${L('Ya lo domino','Das kann ich jetzt')}</button>`;f.querySelector('button').onclick=()=>{S.solved[ekey(e)]=Date.now();S.errors=S.errors.filter(z=>ekey(z)!==ekey(e));mark(null,true);c.remove()}}})};

const talkList=us=>us.flatMap(u=>u.talk.map((t,i)=>`<a class="btn wide ${cls(u.lvl)}" href="#/hablar/${u.id}/${i}">${I('message-circle')} ${t[0]}</a>`)).join('');
const writeList=us=>us.flatMap(u=>u.write.map((w,i)=>{const k=pre(u)+i,d=(S.drafts[k]||[''])[0];return`<a class="btn wide ${cls(u.lvl)}" href="#/escribir/${u.id}/${i}">${I('pen-line')} ${esc(T(w[1]))}${d?` <span class="mut">${L('borrador','Entwurf')}</span>`:''}</a>`})).join('');
const byTheme=f=>`<div class="cols">${THEMES.map(t=>`<details class="card"><summary>${I(t.ic)} ${T(t.t)}</summary>${f(t.units)}</details>`).join('')}</div>`;
let chat=[],scene='';
R.hablar=(uid,i)=>{const free=uid==='libre',u=free?{lvl:'b',t:['Tema libre','Freies Thema'],s:['','']}:byId[uid];
 if(!u){main.innerHTML=`<h1>${L('Hablar','Sprechen')}</h1><a class="btn pri" href="#/hablar/libre">${I('message-circle')} ${L('Conversación libre','Freies Gespräch')}</a><p class="s">${L('O elige una situación:','Oder wähle eine Situation:')}</p>${byTheme(talkList)}`;return}
 const t=free?['Freies Gespräch','Eres un amigo alemán. Conversamos de cualquier tema.','Hey! Schön, dich zu sehen. Worüber möchtest du heute sprechen?']:u.talk[i]||u.talk[0];if(scene!==uid+i){scene=uid+i;chat=[]}
 main.innerHTML=`<h1>${t[0]}</h1><p class="s">${L('Toca una burbuja para oírla.','Tippe auf eine Sprechblase zum Anhören.')}</p><div class="split"><div><div id="c" class="chat"></div><textarea rows="2" id="tx" placeholder="Antworte auf Deutsch…"></textarea><button id="m">${I('mic')} ${L('Hablar','Sprechen')}</button><button class="pri" id="go">${L('Enviar','Senden')}</button><button id="id">${L('Dame una idea','Gib mir eine Idee')}</button><button id="nw">${I('rotate-ccw')} ${L('Empezar de nuevo','Neu anfangen')}</button></div><div id="r"></div></div>`;
 const c=$('#c'),a=$('#tx'),bubble=(x,me)=>{const d=el(`<div class="msg ${me?'me':''}">${esc(x)}</div>`);if(!me)d.onclick=()=>say(x);c.append(d)},draw=()=>{c.innerHTML='';bubble(t[2]);chat.forEach(m=>bubble(m.t,m.me))};draw();
 $('#m').onclick=()=>mic(a,$('#m'));$('#nw').onclick=()=>{chat=[];$('#r').innerHTML='';draw()};
 $('#id').onclick=e=>run(e.target,$('#r'),async()=>{const r=await ask(u,`Situación: ${t[1]} Última frase: "${(chat.at(-1)||{t:t[2]}).t}". Dame 3 respuestas posibles cortas en alemán. JSON: {"ideas":[{"de","es"}]}`);$('#r').innerHTML=(r.ideas||[]).map(i=>`<div class="card"><b>${esc(i.de)}</b><p class="s">${esc(i.es)}</p></div>`).join('')});
 $('#go').onclick=()=>{const x=a.value.trim();if(!x)return;const b=$('#go'),mine=chat;run(b,$('#r'),async()=>{
  const hist=[{role:'user',parts:[{text:'(Empieza la conversación)'}]},{role:'model',parts:[{text:t[2]}]},...chat.slice(-16).map(m=>({role:m.me?'user':'model',parts:[{text:m.t}]})),{role:'user',parts:[{text:x}]}];
  const r=await gemini(`${tutor(u)}\nJuego de rol: ${t[1]} Responde en alemán de ese nivel con 1-3 frases y haz avanzar la conversación. Corrige solo mi último mensaje (puede venir de dictado: ignora puntuación y mayúsculas). JSON: {"respuesta": tu réplica en alemán, ${CORR}}`,hist);
  if(mine!==chat||c!==$('#c'))return;chat.push({t:x,me:true},{t:r.respuesta});a.value='';draw();showCorr($('#r'),r);say(r.respuesta)})}};
R.escribir=(uid,i)=>{const free=uid==='libre',u=free?{lvl:'b',t:['Tema libre','Freies Thema'],s:['','']}:byId[uid];
 if(!u){main.innerHTML=`<h1>${L('Escribir','Schreiben')}</h1><a class="btn pri" href="#/escribir/libre">${I('pen-line')} ${L('Tema libre','Freies Thema')}</a><p class="s">${L('O elige una tarea:','Oder wähle eine Aufgabe:')}</p>${byTheme(writeList)}<h2>${L('Mis textos','Meine Texte')} (${S.texts.length})</h2>${[...S.texts].reverse().slice(0,30).map(t=>`<details class="card"><summary class="s">${esc(t.d)} · ${esc(t.t.slice(0,40))}…</summary><p>${esc(t.t)}</p>${t.c?`<p class="ok">${esc(t.c)}</p>`:''}</details>`).join('')}`;return}
 const task=free?L('Escribe sobre lo que quieras.','Schreib, worüber du möchtest.'):T((u.write[i]||u.write[0])[1]),key=free?'libre':pre(u)+(u.write[i]?i:0);
 main.innerHTML=`<h1>${T(u.t)}</h1><div class="split"><div><div class="card" id="task">${esc(task)}</div><textarea rows="12" id="tx" placeholder="Schreib hier…"></textarea><p class="s" id="n"></p><button id="mc">${I('mic')} ${L('Dictar','Diktieren')}</button><button class="pri" id="go">${L('Corregir con Gemini','Mit Gemini korrigieren')}</button></div><div id="r"></div></div>`;
 const a=$('#tx'),b=$('#go'),count=()=>$('#n').textContent=(a.value.trim()?a.value.trim().split(/\s+/).length:0)+L(' palabras',' Wörter');a.value=(S.drafts[key]||[''])[0];count();
 a.oninput=()=>{S.drafts[key]=[a.value,Date.now()];save();count()};$('#mc').onclick=e=>mic(a,e.target);
 b.onclick=()=>{if(!a.value.trim())return;const o=$('#r');run(b,o,async()=>{const t=a.value,r=await ask(u,`Tarea: ${task}\nMi texto:\n${t}\nJSON: {${CORR}, "nota": valoración breve incluyendo si cumplo la tarea, "frases":[3 frases alemanas útiles para mejorarlo]}`);S.texts.push({id:Date.now()+'-'+Math.random().toString(36).slice(2,7),d:day(),t,c:r.corregido||''});showCorr(o,r)})}};

R.ajustes=()=>{const on=!!cfg('gh')&&sync.state!=='error';main.innerHTML=`<h1>${L('Ajustes','Einstellungen')}</h1><div class="cols">
 <section class="card"><h2>${L('Tu cuenta','Dein Konto')}</h2><p class="sy">${syncIcon()} ${syncText()}</p>${on?`<p class="s">${L('Tu progreso está en GitHub. Este navegador recuerda el acceso.','Dein Fortschritt liegt in GitHub. Dieser Browser merkt sich den Zugang.')}</p><button class="pri" id="ad">${I('smartphone')} ${L('Añadir otro dispositivo','Weiteres Gerät hinzufügen')}</button><button id="out">${I('log-out')} ${L('Cerrar sesión aquí','Hier abmelden')}</button><div id="lk"></div>`:`<p class="s">${L('Si ya tienes otro dispositivo conectado, abre allí Ajustes, toca Añadir otro dispositivo y escanea el código QR con este. Si es el primero, usa el token.','Hast du schon ein verbundenes Gerät? Öffne dort die Einstellungen, tippe auf Weiteres Gerät hinzufügen und scanne den QR-Code. Beim ersten Gerät brauchst du den Token.')}</p>`}
 <details ${on?'':'open'} style="margin-top:14px"><summary class="s">${L('Acceso con token','Zugang mit Token')}</summary><form id="gf"><input name="username" autocomplete="username" id="rp" aria-label="Repository" value="${esc(repo())}"><input type="password" name="password" autocomplete="current-password" id="gt" placeholder="${L('Token de GitHub','GitHub-Token')}" value="${esc(cfg('gh'))}"><button class="pri" id="gs">${L('Conectar','Verbinden')}</button><a class="btn" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">${L('Crear token','Token erstellen')}</a></form></details></section>
 <section class="card"><h2>${L('Correcciones con Gemini','Korrekturen mit Gemini')}</h2><p class="s">${L('Tu clave se queda en este dispositivo.','Dein Schlüssel bleibt auf diesem Gerät.')}</p><input type="password" id="k" autocomplete="off" aria-label="Gemini" placeholder="${L('Clave de Gemini','Gemini-Schlüssel')}" value="${esc(cfg('key'))}"><input id="mo" aria-label="${L('Modelo','Modell')}" placeholder="${L('Modelo','Modell')}: gemini-3.8-flash" value="${esc(cfg('model'))}"><button class="pri" id="sv">${L('Guardar y probar','Speichern und testen')}</button><a class="btn" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">${L('Crear clave','Schlüssel erstellen')}</a><div id="r"></div></section>
 <section class="card"><h2>${L('Copia de tu progreso','Sicherungskopie')}</h2><button id="ex">${L('Exportar','Exportieren')}</button><button id="im">${L('Importar','Importieren')}</button><input type="file" id="f" accept=".json" hidden></section></div>`;
 $('#sv').onclick=()=>{setCfg('key',$('#k').value.trim());setCfg('model',$('#mo').value.trim());const o=$('#r');run($('#sv'),o,async()=>{await gemini('Responde JSON.',[{role:'user',parts:[{text:'{"ok":true}'}]}]);o.innerHTML=`<p class="ok">${L('Conexión correcta.','Verbindung in Ordnung.')}</p>`})};
 $('#gf').onsubmit=async e=>{e.preventDefault();setCfg('repo',$('#rp').value.trim());setCfg('gh',$('#gt').value.trim());setCfg('repoOk','');if(busy)await busy;ver++;if(!cfg('gh')){hold();return setSync('off')}navigator.storage?.persist?.();await syncNow();if(sync.state==='ok'&&path==='ajustes')R.ajustes()};
 if(on){$('#ad').onclick=async()=>{const o=$('#lk');o.innerHTML=`<p class="mut">${L('Creando el enlace…','Link wird erstellt …')}</p>`;const{code,url}=await makeLink();if(!window.qrcode)await new Promise((ok,no)=>{const j=document.createElement('script');j.src='qrcode.js';j.onload=ok;j.onerror=no;document.head.append(j)});const q=qrcode(0,'L');q.addData(url);q.make();
   o.innerHTML=`<div class="card"><p>${L('1. Escanea esto con la cámara del otro dispositivo.','1. Scanne das mit der Kamera des anderen Geräts.')}</p><div class="qr">${q.createSvgTag({cellSize:3,margin:0,scalable:true}).replace(/fill="white"/g,'fill="#d9d6cd"')}</div><p>${L('2. Escribe allí este código:','2. Gib dort diesen Code ein:')}</p><p class="code">${code}</p><button id="cp">${I('copy')} ${L('Copiar el enlace','Link kopieren')}</button><p class="s">${L('Caduca en 15 minutos. Incluye tu clave de Gemini. No envíes el enlace junto con el código.','Gilt 15 Minuten und enthält auch deinen Gemini-Schlüssel. Schick Link und Code nicht zusammen.')}</p></div>`;$('#cp').onclick=async e=>{const b=e.currentTarget;await navigator.clipboard.writeText(url);b.textContent=L('Enlace copiado','Link kopiert')}};
  $('#out').onclick=async()=>{await syncNow();if(ver!==saved)return alert(L('Hay cambios sin subir. Conéctate a internet y prueba otra vez.','Es gibt nicht gespeicherte Änderungen. Geh online und versuch es noch einmal.'));['gh','key','repoOk','cache'].forEach(k=>localStorage.removeItem('deutsch.'+k));S=empty();setSync('off');go('')}}
 $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='deutsch-progreso.json';a.click()};
 $('#im').onclick=()=>$('#f').click();$('#f').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.errors)||!Array.isArray(j.days))throw 0;S=merge(S,migrate(j));save();alert(L('Progreso importado.','Fortschritt importiert.'))}catch(_){alert(L('Ese archivo no es una copia de tu progreso.','Diese Datei ist keine Sicherungskopie.'))}}};
let blob='';R.vincular=b=>{if(b){blob=b;location.replace('#/vincular');return}if(!blob)return go('ajustes');
 main.innerHTML=`<div class="card flash"><h1>${L('Conectar este dispositivo','Dieses Gerät verbinden')}</h1><p>${L('Escribe el código que ves en tu otro dispositivo.','Gib den Code von deinem anderen Gerät ein.')}</p><form id="vf"><input id="cd" class="code" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX"><button class="pri">${L('Conectar','Verbinden')}</button></form><div id="r"></div></div>`;$('#cd').focus();
 $('#vf').onsubmit=e=>{e.preventDefault();const o=$('#r');run($('#vf button'),o,async()=>{await openLink(blob,$('#cd').value);blob='';if(busy)await busy;await syncNow();if(sync.state==='error')throw new Error(sync.msg);go('')})}};

/* Marco: panel lateral, barra superior, consulta y rutas */
const openG={};
const ln=(href,ic,t,n,on)=>`<a class="ln ${on?'on':''}" href="#/${href}" title="${t}" ${on?'aria-current="page"':''}>${ic}<span class="t">${t}</span>${n!==undefined?`<span class="n">${n}</span>`:''}</a>`;
function side(){const p=path.split('/'),r=p[0],lv=TOP[p[1]]?TOP[p[1]].lvl:GL[p[1]]?p[1]:'';const grp=(k,on,head,body)=>`<details data-g="${k}" ${(k in openG?openG[k]:on)?'open':''}><summary class="ln ${on?'on':''}" title="${head[1]}">${head[0]}<span class="t">${head[1]}</span><svg class="i ch" aria-hidden="true"><use href="icons.svg#chevron-right"/></svg></summary><div class="sub">${body}</div></details>`;
 const sd=$('#side'),y=sd.scrollTop;sd.innerHTML=`<a class="brand" href="#/"><i>D</i><span class="t">Mein Deutsch</span></a>${ln('',I('house'),L('Inicio','Start'),undefined,path==='')}${ln('sesion',I('play'),L('Sesión de hoy','Heutige Übung'),undefined,r==='sesion')}
 ${grp('t',r==='tema'||r==='temas',[I('compass'),L('Temas','Themen')],ln('temas','',L('Ver todos','Alle ansehen'),undefined,r==='temas')+THEMES.map(t=>ln('tema/'+t.id,I(t.ic),T(t.t),undefined,p[1]===t.id&&r==='tema')).join(''))}
 ${grp('g',r==='gram',[I('book-open'),L('Gramática','Grammatik')],Object.keys(GL).map(l=>grp('g'+l,lv===l&&r==='gram',[`<span class="dot ${GL[l][0]}"></span>`,T(GL[l][1])],ln('gram/'+l,'',L('Ver el nivel','Niveau ansehen'),undefined,p[1]===l)+TOPICS.filter(t=>t.lvl===l).map(t=>ln('gram/'+t.id,'',T(t.t),undefined,p[1]===t.id)).join(''))).join(''))}
 ${ln('hablar',I('message-circle'),L('Hablar','Sprechen'),undefined,r==='hablar')}${ln('escribir',I('pen-line'),L('Escribir','Schreiben'),undefined,r==='escribir')}${ln('tarjetas',I('layers'),L('Tarjetas','Karteikarten'),dueCards().length||undefined,r==='tarjetas')}${ln('errores',I('rotate-ccw'),L('Mis errores','Meine Fehler'),S.errors.length||undefined,r==='errores')}${ln('tablas',I('table-2'),L('Tablas','Tabellen'),undefined,r==='tablas')}
 <div class="foot"><a class="ln sy" href="#/ajustes">${syncIcon()} <span class="t">${syncText()}</span></a>${ln('ajustes',I('settings'),L('Ajustes','Einstellungen'),undefined,r==='ajustes')}</div>`;sd.scrollTop=y;
 sd.querySelectorAll('details').forEach(d=>d.firstElementChild.addEventListener('click',e=>{if(B.contains('rail')&&innerWidth>1023){e.preventDefault();go(d.dataset.g==='t'?'temas':'gram')}else openG[d.dataset.g]=!d.open}))}
const NAV=[['','house',['Inicio','Start']],['temas','compass',['Temas','Themen']],['gram','book-open',['Gramática','Grammatik']],['hablar','message-circle',['Hablar','Sprechen']],['escribir','pen-line',['Escribir','Schreiben']]];
function crumb(){const p=path.split('/'),c=(h,t)=>`<a href="#/${h}">${t}</a>${I('chevron-right')}`,nm={temas:L('Temas','Themen'),gram:L('Gramática','Grammatik'),hablar:L('Hablar','Sprechen'),escribir:L('Escribir','Schreiben'),tablas:L('Tablas','Tabellen'),buscar:L('Buscar','Suchen'),sesion:L('Sesión de hoy','Heutige Übung'),tarjetas:L('Tarjetas','Karteikarten'),errores:L('Mis errores','Meine Fehler'),ajustes:L('Ajustes','Einstellungen')};
 if(p[0]==='tema'&&themeById[p[1]])return c('temas',nm.temas)+`<span>${T(themeById[p[1]].t)}</span>`;if(p[0]==='gram'&&TOP[p[1]])return c('gram',nm.gram)+c('gram/'+TOP[p[1]].lvl,TOP[p[1]].lvl)+`<span>${T(TOP[p[1]].t)}</span>`;if(p[1]&&(p[0]==='hablar'||p[0]==='escribir'))return c(p[0],nm[p[0]])+`<span>${byId[p[1]]?T(byId[p[1]].t):L('Tema libre','Freies Thema')}</span>`;return`<span>${nm[p[0]]||''}</span>`}
const B=document.body.classList;
function help(){const h=$('#help');h.innerHTML=`<div class="hh"><h2>${L('Consulta rápida','Schnell nachschlagen')}</h2><button class="ghost" id="hx" aria-label="${L('Cerrar','Schließen')}">${I('x')}</button></div><input id="hq" placeholder="${L('Palabra, verbo o tema','Wort, Verb oder Thema')}"><div id="ho"></div>`;const w=el('<div style="margin-top:16px"></div>');h.append(w);const p=path.split('/'),u=p[0]==='tema'&&themeById[p[1]]?themeById[p[1]].units.at(-1):byId[p[1]]||{lvl:'b',t:['Dudas de alemán','Fragen zu Deutsch'],s:['','']};doubt(w,u);
 $('#hx').onclick=()=>panel(false);$('#hq').oninput=e=>find(e.target.value,$('#ho'))}
function panel(o){B.toggle('help',o);setCfg('help',o&&innerWidth>1023?'1':'');if(o){B.remove('open');help();$('#hq').focus()}else $('#help').innerHTML=''}
function frame(){document.documentElement.lang=lang;B.remove('open');B.toggle('rail',cfg('rail')==='1');
 $('header').innerHTML=`<button id="mn" aria-label="${L('Mostrar u ocultar el menú','Menü ein- oder ausblenden')}">${I(innerWidth>1023?(cfg('rail')==='1'?'panel-left-open':'panel-left-close'):'menu')}</button><div class="crumb">${crumb()}</div><button id="hp" aria-label="${L('Consulta rápida','Schnell nachschlagen')}">${I('search')}</button><button id="lg" class="lang" aria-label="${L('Cambiar a alemán','Zu Spanisch wechseln')}"><b class="${lang==='de'?'on':''}">DE</b><b class="${lang==='es'?'on':''}">ES</b></button>`;
 $('#mn').onclick=()=>{if(innerWidth>1023){setCfg('rail',cfg('rail')==='1'?'':'1');frame()}else B.add('open')};$('#hp').onclick=()=>panel(!B.contains('help'));
 $('#lg').onclick=()=>{const tx=$('#tx')?.value;lang=lang==='de'?'es':'de';setCfg('lang',lang);const y=scrollY,h=B.contains('help');render();if(h&&B.contains('help'))help();if(tx&&$('#tx'))$('#tx').value=tx;scrollTo(0,y)};
 side();const r=path.split('/')[0],cur=r==='tema'?'temas':r==='tablas'?'gram':r;$('nav').innerHTML=NAV.map(([k,ic,n])=>`<a class="${k===cur?'on':''}" href="#/${k}">${I(ic)}${T(n)}</a>`).join('')}
$('#scrim').onclick=()=>{B.remove('open');if(B.contains('help'))panel(false)};addEventListener('keydown',e=>{if(e.key==='Escape'){B.remove('open');if(B.contains('help'))panel(false)}});
function render(){path=location.hash.replace(/^#\/?/,'');const[r,...a]=path.split('/');if(!Object.hasOwn(R,r)){location.replace('#/');return}window.speechSynthesis?.cancel();if(innerWidth<=1023&&B.contains('help'))panel(false);frame();R[r](...a);const p=path.split('/');if(!(p[0]==='tema'&&render.last===p[1]))scrollTo(0,0);render.last=p[0]==='tema'?p[1]:''}
let ww=innerWidth>1023;addEventListener('resize',()=>{if(ww!==innerWidth>1023){ww=!ww;B.remove('help');$('#help').innerHTML='';frame()}});
addEventListener('hashchange',render);render();if(cfg('help')==='1'&&innerWidth>1023){B.add('help');help()}syncNow();if(cfg('gh'))navigator.storage?.persist?.();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
