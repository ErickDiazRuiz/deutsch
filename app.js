const $=s=>document.querySelector(s), main=$('#main');
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=(d=new Date())=>d.toLocaleDateString('sv');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* Idioma: L(es,de) para la interfaz, T([es,de]) para el contenido */
let lang=cfg('lang')||'es';
const L=(es,de)=>lang==='de'?de:es, T=x=>Array.isArray(x)?x[lang==='de'?1:0]:x;

/* Organización por temas y por gramática */
const LV={a:[['Base A1–A2','Basis A1–A2'],'a'],v:[['Vida diaria A2','Alltag A2'],'v0'],b:[['B1','B1'],'b'],p:[['B2','B2'],'p'],x:[['Examen','Prüfung'],'x']};
const cls=l=>LV[l][1], ORD='avbpx', byId=Object.fromEntries(UNITS.map(u=>[u.id,u]));
const AREAS=[
 [['Día a día','Alltag'],[['alltag','☀️',['Vida diaria y recuerdos','Alltag und Erinnerungen'],['a1','a3','a5']],['essen','🛒',['Comida, compras y ropa','Essen, Einkaufen, Kleidung'],['a6','v1']],['wohnen','🏠',['Vivienda, caminos y trámites','Wohnen, Wege, Behörden'],['a2','a4','v4']],['gesund','🩺',['Salud y bienestar','Gesundheit und Wohlbefinden'],['a7','v2','c8']],['reisen','🧳',['Viajes y tiempo libre','Reisen und Freizeit'],['v3','c1']]]],
 [['Trabajo y dinero','Arbeit und Geld'],[['arbeit','💼',['Trabajo y estudios','Arbeit und Studium'],['v5','c4','p4']],['technik','🔧',['Tecnología y consumo','Technik und Konsum'],['c2','p1']],['geld','💶',['Dinero y banco','Geld und Bank'],['c12']]]],
 [['Personas y planes','Menschen und Pläne'],[['freunde','🤝',['Amistad y relaciones','Freundschaft und Beziehungen'],['c7','p6']],['leben','🔀',['Cambios y decisiones','Veränderungen und Entscheidungen'],['c3','p2']],['zukunft','🔭',['Planes y futuro','Pläne und Zukunft'],['c6']]]],
 [['El mundo','Die Welt'],[['umwelt','🌱',['Medio ambiente y clima','Umwelt und Wetter'],['c5']],['stadt','🏙️',['Ciudad y campo','Stadt und Land'],['c11']],['kultur','🎭',['Cultura y noticias','Kultur und Nachrichten'],['c9','p3']],['gesellschaft','⚖️',['Sociedad y debate','Gesellschaft und Debatte'],['c10','p5']]]],
 [['Examen','Prüfung'],[['pruefung','🎓',['Goethe-Zertifikat B1','Goethe-Zertifikat B1'],['x1']]]]];
const THEMES=AREAS.flatMap(a=>a[1]).map(([id,ic,t,us])=>({id,ic,t,units:us.map(i=>byId[i])})), themeById=Object.fromEntries(THEMES.map(t=>[t.id,t])), themeOf=u=>THEMES.find(t=>t.units.includes(u));
const GL={A1:['a',['Nivel A1 · Lo básico','Niveau A1 · Grundlagen'],['Aprende todos estos temas primero, en el orden que quieras.','Lerne zuerst alle diese Themen, die Reihenfolge ist egal.']],A2:['v0',['Nivel A2 · Base ampliada','Niveau A2 · Aufbau'],['Cuando domines A1. El orden dentro del nivel es libre.','Wenn du A1 kannst. Die Reihenfolge ist egal.']],B1:['b',['Nivel B1 · Intermedio','Niveau B1 · Mittelstufe'],['Tu nivel de curso actual.','Dein aktuelles Kursniveau.']],B2:['p',['Nivel B2 · Avanzado','Niveau B2 · Fortgeschritten'],['Para después de B1.','Für die Zeit nach B1.']]};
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
 const r=new R(),old=btn.textContent;r.lang='de-DE';btn.textContent=L('● Escuchando…','● Ich höre zu …');btn.disabled=true;
 r.onresult=e=>cb(e.results[0][0].transcript);
 r.onerror=e=>alert(L('Micrófono: ','Mikrofon: ')+({'not-allowed':L('falta el permiso.','Die Erlaubnis fehlt.'),'no-speech':L('no he oído nada.','Ich habe nichts gehört.'),'network':L('sin conexión.','Keine Verbindung.')}[e.error]||e.error));
 r.onend=()=>{btn.textContent=old;btn.disabled=false};r.start()}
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
function showCorr(box,r){const e=r.errores||[];box.innerHTML=`<div class="card b">${r.nota?`<p><b>${esc(r.nota)}</b></p>`:''}<p>${esc(r.corregido)}</p><button data-say>🔊 ${L('Escuchar','Anhören')}</button>
 ${e.length?e.map(x=>`<div class="card"><p class="no">${esc(x.original)}</p><p class="ok">${esc(x.correccion)}</p><p class="s">${esc(x.tipo)}: ${esc(x.regla)}</p></div>`).join(''):`<p class="ok">${L('Sin errores.','Keine Fehler.')}</p>`}
 ${r.frases?.length?`<h2>${L('Frases útiles','Nützliche Sätze')}</h2>${r.frases.map(f=>`<p>• ${esc(f)}</p>`).join('')}`:''}</div>`;
 box.querySelector('[data-say]').onclick=()=>say(r.corregido);
 e.forEach(x=>mark(null,false,{q:x.original,a:x.correccion,why:x.regla}));mark(null,true)}
async function run(btn,box,fn){btn.disabled=true;box.innerHTML=`<p class="mut">${L('Un momento…','Einen Moment …')}</p>`;try{await fn()}catch(e){box.innerHTML=`<p class="no">${esc(e instanceof TypeError?L('Sin conexión con Gemini.','Keine Verbindung zu Gemini.'):e.message)}</p>`}btn.disabled=false}

/* Tarjeta de ejercicio */
function card({u,k,i,id},showUnit){const it=list(u,k)[i], de=lang==='de';
 const mk=h=>{const c=el(`<div class="card ${cls(u.lvl)}" data-id="${esc(id)}">${showUnit?`<p class="s">${T(u.t)}</p>`:''}${h}<div class="fb"></div></div>`);if(isOk(id))c.querySelector('.fb').innerHTML=`<p class="s">✔ ${L('Ya lo hiciste bien','Schon richtig gelöst')}</p>`;return c};
 const fb=(c,ok,txt)=>c.querySelector('.fb').innerHTML=`<p class="${ok?'ok':'no'}">${ok?'✔ '+L('Correcto.','Richtig.'):'✘'} ${txt}</p>`;
 const CHK=L('Comprobar','Prüfen'),SOL=L('Solución: ','Lösung: ');
 if(k==='choice'){const[q0,a,w,why,qd]=it,q=de?qd:q0,c=mk(`<p>${q}</p>${shuffle([a,...w]).map(v=>`<button class="opt">${v}</button>`).join('')}`);
  c.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=b.textContent===a;mark(id,ok,{q,a,why:T(why)});fb(c,ok,T(why))});return c}
 if(k==='gap'){const[q0,a,h0,qd]=it,q=de&&qd||q0,h=T(h0),c=mk(`<p>${esc(q)}</p><p class="s">${esc(h)}</p><input autocomplete="off" autocapitalize="off" spellcheck="false"><button class="chk">${CHK}</button>`),inp=c.querySelector('input');
  c.querySelector('.chk').onclick=()=>{const v=inp.value.trim();if(!v)return;const ok=a.some(z=>norm(z)===norm(v)),near=!ok&&a.some(z=>fold(z)===fold(v));mark(id,ok,{q,a:a.join(' / '),why:h});
   const caps=ok&&!a.includes(v)&&a.find(z=>norm(z)===norm(v));
   fb(c,ok,ok?(caps?L('Ojo con la mayúscula: ','Achte auf die Großschreibung: ')+esc(caps):''):(near?L('Casi, revisa ä/ö/ü/ß. ','Fast! Prüfe ä/ö/ü/ß. '):'')+SOL+esc(a.join(' / ')))};
  inp.onkeydown=e=>{if(e.key==='Enter')c.querySelector('.chk').click()};return c}
 if(k==='order'){const[es,sol]=it,words=shuffle(sol[0].split(' ')),c=mk(`<p class="s">${L('Ordena la traducción','Ordne die Übersetzung')}</p><p>${es}</p><div class="msg line">&nbsp;</div><div class="pool">${words.map(w=>`<button>${w}</button>`).join('')}</div><button class="pri chk">${CHK}</button><button class="clr">${L('Borrar','Löschen')}</button>`);
  let got=[];const line=c.querySelector('.line');c.querySelectorAll('.pool button').forEach(b=>b.onclick=()=>{got.push(b.textContent);b.disabled=true;line.textContent=got.join(' ')});
  c.querySelector('.clr').onclick=()=>{got=[];line.innerHTML='&nbsp;';c.querySelectorAll('.pool button').forEach(b=>b.disabled=false)};
  c.querySelector('.chk').onclick=()=>{if(got.length<words.length)return fb(c,false,L('Usa todas las palabras.','Benutze alle Wörter.'));const ok=sol.some(s=>norm(s)===norm(got.join(' ')));mark(id,ok,{q:es,a:sol[0],why:L('Orden de palabras','Wortstellung')});fb(c,ok,ok?'':SOL+sol.join(' / '))};return c}
 if(k==='trans'){const[es,m]=it,c=mk(`<p class="s">${L('Traduce al alemán','Übersetze ins Deutsche')}</p><p>${es}</p><textarea rows="2"></textarea><button class="mc">🎤 ${L('Hablar','Sprechen')}</button><button class="pri chk">${L('Corregir','Korrigieren')}</button>`),b=c.querySelector('.chk'),f=c.querySelector('.fb'),ta=c.querySelector('textarea');
  c.querySelector('.mc').onclick=e=>mic(ta,e.target);
  b.onclick=()=>{const v=ta.value.trim();if(!v)return;
   if(norm(v)===norm(m)){mark(id,true);return fb(c,true,v===m?'':L('Modelo: ','Muster: ')+esc(m))}
   if(!cfg('key')){f.innerHTML=`<p>${L('Modelo (puede haber otras correctas)','Muster (andere Lösungen sind möglich)')}: <b>${m}</b></p><button>${L('La mía está bien','Meine ist richtig')}</button><button>${L('Me equivoqué','Ich hatte einen Fehler')}</button>`;const[y,n]=f.querySelectorAll('button');y.onclick=()=>{mark(id,true);fb(c,true,'')};n.onclick=()=>{mark(id,false,{q:es,a:m,why:L('Traducción','Übersetzung')});fb(c,false,m)};return}
   run(b,f,async()=>{const r=await ask(u,`Traducir: "${es}". Modelo: "${m}". Mi respuesta: "${v}". Acepta variantes correctas. JSON: {${CORR}}`);showCorr(f,r);mark(id,!(r.errores||[]).length)})};return c}
 if(k==='read'){const[q,a]=it;let n=0,r=u.read.find(x=>{if(i<n+x.q.length)return true;n+=x.q.length});
  const c=mk(`${showUnit?`<details><summary>${r.t}</summary><p>${r.x}</p></details>`:''}<p>${q}</p><button data-v="1">Richtig</button><button data-v="">Falsch</button>`);
  c.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const ok=!!b.dataset.v===a;mark(id,ok,{q:`${r.t}: ${q}`,a:a?'Richtig':'Falsch',why:L('Comprensión lectora','Leseverstehen')});fb(c,ok,ok?'':a?'Das ist richtig.':'Das ist falsch.')});return c}}
function flash(cards,box){let n=0;const next=()=>{if(n>=cards.length){box.innerHTML=`<p class="ok">${L('Tarjetas terminadas.','Alle Karten geschafft.')}</p>`;return}
  const{u,v}=cards[n],s=S.srs[v[0]]||[0,0];box.innerHTML=`<div class="card ${cls(u.lvl)}"><p class="s">${n+1} / ${cards.length}</p><div class="big">${v[1]}</div><button class="pri sh">${L('Mostrar en alemán','Deutsch zeigen')}</button></div>`;
  box.querySelector('.sh').onclick=()=>{box.querySelector('.card').innerHTML=`<p class="s">${v[1]}</p><div class="big">${v[0]}</div><button class="sp">🔊</button><button class="n">${L('No la sabía','Nicht gewusst')}</button><button class="pri y">${L('La sabía','Gewusst')}</button>`;sayWord(v[0]);
   box.querySelector('.sp').onclick=()=>sayWord(v[0]);const set=b=>{S.srs[v[0]]=[b,Date.now()];mark(null,true);n++;next()};
   box.querySelector('.n').onclick=()=>set(0);box.querySelector('.y').onclick=()=>set(Math.min(STEP.length-1,s[0]+1))}};next()}

/* Bloque de práctica: muchos ejercicios en una pantalla, filtrables por tipo */
function practice(get,box,gen){let kind='',pend=true,shown=10,frozen;
 const draw=()=>{const all=get();if(!frozen)frozen=new Set(all.filter(r=>!isOk(r.id)).map(r=>r.id));const kinds=Object.keys(KINDS).filter(k=>all.some(r=>r.k===k)),f=all.filter(r=>(!kind||r.k===kind)&&(!pend||frozen.has(r.id)));
  box.innerHTML=`<div class="chips"><button data-k="">${L('Todos','Alle')}</button>${kinds.map(k=>`<button data-k="${k}">${T(KINDS[k])}</button>`).join('')}</div><label class="s"><input type="checkbox" id="pe" ${pend?'checked':''}> ${L('Solo pendientes','Nur offene')}</label><div id="ls"></div>`;
  box.querySelectorAll('[data-k]').forEach(b=>{b.classList.toggle('on',b.dataset.k===kind);b.onclick=()=>{kind=b.dataset.k;shown=10;frozen=null;draw()}});box.querySelector('#pe').onchange=e=>{pend=e.target.checked;frozen=null;draw()};
  const ls=box.querySelector('#ls');let prev='';const add=(a,b)=>f.slice(a,b).forEach(r=>{if(r.k==='read'){let n=0,t=r.u.read.find(x=>{if(r.i<n+x.q.length)return true;n+=x.q.length});if(prev!==r.u.id+t.t){prev=r.u.id+t.t;ls.append(el(`<div class="card ${cls(r.u.lvl)}"><h2>${t.t}</h2><p>${t.x}</p></div>`))}}ls.append(card(r))});add(0,shown);
  if(!f.length)ls.innerHTML=`<p class="ok">${L('Nada pendiente aquí.','Hier ist alles erledigt.')}</p>`;
  const more=el(`<button class="pri">${L('Mostrar 10 más','10 weitere zeigen')}</button>`);const upd=()=>more.hidden=shown>=f.length;more.onclick=()=>{add(shown,shown+10);shown+=10;upd()};box.append(more);upd();
  if(gen){const g=el(`<div><button>＋ ${L('5 ejercicios nuevos con Gemini','5 neue Übungen mit Gemini')}</button><div></div></div>`);box.append(g);g.firstChild.onclick=()=>run(g.firstChild,g.lastChild,async()=>{const[u,tag,topic]=gen(),r=await ask(u,`Crea 5 ejercicios NUEVOS de completar sobre: ${topic}. Cada uno con un solo hueco ___ y solución inequívoca (palabra base entre paréntesis). No repitas: ${gaps(u).slice(-12).map(g=>g[0]).join(' | ')}. JSON: {"items":[{"frase","respuestas":[],"pista"}]}`);
   const n=(r.items||[]).filter(i=>i.frase?.split('___').length===2&&Array.isArray(i.respuestas)&&i.respuestas.length);if(!n.length)throw new Error(L('No llegaron ejercicios válidos. Prueba otra vez.','Keine gültigen Übungen erhalten. Versuch es noch einmal.'));S.extra.push(...n.map(i=>['ia',i.frase,i.respuestas.map(String),i.pista||'',u.id,tag]));save();
   g.lastChild.innerHTML='';const ids=new Set(n.map(i=>'ia:'+i.frase));refs(u).filter(x=>ids.has(x.id)).forEach(x=>g.lastChild.append(card(x)))})}};draw()}

/* Gramática */
function row([k,a,b,c,d]){const s=(x,z)=>`<span class="${x?z:'em'}">${x}</span>`;return k==='e'?`<div class="g4">${s(a,'')}${s(b,'vb')}${s(c,'')}${s(d,'vb')}</div>`:`<div class="g4">${s(a,'')}${s(b,'cn')}${s(c,'')}${s(d,'vb')}</div>`}
const HD=k=>`<div class="g4 hd">${(k==='e'?[L('Posición 1','Position 1'),L('Verbo','Verb'),L('Centro','Mitte'),L('Final','Ende')]:[L('Principal','Hauptsatz'),L('Conector','Konnektor'),L('Centro','Mitte'),L('Verbo al final','Verb am Ende')]).map(x=>`<span>${x}</span>`).join('')}</div>`;
const gcard=(x,open)=>{let last='';const c=GL[x.lv][0];return`<details class="card ${c}" ${open?'open':''}><summary><span class="tag ${c}">${x.lv}</span>${T(x.t)}</summary><div class="scroll"><div>${T(x.h)}</div></div>${x.ex.map(r=>{const h=r[0]!==last?HD(r[0]):'';last=r[0];return h+row(r)}).join('')}</details>`};
const legend=()=>`<p class="s"><span class="v">${L('Dorado','Gold')}</span>: ${L('verbo','Verb')} · <span style="color:var(--plus)">${L('lila','Lila')}</span>: ${L('conector','Konnektor')}</p>`;
function doubt(box,u){const w=el(`<div class="card"><p>${L('¿Tienes una duda?','Hast du eine Frage?')}</p><textarea rows="2"></textarea><button class="pri">${L('Preguntar a Gemini','Gemini fragen')}</button><div></div></div>`),a=w.querySelector('textarea'),b=w.querySelector('button'),o=w.lastElementChild;box.append(w);
 b.onclick=()=>a.value.trim()&&run(b,o,async()=>{const j=await ask(u,`Responde mi duda con claridad, mostrando la posición del verbo si es relevante: ${a.value}\nJSON: {"explicacion", "ejemplos":[{"de","es"}]}`);o.innerHTML=`<p>${esc(j.explicacion)}</p>${(j.ejemplos||[]).map(e=>`<p><b>${esc(e.de)}</b><br><span class="s">${esc(e.es)}</span></p>`).join('')}`})}
const RT={'Conectores y posición del verbo':'Konnektoren und Verbposition','Tipo':'Typ','Conectores':'Konnektoren','Verbo':'Verb','Posición 0':'Position 0','2.º, orden normal':'Position 2, normale Folge','Adverbio (inversión)':'Adverb (Inversion)','justo después':'direkt danach','Subordinante':'Nebensatz','al final':'am Ende','Con zu':'Mit zu','zu + infinitivo al final':'zu + Infinitiv am Ende','Doble':'Zweiteilig','según la parte':'je nach Satzteil','Pronombres personales':'Personalpronomen','Reflexivo Akk / Dat':'Reflexiv Akk / Dat','Artículos en los cuatro casos':'Artikel in den vier Fällen','Caso':'Fall','Terminaciones del adjetivo':'Adjektivendungen','Tras…':'Nach …','sin artículo':'ohne Artikel','Pronombres relativos':'Relativpronomen','Preposiciones y casos':'Präpositionen und Fälle','Preposiciones':'Präpositionen','Verbos irregulares':'Unregelmäßige Verben','3.ª pers.':'3. Pers.','Español':'Spanisch','Verbos con preposición':'Verben mit Präposition'};
const rt=x=>lang==='de'&&RT[x]||x;

/* Pantallas y rutas (#/…): el botón Atrás del teléfono funciona */
const bar=(l,[a,b])=>`<div class="bar ${l}"><i style="width:${b?100*a/b:0}%"></i></div>`;
const syncText=()=>({off:L('○ Sin conectar a GitHub: el progreso está solo en este dispositivo.','○ Nicht mit GitHub verbunden: Der Fortschritt ist nur auf diesem Gerät.'),pending:L('◌ Cambios por subir…','◌ Änderungen warten …'),busy:L('◌ Sincronizando…','◌ Wird synchronisiert …'),ok:L('● Guardado en GitHub','● In GitHub gespeichert'),error:'▲ '+esc(sync.msg)})[sync.state];
let path='';onSync=()=>{if(path===''&&sync.state==='ok')R['']();else{const e=$('#sy');if(e)e.innerHTML=syncText()}};
const go=p=>{if(location.hash==='#/'+p)render();else location.hash='#/'+p};
const lvls=t=>[...new Set(t.units.map(u=>u.lvl))].map(l=>`<span class="dot ${cls(l)}" title="${T(LV[l][0])}"></span>`).join('');
const tile=(href,ic,t,sub,sc)=>`<a class="tile" href="#/${href}"><span class="ic">${ic}</span><b>${t}</b>${sub?`<span class="s">${sub}</span>`:''}${sc?bar('b',sc):''}</a>`;
const legendLv=()=>`<p class="s">${Object.values(LV).map(([n,k])=>`<span class="nb"><span class="dot ${k}"></span>${T(n)}</span>`).join(' ')}</p>`;
const lastTheme=()=>{const u=byId[S.cur&&S.cur[0]];return u?themeOf(u):THEMES[0]};
const R={};let sub='';
R['']=()=>{const all=score(allRefs()),d=dueCards().length,t=lastTheme();
 main.innerHTML=`<h1>${L('Hola, Erick','Hallo, Erick')}</h1><p class="s" id="sy">${syncText()}</p>
 <div class="card"><p>🔥 ${streak()} ${L('día(s) seguidos','Tag(e) in Folge')} · ✅ ${all[0]} / ${all[1]}</p>${bar('b',all)}</div>
 <a class="btn wide pri" href="#/sesion">▶ ${L('Sesión de hoy','Heutige Übung')}</a>
 <a class="btn wide" href="#/tema/${t.id}">${t.ic} ${L('Continuar','Weiter')}: ${T(t.t)}</a>
 <div class="grid">${tile('tarjetas','🗂',L('Tarjetas','Karteikarten'),`${d} ${L('pendientes','fällig')}`)}${tile('errores','📕',L('Mis errores','Meine Fehler'),`${S.errors.length} ${L('por repasar','offen')}`)}${tile('hablar','💬',L('Hablar','Sprechen'),L('Conversaciones','Gespräche'))}${tile('escribir','📝',L('Escribir','Schreiben'),`${S.texts.length} ${L('textos míos','eigene Texte')}`)}${tile('tablas','📋',L('Tablas','Tabellen'),L('Verbos, casos…','Verben, Fälle …'))}${tile('buscar','🔍',L('Buscar','Suchen'),L('Palabras y temas','Wörter und Themen'))}</div>
 <h2>${L('Para seguir fuera','Mehr im Netz')}</h2><div>${[['https://learngerman.dw.com/de/nicos-weg/c-36519687','DW Nicos Weg (A1–B1)'],['https://deutsch-lernen.zum.de/wiki/Interaktive_%C3%9Cbungen','ZUM (A1–C2)'],['https://www.goethe.de/ins/ar/de/spr/ueb/sst.html','Goethe-Institut'],['https://soundcloud.com/dw-learngerman','DW Audios']].map(([h,n])=>`<a class="btn" href="${h}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>`};
R.temas=()=>{main.innerHTML=`<h1>${L('Temas','Themen')}</h1>${legendLv()}${AREAS.map(([n,ts])=>`<h2>${T(n)}</h2><div class="grid">${ts.map(([id])=>{const t=themeById[id];return tile('tema/'+id,t.ic,T(t.t),lvls(t),score(themeRefs(t)))}).join('')}</div>`).join('')}`};
const SEC=()=>[['vocab','🗂',L('Palabras','Wörter')],['gram','📘',L('Gramática','Grammatik')],['uben','✏️',L('Ejercicios','Übungen')],['oir','🎧',L('Escuchar','Hören')],['leer','📖',L('Leer','Lesen')],['hablar','💬',L('Hablar','Sprechen')],['escribir','📝',L('Escribir','Schreiben')]];
R.tema=(id,sec='vocab')=>{const t=themeById[id];if(!t)return go('temas');const i=THEMES.indexOf(t),pv=THEMES[i-1],nx=THEMES[i+1];
 if(!t.units.some(u=>u.id===(S.cur||[])[0])){S.cur=[t.units[0].id,Date.now()];save()}
 main.innerHTML=`<h1>${t.ic} ${T(t.t)}</h1><div class="chips stick">${SEC().map(([k,ic,n])=>`<a class="${k===sec?'on':''}" href="#/tema/${id}/${k}">${ic} ${n}</a>`).join('')}</div><div id="x"></div><div class="pn">${pv?`<a class="btn" href="#/tema/${pv.id}/${sec}">← ${T(pv.t)}</a>`:'<span></span>'}${nx?`<a class="btn" href="#/tema/${nx.id}/${sec}">${T(nx.t)} →</a>`:''}</div>`;
 const on=main.querySelector('.chips .on');if(on)on.parentElement.scrollLeft=on.offsetLeft-60;const x=$('#x'),us=t.units,h=u=>us.length>1?`<h2><span class="dot ${cls(u.lvl)}"></span> ${T(u.t)}</h2>`:'';
 if(sec==='vocab'){x.innerHTML=`<button class="pri" id="fc">🗂 ${L('Practicar con tarjetas','Mit Karten üben')}</button><p class="s">${L('Toca para escuchar.','Tippe zum Anhören.')}</p>`+us.map(u=>h(u)+u.vocab.map(([d,e])=>`<button data-w="${esc(d)}">${d} <span class="mut">· ${e}</span></button>`).join('')).join('');x.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>sayWord(b.dataset.w));
  $('#fc').onclick=()=>{const v=us.flatMap(u=>u.vocab.map(v=>({u,v}))),d=v.filter(({v})=>!S.srs[v[0]]||due(v[0]));flash(shuffle(d.length?d:v).slice(0,20),x)}}
 if(sec==='gram'){x.innerHTML=legend()+us.map(u=>h(u)+`<p class="s">${T(u.s)}</p>`+u.grammar.map((g,i)=>gcard(g,u===us[0]&&!i)).join('')).join('');doubt(x,us.at(-1))}
 if(sec==='uben')practice(()=>themeRefs(t),x,()=>{const u=us[Math.random()*us.length|0];return[u,'',u.t[1]+': '+u.s[1]]});
 if(sec==='oir'){us.forEach(u=>{if(h(u))x.append(el(h(u)));listenCards(u,x)})}
 if(sec==='leer'){us.forEach(u=>{let n=0;u.read.forEach(r=>{const c=el(`<div class="card ${cls(u.lvl)}"><h2>${r.t}</h2><p>${r.x}</p><button>🔊 ${L('Escuchar','Anhören')}</button><button>🐢 ${L('Lento','Langsam')}</button></div>`),[a,b]=c.querySelectorAll('button');a.onclick=()=>say(r.x);b.onclick=()=>say(r.x,.7);x.append(c);r.q.forEach(()=>{x.append(card({u,k:'read',i:n,id:idOf(u,'read',n)}));n++})})});newRead(us.at(-1),x)}
 if(sec==='hablar')x.innerHTML=talkList(us);
 if(sec==='escribir')x.innerHTML=writeList(us)};
function listenCards(u,x){const box=h=>{const c=el(`<div class="card ${cls(u.lvl)}">${h}<div class="fb"></div></div>`);x.append(c);return c};
 u.listen.forEach((t,i)=>{const c=box(`<p>${L('Dictado','Diktat')} ${i+1}</p><button>🔊 Normal</button><button>🐢 ${L('Lento','Langsam')}</button><textarea rows="2" placeholder="${L('Escribe lo que oyes','Schreib, was du hörst')}"></textarea><button class="pri">${L('Comprobar','Prüfen')}</button><button>🎤 ${L('Repetir','Nachsprechen')}</button>`),[a,s,o,m]=c.querySelectorAll('button'),fb=c.querySelector('.fb');a.onclick=()=>say(t);s.onclick=()=>say(t,.65);
  o.onclick=()=>{const v=c.querySelector('textarea').value;if(!v.trim())return;const ok=same(v,t);mark(null,ok,{q:L('Dictado: ','Diktat: ')+t.split(' ').slice(0,2).join(' ')+'…',a:t,why:L('Comprensión auditiva','Hörverstehen')});fb.innerHTML=(ok?`<p class="ok">✔ ${L('Correcto.','Richtig.')}</p>`:`<p class="s">${L('Compara:','Vergleiche:')}</p>`)+`<p>${diff(t,v)}</p>`};m.onclick=()=>rep(m,t,fb)});
 u.sounds.forEach(([s,w])=>{const c=box(`<p class="s">${L('Pronunciación','Aussprache')}: ${s}</p><p>${w}</p><button>🔊 ${L('Escuchar','Anhören')}</button><button class="pri">🎤 ${L('Repetir','Nachsprechen')}</button>`),[a,m]=c.querySelectorAll('button');a.onclick=()=>say(w,.8);m.onclick=()=>rep(m,w,c.querySelector('.fb'))})}
const rep=(m,w,fb)=>listenMic(m,t=>{mark(null,true);fb.innerHTML=`<p>${diff(w,t)}</p><p class="s">${L('El teléfono entendió','Das Handy hat verstanden')}: ${esc(t)}</p>`});
function newRead(u,x){const g=el(`<div><button class="pri">＋ ${L('Lectura nueva con Gemini','Neuer Text mit Gemini')}</button><div></div></div>`),b=g.firstChild,o=g.lastChild;x.append(g);b.onclick=()=>run(b,o,async()=>{const r=await ask(u,'Escribe un texto original en alemán (100-130 palabras) del nivel y tema, con 4 afirmaciones en alemán para richtig/falsch. JSON: {"titulo","texto","preguntas":[{"frase","correcta": true/false}]}');o.innerHTML='';const c=el(`<div class="card ${cls(u.lvl)}"><h2>${esc(r.titulo)}</h2><p>${esc(r.texto)}</p><button>🔊 ${L('Escuchar','Anhören')}</button></div>`);c.querySelector('button').onclick=()=>say(r.texto);o.append(c);
 (r.preguntas||[]).forEach(q=>{const d=el(`<div class="card"><p>${esc(q.frase)}</p><button data-v="1">Richtig</button><button data-v="">Falsch</button><p class="fb"></p></div>`);d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const ok=!!b.dataset.v===!!q.correcta;mark(null,true);d.querySelector('.fb').innerHTML=ok?`<span class="ok">✔ ${L('Correcto.','Richtig.')}</span>`:`<span class="no">✘ ${L('Vuelve a leer.','Lies noch einmal.')}</span>`});o.append(d)})})}

R.gram=(g,mode)=>{const LVS=Object.keys(GL);if(!GL[g]&&!TOP[g]){g=GL[cfg('glv')]?cfg('glv'):'A1'}
 if(GL[g]){setCfg('glv',g);const[k,n,d]=GL[g],ts=TOPICS.filter(t=>t.lvl===g),nx=LVS[LVS.indexOf(g)+1],pc=l=>{const[a,b]=score(lvRefs(l));return Math.round(100*a/b)+' %'};
  main.innerHTML=`<h1>${L('Gramática','Grammatik')}</h1><div class="lv4">${LVS.map(l=>`<a class="${GL[l][0]} ${l===g?'on':''}" href="#/gram/${l}"><b>${l}</b><span class="s">${pc(l)}</span></a>`).join('')}</div><h2>${T(n)}</h2><p class="s">${T(d)}</p><div id="x"></div>`;const x=$('#x');
  if(mode)return practice(()=>lvRefs(g),x);
  x.innerHTML=`<div class="grid">${ts.map(t=>{const[a,b]=score(topRefs(t));return`<a class="tile ${k} ${a===b?'done':''}" href="#/gram/${t.id}"><b>${a===b?'✔ ':''}${T(t.t)}</b><span class="s">${a} / ${b}</span>${bar(k,[a,b])}</a>`}).join('')}</div><a class="btn wide pri" href="#/gram/${g}/uben">✏️ ${L('Practicar todo el nivel','Das ganze Niveau üben')} ${g}</a><a class="btn wide" href="#/tablas">📋 ${L('Tablas de consulta','Nachschlagetabellen')}</a>${nx?`<a class="btn wide" href="#/gram/${nx}">${L('Siguiente nivel','Nächstes Niveau')}: ${nx} →</a>`:''}`;return}
 const t=TOP[g],k=GL[t.lvl][0],same=TOPICS.filter(x=>x.lvl===t.lvl),i=same.indexOf(t),pv=same[i-1],nx=same[i+1],m=mode?'/uben':'';
 main.innerHTML=`<p class="s"><span class="dot ${k}"></span>${T(GL[t.lvl][1])}</p><h1>${T(t.t)}</h1><div class="chips stick"><a class="${mode?'':'on'}" href="#/gram/${g}">📘 ${L('Explicación','Erklärung')}</a><a class="${mode?'on':''}" href="#/gram/${g}/uben">✏️ ${L('Ejercicios','Übungen')}</a></div><div id="x"></div><div class="pn">${pv?`<a class="btn" href="#/gram/${pv.id}${m}">← ${T(pv.t)}</a>`:'<span></span>'}${nx?`<a class="btn" href="#/gram/${nx.id}${m}">${T(nx.t)} →</a>`:''}</div>`;const x=$('#x');
 if(mode)practice(()=>topRefs(t),x,()=>[byId[t.ex[0][0]],g,`${t.t[1]} (nivel ${t.lvl})`]);
 else{x.innerHTML=legend()+t.cards.map(([u,i],n)=>gcard(byId[u].grammar[i],!n)).join('')+`<a class="btn wide pri" href="#/gram/${g}/uben">✏️ ${L('Practicar','Üben')}</a>`;doubt(x,{lvl:{A1:'a',A2:'a',B1:'b',B2:'p'}[t.lvl],t:t.t,s:['','']})}};
R.tablas=()=>{main.innerHTML=`<h1>${L('Tablas','Tabellen')}</h1><input id="q" placeholder="${L('Buscar','Suchen')}: helfen, warten, weil…"><div id="g">${REF.map(t=>`<details class="card"><summary>${rt(t.t)}</summary><div class="scroll"><table>${t.r.map((r,i)=>`<tr>${r.map(c=>i?`<td>${rt(c)}</td>`:`<th>${rt(c)}</th>`).join('')}</tr>`).join('')}</table></div></details>`).join('')}</div>`;const g=$('#g');
 $('#q').oninput=e=>{const q=e.target.value.toLowerCase().trim();g.querySelectorAll('details').forEach(d=>{let hit=0;d.querySelectorAll('tr').forEach((r,i)=>{const ok=!q||!i||r.textContent.toLowerCase().includes(q);r.hidden=!ok;if(ok&&i)hit++});d.hidden=!hit;d.open=!!q&&!!hit})}};
R.buscar=()=>{main.innerHTML=`<h1>${L('Buscar','Suchen')}</h1><input id="q" placeholder="${L('Palabra, gramática o situación','Wort, Grammatik oder Situation')}"><div id="o"></div>`;const o=$('#o'),q=$('#q');q.focus();
 q.oninput=()=>{const s=fold(q.value);if(s.length<2)return o.innerHTML='';const has=(...x)=>x.some(y=>fold(String(y).replace(/<[^>]*>/g,' ')).includes(s)),out=[];
  THEMES.forEach(t=>{if(has(...t.t,...t.units.flatMap(u=>[...u.t,...u.s])))out.push(`<a class="btn wide" href="#/tema/${t.id}">${t.ic} ${T(t.t)}</a>`)});
  TOPICS.forEach(t=>{if(has(...t.t))out.push(`<a class="btn wide ${GL[t.lvl][0]}" href="#/gram/${t.id}">📘 ${t.lvl} · ${T(t.t)}</a>`)});
  UNITS.forEach(u=>u.grammar.forEach(g=>{if(has(...g.t,...g.h))out.push(gcard(g))}));
  allVocab().filter(({v})=>has(...v)).slice(0,30).forEach(({u,v})=>out.push(`<button data-w="${esc(v[0])}">${v[0]} <span class="mut">· ${v[1]}</span></button>`));
  UNITS.forEach(u=>u.talk.forEach((t,i)=>{if(has(t[0]))out.push(`<a class="btn wide" href="#/hablar/${u.id}/${i}">💬 ${t[0]}</a>`)}));
  o.innerHTML=out.join('')||`<p class="mut">${L('Sin resultados.','Nichts gefunden.')}</p>`;o.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>sayWord(b.dataset.w))}};

R.sesion=()=>{const all=allRefs(),t=lastTheme(),bad=shuffle(all.filter(r=>S.done[r.id]&&!isOk(r.id))).slice(0,5),mine=shuffle(themeRefs(t).filter(r=>!S.done[r.id])).slice(0,6),old=shuffle(all.filter(r=>isOk(r.id)&&Date.now()-S.done[r.id][1]>5*864e5)).slice(0,4);
 let pick=[...bad,...mine,...old];if(pick.length<8){const lv=t.units.map(u=>u.lvl);pick=[...pick,...shuffle(all.filter(r=>lv.includes(r.u.lvl)&&!S.done[r.id]&&!pick.some(p=>p.id===r.id))).slice(0,8-pick.length)]}
 main.innerHTML=`<h1>${L('Sesión de hoy','Heutige Übung')}</h1><p class="s">${L('Fallos anteriores, material nuevo de tu tema y repaso. Después, 5 minutos hablando.','Alte Fehler, Neues aus deinem Thema und Wiederholung. Danach 5 Minuten sprechen.')}</p><div id="x"></div><a class="btn wide pri" href="#/tema/${t.id}/hablar">💬 ${L('Ahora a hablar','Jetzt sprechen')}</a>`;
 pick.forEach(r=>$('#x').append(card(r,true)));if(!pick.length)$('#x').innerHTML=`<p class="ok">${L('Has completado todo.','Du hast alles geschafft.')}</p>`};
R.tarjetas=()=>{const t=lastTheme(),nw=t.units.flatMap(u=>u.vocab.filter(v=>!S.srs[v[0]]).map(v=>({u,v})));main.innerHTML=`<h1>${L('Tarjetas','Karteikarten')}</h1><p class="s">${L('Repasos pendientes y palabras nuevas de','Fällige Wörter und neue Wörter aus')}: ${T(t.t)}</p><div id="x"></div>`;flash([...shuffle(dueCards()).slice(0,20),...shuffle(nw).slice(0,10)],$('#x'))};
R.errores=()=>{main.innerHTML=`<h1>${L('Mis errores','Meine Fehler')}</h1><div id="x"></div>`;const x=$('#x');if(!S.errors.length)x.innerHTML=`<p class="mut">${L('No hay errores guardados.','Keine Fehler gespeichert.')}</p>`;[...S.errors].reverse().slice(0,40).forEach(e=>{const c=el(`<div class="card b"><p>${esc(e.q)}</p><p class="s">${L('Piensa o di la versión correcta.','Überlege oder sag die richtige Version.')}</p><button>${L('Ver solución','Lösung zeigen')}</button><div class="fb"></div></div>`),f=c.querySelector('.fb');x.append(c);c.querySelector('button').onclick=()=>{f.innerHTML=`<p class="ok">${esc(e.a)}</p><p class="s">${esc(e.why)}</p><button>${L('Ya lo domino','Das kann ich jetzt')}</button>`;f.querySelector('button').onclick=()=>{S.solved[ekey(e)]=Date.now();S.errors=S.errors.filter(z=>ekey(z)!==ekey(e));mark(null,true);c.remove()}}})};

const talkList=us=>us.flatMap(u=>u.talk.map((t,i)=>`<a class="btn wide ${cls(u.lvl)}" href="#/hablar/${u.id}/${i}">💬 ${t[0]}</a>`)).join('');
const writeList=us=>us.flatMap(u=>u.write.map((w,i)=>{const k=pre(u)+i,d=(S.drafts[k]||[''])[0];return`<a class="btn wide ${cls(u.lvl)}" href="#/escribir/${u.id}/${i}">📝 ${esc(T(w[1]))}${d?` <span class="mut">· ${L('borrador','Entwurf')}</span>`:''}</a>`})).join('');
const byTheme=f=>THEMES.map(t=>`<details class="card"><summary>${t.ic} ${T(t.t)}</summary>${f(t.units)}</details>`).join('');
let chat=[],scene='';
R.hablar=(uid,i)=>{const free=uid==='libre',u=free?{lvl:'b',t:['Tema libre','Freies Thema'],s:['','']}:byId[uid];
 if(!u){main.innerHTML=`<h1>${L('Hablar','Sprechen')}</h1><a class="btn wide pri" href="#/hablar/libre">💬 ${L('Conversación libre','Freies Gespräch')}</a><p class="s">${L('O elige una situación:','Oder wähle eine Situation:')}</p>${byTheme(talkList)}`;return}
 const t=free?['Freies Gespräch','Eres un amigo alemán. Conversamos de cualquier tema.','Hey! Schön, dich zu sehen. Worüber möchtest du heute sprechen?']:u.talk[i]||u.talk[0];if(scene!==uid+i){scene=uid+i;chat=[]}
 main.innerHTML=`<h1>${t[0]}</h1><p class="s">${L('Toca una burbuja para oírla.','Tippe auf eine Sprechblase zum Anhören.')}</p><div id="c"></div><textarea rows="2" id="tx" placeholder="Antworte auf Deutsch…"></textarea><button id="m">🎤 ${L('Hablar','Sprechen')}</button><button class="pri" id="go">${L('Enviar','Senden')}</button><button id="id">${L('Dame una idea','Gib mir eine Idee')}</button><button id="nw">↺ ${L('Empezar de nuevo','Neu anfangen')}</button><div id="r"></div>`;
 const c=$('#c'),a=$('#tx'),bubble=(x,me)=>{const d=el(`<div class="msg ${me?'me':''}">${esc(x)}</div>`);if(!me)d.onclick=()=>say(x);c.append(d)},draw=()=>{c.innerHTML='';bubble(t[2]);chat.forEach(m=>bubble(m.t,m.me))};draw();
 $('#m').onclick=()=>mic(a,$('#m'));$('#nw').onclick=()=>{chat=[];$('#r').innerHTML='';draw()};
 $('#id').onclick=e=>run(e.target,$('#r'),async()=>{const r=await ask(u,`Situación: ${t[1]} Última frase: "${(chat.at(-1)||{t:t[2]}).t}". Dame 3 respuestas posibles cortas en alemán. JSON: {"ideas":[{"de","es"}]}`);$('#r').innerHTML=(r.ideas||[]).map(i=>`<div class="card"><b>${esc(i.de)}</b><p class="s">${esc(i.es)}</p></div>`).join('')});
 $('#go').onclick=()=>{const x=a.value.trim();if(!x)return;const b=$('#go'),mine=chat;run(b,$('#r'),async()=>{
  const hist=[{role:'user',parts:[{text:'(Empieza la conversación)'}]},{role:'model',parts:[{text:t[2]}]},...chat.slice(-16).map(m=>({role:m.me?'user':'model',parts:[{text:m.t}]})),{role:'user',parts:[{text:x}]}];
  const r=await gemini(`${tutor(u)}\nJuego de rol: ${t[1]} Responde en alemán de ese nivel con 1-3 frases y haz avanzar la conversación. Corrige solo mi último mensaje (puede venir de dictado: ignora puntuación y mayúsculas). JSON: {"respuesta": tu réplica en alemán, ${CORR}}`,hist);
  if(mine!==chat||c!==$('#c'))return;chat.push({t:x,me:true},{t:r.respuesta});a.value='';draw();showCorr($('#r'),r);say(r.respuesta)})}};
R.escribir=(uid,i)=>{const free=uid==='libre',u=free?{lvl:'b',t:['Tema libre','Freies Thema'],s:['','']}:byId[uid];
 if(!u){main.innerHTML=`<h1>${L('Escribir','Schreiben')}</h1><a class="btn wide pri" href="#/escribir/libre">📝 ${L('Tema libre','Freies Thema')}</a><p class="s">${L('O elige una tarea:','Oder wähle eine Aufgabe:')}</p>${byTheme(writeList)}<h2>${L('Mis textos','Meine Texte')} (${S.texts.length})</h2>${[...S.texts].reverse().slice(0,30).map(t=>`<details class="card"><summary class="s">${esc(t.d)} · ${esc(t.t.slice(0,40))}…</summary><p>${esc(t.t)}</p>${t.c?`<p class="ok">${esc(t.c)}</p>`:''}</details>`).join('')}`;return}
 const task=free?L('Escribe sobre lo que quieras.','Schreib, worüber du möchtest.'):T((u.write[i]||u.write[0])[1]),key=free?'libre':pre(u)+(u.write[i]?i:0);
 main.innerHTML=`<h1>${T(u.t)}</h1><div class="card ${cls(u.lvl)}" id="task">${esc(task)}</div><textarea rows="9" id="tx" placeholder="Schreib hier…"></textarea><p class="s" id="n"></p><button id="mc">🎤 ${L('Dictar','Diktieren')}</button><button class="pri" id="go">${L('Corregir con Gemini','Mit Gemini korrigieren')}</button><div id="r"></div>`;
 const a=$('#tx'),b=$('#go'),count=()=>$('#n').textContent=(a.value.trim()?a.value.trim().split(/\s+/).length:0)+L(' palabras',' Wörter');a.value=(S.drafts[key]||[''])[0];count();
 a.oninput=()=>{S.drafts[key]=[a.value,Date.now()];save();count()};$('#mc').onclick=e=>mic(a,e.target);
 b.onclick=()=>{if(!a.value.trim())return;const o=$('#r');run(b,o,async()=>{const t=a.value,r=await ask(u,`Tarea: ${task}\nMi texto:\n${t}\nJSON: {${CORR}, "nota": valoración breve incluyendo si cumplo la tarea, "frases":[3 frases alemanas útiles para mejorarlo]}`);S.texts.push({id:Date.now()+'-'+Math.random().toString(36).slice(2,7),d:day(),t,c:r.corregido||''});showCorr(o,r)})}};

R.ajustes=()=>{main.innerHTML=`<h1>${L('Ajustes','Einstellungen')}</h1><div class="card"><b>${L('Clave de Gemini','Gemini-Schlüssel')}</b><p class="s">${L('Se guarda solo en este dispositivo. No la escribas en GitHub ni en un chat.','Bleibt nur auf diesem Gerät. Schreib ihn nicht in GitHub oder in einen Chat.')}</p><input type="password" id="k" autocomplete="off" value="${esc(cfg('key'))}"><input id="mo" placeholder="${L('Modelo','Modell')}: gemini-3.8-flash" value="${esc(cfg('model'))}"><button class="pri" id="sv">${L('Guardar y probar','Speichern und testen')}</button><a class="btn" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">${L('Crear clave','Schlüssel erstellen')}</a><div id="r"></div></div>
 <div class="card"><b>${L('Progreso en GitHub','Fortschritt in GitHub')}</b><p class="s" id="sy">${syncText()}</p><p class="s">${L('Repositorio privado y token de acceso, una vez por dispositivo.','Privates Repository und Zugriffstoken, einmal pro Gerät.')}</p><input id="rp" value="${esc(repo())}"><input type="password" id="gt" autocomplete="off" placeholder="${L('Token de GitHub','GitHub-Token')}" value="${esc(cfg('gh'))}"><button class="pri" id="gs">${L('Conectar','Verbinden')}</button><a class="btn" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">${L('Crear token','Token erstellen')}</a></div>
 <div class="card"><b>${L('Copia de tu progreso','Sicherungskopie')}</b><p><button id="ex">${L('Exportar','Exportieren')}</button><button id="im">${L('Importar','Importieren')}</button></p><input type="file" id="f" accept=".json" hidden></div>`;
 $('#sv').onclick=()=>{setCfg('key',$('#k').value.trim());setCfg('model',$('#mo').value.trim());const o=$('#r');run($('#sv'),o,async()=>{await gemini('Responde JSON.',[{role:'user',parts:[{text:'{"ok":true}'}]}]);o.innerHTML=`<p class="ok">${L('Conexión correcta.','Verbindung in Ordnung.')}</p>`})};
 $('#gs').onclick=async()=>{setCfg('repo',$('#rp').value.trim());setCfg('gh',$('#gt').value.trim());setCfg('repoOk','');if(busy)await busy;ver++;if(cfg('gh'))syncNow();else{hold();setSync('off')}};
 $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='deutsch-progreso.json';a.click()};
 $('#im').onclick=()=>$('#f').click();$('#f').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.errors)||!Array.isArray(j.days))throw 0;S=merge(S,migrate(j));save();alert(L('Progreso importado.','Fortschritt importiert.'))}catch(_){alert(L('Archivo no válido.','Ungültige Datei.'))}}};

/* Marco: barra superior, menú inferior y rutas */
const NAV=[['','🏠',['Inicio','Start']],['temas','🧭',['Temas','Themen']],['gram','📘',['Gramática','Grammatik']],['hablar','💬',['Hablar','Sprechen']],['escribir','📝',['Escribir','Schreiben']]];
function frame(){document.documentElement.lang=lang;$('header').innerHTML=`<button id="bk" aria-label="${L('Atrás','Zurück')}">←</button><span></span><a href="#/buscar" aria-label="${L('Buscar','Suchen')}">🔍</a><button id="lg" aria-label="${L('Cambiar a alemán','Zu Spanisch wechseln')}"><b class="${lang==='de'?'on':''}">DE</b> | <b class="${lang==='es'?'on':''}">ES</b></button><a href="#/ajustes" aria-label="${L('Ajustes','Einstellungen')}">⚙️</a>`;
 $('#bk').hidden=!path;$('#bk').onclick=()=>{const p=path.split('/');go(p[0]==='tema'?'temas':p[0]==='gram'?(p[2]?'gram/'+p[1]:TOP[p[1]]?'gram/'+TOP[p[1]].lvl:''):p.length>1?p[0]:'')};
 $('#lg').onclick=()=>{const tx=$('#tx')?.value;lang=lang==='de'?'es':'de';setCfg('lang',lang);const y=scrollY;render();if(tx&&$('#tx'))$('#tx').value=tx;scrollTo(0,y)};
 const r=path.split('/')[0],cur=r==='tema'?'temas':r==='tablas'?'gram':r;$('nav').innerHTML=NAV.map(([k,ic,n])=>`<a class="${k===cur?'on':''}" href="#/${k}">${ic}<br>${T(n)}</a>`).join('')}
function render(){path=location.hash.replace(/^#\/?/,'');const[r,...a]=path.split('/');if(!Object.hasOwn(R,r)){location.replace('#/');return}window.speechSynthesis?.cancel();frame();R[r](...a);const p=path.split('/');if(!(p[0]==='tema'&&render.last===p[1]))scrollTo(0,0);render.last=p[0]==='tema'?p[1]:''}
addEventListener('hashchange',render);render();syncNow();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
