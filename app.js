const $=s=>document.querySelector(s), main=$('#main');
const el=h=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=(d=new Date())=>d.toLocaleDateString('sv');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const LV={a:['Base A1–A2','a'],v:['Vida diaria','v0'],b:['B1 · tu libro','b'],p:['B2 · avanzado','p'],x:['Examen','x']};
const cls=l=>LV[l][1], byId=Object.fromEntries(UNITS.map(u=>[u.id,u]));
const cur=()=>byId[S.cur&&S.cur[0]]||byId.c1;
const setCur=id=>{S.cur=[id,Date.now()];save()};
// El capítulo 1 conserva los identificadores de la primera versión
const pre=u=>u.id==='c1'?'':u.id+'.';
const extras=u=>S.extra.filter(x=>(x[4]||'c1')===u.id);
const gaps=u=>[...u.gap,...extras(u).map(x=>[x[1],x[2],x[3]])];
const idOf=(u,k,i)=>k==='gap'&&i>=u.gap.length?'ia:'+gaps(u)[i][0]:pre(u)+k+i;
const reads=u=>u.read.flatMap(r=>r.q);
const KINDS={choice:'Elegir',gap:'Completar',order:'Ordenar',trans:'Traducir',read:'Leer'};
const list=(u,k)=>k==='gap'?gaps(u):k==='read'?reads(u):u[k];
const refs=u=>Object.keys(KINDS).flatMap(k=>list(u,k).map((_,i)=>({u,k,i,id:idOf(u,k,i)})));
const isOk=id=>!!(S.done[id]&&S.done[id][0]);
const score=u=>{const r=refs(u);return[r.filter(x=>isOk(x.id)).length,r.length]};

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
function say(t,rate=.95){if(!window.speechSynthesis)return alert('Este navegador no puede leer en voz alta.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=rate;speechSynthesis.speak(u)}
const sayWord=w=>say(w.replace(/\(.*?\)/g,'').split(',')[0]);
function listenMic(btn,cb){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return alert('El dictado no está disponible en este navegador. Prueba Chrome, o usa el micrófono del teclado.');
 const r=new R(),old=btn.textContent;r.lang='de-DE';btn.textContent='● Escuchando…';btn.disabled=true;
 r.onresult=e=>cb(e.results[0][0].transcript);
 r.onerror=e=>alert('Micrófono: '+({'not-allowed':'falta el permiso del micrófono.','no-speech':'no he oído nada.','network':'sin conexión.'}[e.error]||e.error));
 r.onend=()=>{btn.textContent=old;btn.disabled=false};r.start()}
const mic=(target,btn)=>listenMic(btn,t=>{target.value=(target.value+' '+t).trim();target.dispatchEvent(new Event('input'))});

/* Gemini */
async function gemini(system,contents){const key=cfg('key');if(!key)throw new Error('Falta tu clave de Gemini. Ponla en Ajustes.');
 const models=[cfg('model')||'gemini-3.8-flash','gemini-3.5-flash-lite'];let last;
 for(const m of [...new Set(models)]){
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({system_instruction:{parts:[{text:system}]},contents,generationConfig:{responseMimeType:'application/json'}})});
  const j=await r.json().catch(()=>({}));
  if(r.ok){const t=(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');try{return JSON.parse(t.replace(/^\s*```(json)?|```\s*$/g,''))}catch(e){last=new Error('Gemini dio una respuesta incompleta. Prueba otra vez.');continue}}
  last=new Error(r.status===429?'Has llegado al límite gratuito de Gemini. Espera un poco.':`Gemini ${r.status}: ${j.error?.message||'error'}`);if(![404,429,500,503].includes(r.status))break}
 throw last}
const ask=(text)=>gemini(tutor(),[{role:'user',parts:[{text}]}]);
const NIVEL={a:'A2',v:'A2-B1',b:'B1',p:'B2',x:'B1 (examen Goethe)'};
const tutor=()=>`Eres profesor de alemán de un hispanohablante. Nivel de esta unidad: ${NIVEL[cur().lvl]}. Tema: ${cur().t} (${cur().s}). Explicas en español, breve. Vigila: inversión tras dann/zuerst/danach/also, mayúscula de sustantivos, wenn/als, pronombres reflexivos, auxiliar del Perfekt, declinación de adjetivos, género, negación omitida, posición del verbo.`;
const CORR=`"corregido": texto completo corregido en alemán, "errores": [{"original","correccion","tipo","regla"}] (vacío si no hay errores reales)`;
function showCorr(box,r){const e=r.errores||[];box.innerHTML=`<div class="card b">${r.nota?`<p><b>${esc(r.nota)}</b></p>`:''}<p>${esc(r.corregido)}</p><button data-say>🔊 Escuchar</button>
 ${e.length?e.map(x=>`<div class="card"><p class="no">${esc(x.original)}</p><p class="ok">${esc(x.correccion)}</p><p class="s">${esc(x.tipo)}: ${esc(x.regla)}</p></div>`).join(''):'<p class="ok">Sin errores.</p>'}
 ${r.frases?.length?`<h2>Frases útiles</h2>${r.frases.map(f=>`<p>• ${esc(f)}</p>`).join('')}`:''}</div>`;
 box.querySelector('[data-say]').onclick=()=>say(r.corregido);
 e.forEach(x=>mark(null,false,{q:x.original,a:x.correccion,why:x.regla}));mark(null,true)}
async function run(btn,box,fn){btn.disabled=true;box.innerHTML='<p class="mut">Un momento…</p>';try{await fn()}catch(e){box.innerHTML=`<p class="no">${esc(e instanceof TypeError?'Sin conexión con Gemini.':e.message)}</p>`}btn.disabled=false}

/* Tarjetas de ejercicio: card({u,k,i}) */
function card({u,k,i,id},showUnit){const it=list(u,k)[i];
 const mk=h=>{const c=el(`<div class="card ${cls(u.lvl)}" data-id="${esc(id)}">${showUnit?`<p class="s">${u.t}</p>`:''}${h}<div class="fb"></div></div>`);if(isOk(id))c.querySelector('.fb').innerHTML='<p class="s">✔ Ya lo hiciste bien</p>';return c};
 const fb=(c,ok,txt)=>c.querySelector('.fb').innerHTML=`<p class="${ok?'ok':'no'}">${ok?'✔ Correcto. ':'✘ '}${txt}</p>`;
 if(k==='choice'){const[q,a,w,why]=it,c=mk(`<p>${q}</p>${shuffle([a,...w]).map(v=>`<button class="opt">${v}</button>`).join('')}`);
  c.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=b.textContent===a;mark(id,ok,{q,a,why});fb(c,ok,why)});return c}
 if(k==='gap'){const[q,a,h]=it,c=mk(`<p>${esc(q)}</p><p class="s">${esc(h)}</p><input autocomplete="off" autocapitalize="off" spellcheck="false"><button class="chk">Comprobar</button>`),inp=c.querySelector('input');
  c.querySelector('.chk').onclick=()=>{const v=inp.value.trim();if(!v)return;const ok=a.some(z=>norm(z)===norm(v)),near=!ok&&a.some(z=>fold(z)===fold(v));mark(id,ok,{q,a:a.join(' / '),why:h});
   const caps=ok&&!a.includes(v)&&a.find(z=>norm(z)===norm(v));
   fb(c,ok,ok?(caps?`Ojo con la mayúscula: ${esc(caps)}`:''):(near?'Casi, revisa ä/ö/ü/ß. ':'')+'Solución: '+esc(a.join(' / ')))};
  inp.onkeydown=e=>{if(e.key==='Enter')c.querySelector('.chk').click()};return c}
 if(k==='order'){const[es,sol]=it,words=shuffle(sol[0].split(' ')),c=mk(`<p>${es}</p><div class="msg line">&nbsp;</div><div class="pool">${words.map(w=>`<button>${w}</button>`).join('')}</div><button class="pri chk">Comprobar</button><button class="clr">Borrar</button>`);
  let got=[];const line=c.querySelector('.line');c.querySelectorAll('.pool button').forEach(b=>b.onclick=()=>{got.push(b.textContent);b.disabled=true;line.textContent=got.join(' ')});
  c.querySelector('.clr').onclick=()=>{got=[];line.innerHTML='&nbsp;';c.querySelectorAll('.pool button').forEach(b=>b.disabled=false)};
  c.querySelector('.chk').onclick=()=>{if(got.length<words.length)return fb(c,false,'Usa todas las palabras.');const ok=sol.some(s=>norm(s)===norm(got.join(' ')));mark(id,ok,{q:es,a:sol[0],why:'Orden de palabras'});fb(c,ok,ok?'':'Solución: '+sol.join(' / '))};return c}
 if(k==='trans'){const[es,m]=it,c=mk(`<p>${es}</p><textarea rows="2"></textarea><button class="mc">🎤 Hablar</button><button class="pri chk">Corregir</button>`),b=c.querySelector('.chk'),f=c.querySelector('.fb'),ta=c.querySelector('textarea');
  c.querySelector('.mc').onclick=e=>mic(ta,e.target);
  b.onclick=()=>{const v=ta.value.trim();if(!v)return;
   if(norm(v)===norm(m)){mark(id,true);return fb(c,true,v===m?'':'Modelo: '+esc(m))}
   if(!cfg('key')){f.innerHTML=`<p>Modelo (puede haber otras correctas): <b>${m}</b></p><button>La mía está bien</button><button>Me equivoqué</button>`;const[y,n]=f.querySelectorAll('button');y.onclick=()=>{mark(id,true);fb(c,true,'')};n.onclick=()=>{mark(id,false,{q:es,a:m,why:'Traducción'});fb(c,false,m)};return}
   run(b,f,async()=>{const r=await ask(`Traducir: "${es}". Modelo: "${m}". Mi respuesta: "${v}". Acepta variantes correctas. JSON: {${CORR}}`);showCorr(f,r);mark(id,!(r.errores||[]).length)})};return c}
 if(k==='read'){const[q,a]=it;let n=0,r=u.read.find(x=>{if(i<n+x.q.length)return true;n+=x.q.length});
  const c=mk(`${showUnit?`<details><summary>${r.t}</summary><p>${r.x}</p></details>`:''}<p>${q}</p><button data-v="1">Richtig</button><button data-v="">Falsch</button>`);
  c.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const ok=!!b.dataset.v===a;mark(id,ok,{q:`${r.t}: ${q}`,a:a?'Richtig':'Falsch',why:'Comprensión lectora'});fb(c,ok,ok?'':a?'Es richtig.':'Es falsch.')});return c}}
function flash(cards,box){let n=0;const next=()=>{if(n>=cards.length){box.innerHTML='<p class="ok">Tarjetas terminadas.</p>';return}
  const{u,v}=cards[n],s=S.srs[v[0]]||[0,0];box.innerHTML=`<div class="card ${cls(u.lvl)}"><p class="s">${n+1} de ${cards.length}</p><div class="big">${v[1]}</div><button class="pri sh">Mostrar en alemán</button></div>`;
  box.querySelector('.sh').onclick=()=>{box.querySelector('.card').innerHTML=`<p class="s">${v[1]}</p><div class="big">${v[0]}</div><button class="sp">🔊</button><button class="n">No la sabía</button><button class="pri y">La sabía</button>`;sayWord(v[0]);
   box.querySelector('.sp').onclick=()=>sayWord(v[0]);const set=b=>{S.srs[v[0]]=[b,Date.now()];mark(null,true);n++;next()};
   box.querySelector('.n').onclick=()=>set(0);box.querySelector('.y').onclick=()=>set(Math.min(STEP.length-1,s[0]+1))}};next()}

/* Vistas */
const V={};let tab='inicio',home='';
const syncText=()=>({off:'○ Sin conectar a GitHub: el progreso está solo en este dispositivo (Ajustes).',pending:'◌ Cambios por subir…',busy:'◌ Sincronizando…',ok:'● Guardado en GitHub',error:'▲ '+esc(sync.msg)})[sync.state];
onSync=()=>{if(tab==='inicio'&&!home&&sync.state==='ok')V.inicio();else{const e=$('#sy');if(e)e.innerHTML=syncText()}};
const picker=()=>`<select id="un" aria-label="Unidad">${Object.entries(LV).map(([l,[n]])=>`<optgroup label="${n}">${UNITS.filter(u=>u.lvl===l).map(u=>`<option value="${u.id}" ${u===cur()?'selected':''}>${u.t}</option>`).join('')}</optgroup>`).join('')}</select><p class="s">${cur().s}</p>`;
const bindPick=v=>$('#un').onchange=e=>{setCur(e.target.value);v()};

V.inicio=()=>{home='';const all=UNITS.map(score),o=all.reduce((a,x)=>a+x[0],0),t=all.reduce((a,x)=>a+x[1],0),d=dueCards().length,c=cur(),cs=score(c);
 main.innerHTML=`<h1>Mein Deutsch</h1><p class="s" id="sy">${syncText()}</p>
 <div class="card"><p>🔥 Racha: <b>${streak()}</b> día(s) · ✅ <b>${o}</b> de ${t}</p><p class="s">📝 ${S.texts.length} textos · 🗂 ${Object.keys(S.srs).length} palabras vistas · 📕 ${S.errors.length} errores por repasar</p>
 <button class="pri" id="mix">▶ Sesión de hoy</button><button id="fl">🗂 Tarjetas (${d} pendientes)</button></div>
 <div class="card ${cls(c.lvl)}"><p class="s">Sigues en</p><b>${c.t}</b><div class="bar ${cls(c.lvl)}"><i style="width:${100*cs[0]/cs[1]}%"></i></div><button data-go="gramatica">Gramática</button><button data-go="ejercicios">Ejercicios</button></div>
 ${Object.entries(LV).map(([l,[n,k]])=>`<h2><span class="tag ${k}">●</span>${n}</h2>${UNITS.filter(u=>u.lvl===l).map(u=>{const[a,b]=score(u);return`<button class="unit ${k} ${u===c?'on':''}" data-u="${u.id}">${u.t}<div class="s">${u.s} · ${a}/${b}</div><div class="bar ${k}"><i style="width:${100*a/b}%"></i></div></button>`}).join('')}`).join('')}
 <h2>Para seguir fuera</h2><div class="card">${[['https://learngerman.dw.com/de/nicos-weg/c-36519687','DW Nicos Weg (A1–B1)'],['https://deutsch-lernen.zum.de/wiki/Interaktive_%C3%9Cbungen','ZUM: ejercicios A1–C2'],['https://www.goethe.de/ins/ar/de/spr/ueb/sst.html','Goethe-Institut: práctica gratis'],['https://soundcloud.com/dw-learngerman','DW: audios y noticias lentas']].map(([h,n])=>`<a class="btn" href="${h}" target="_blank" rel="noopener">${n}</a>`).join('')}</div>`;
 main.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{setCur(b.dataset.u);go('gramatica')});main.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 $('#mix').onclick=session;$('#fl').onclick=()=>{home='fl';const n=dueCards(),nw=c.vocab.filter(v=>!S.srs[v[0]]).slice(0,10).map(v=>({u:c,v}));main.innerHTML='<h1>Tarjetas</h1><p class="s">Pendientes de repaso y palabras nuevas de tu unidad.</p><div id="x"></div><button id="bk">← Inicio</button>';flash([...shuffle(n).slice(0,20),...nw],$('#x'));$('#bk').onclick=()=>go('inicio')}};
function session(){home='mix';const all=UNITS.flatMap(refs),bad=shuffle(all.filter(r=>S.done[r.id]&&!isOk(r.id))).slice(0,5),mine=shuffle(refs(cur()).filter(r=>!S.done[r.id])).slice(0,6),old=shuffle(all.filter(r=>isOk(r.id)&&Date.now()-S.done[r.id][1]>5*864e5)).slice(0,4);
 let pick=[...bad,...mine,...old];if(pick.length<8)pick=[...pick,...shuffle(UNITS.filter(u=>u.lvl===cur().lvl).flatMap(refs).filter(r=>!S.done[r.id]&&!pick.some(p=>p.id===r.id))).slice(0,8-pick.length)];
 main.innerHTML=`<h1>Sesión de hoy</h1><p class="s">Fallos anteriores, material nuevo de tu unidad y repaso. Después, 5 minutos en Hablar.</p><div id="x"></div><button id="bk">← Inicio</button><button class="pri" id="tk">💬 Hablar</button>`;
 pick.forEach(r=>$('#x').append(card(r,true)));if(!pick.length)$('#x').innerHTML='<p class="ok">Has completado todo. Pide ejercicios nuevos en Ejercicios.</p>';$('#bk').onclick=()=>go('inicio');$('#tk').onclick=()=>go('hablar');scrollTo(0,0)}

function row([k,a,b,c,d]){const s=(x,z)=>`<span class="${x?z:'em'}">${x}</span>`;return k==='e'?`<div class="g4">${s(a,'')}${s(b,'vb')}${s(c,'')}${s(d,'vb')}</div>`:`<div class="g4">${s(a,'')}${s(b,'cn')}${s(c,'')}${s(d,'vb')}</div>`}
const HD={e:'<div class="g4 hd"><span>Posición 1</span><span>Verbo</span><span>Centro</span><span>Final</span></div>',n:'<div class="g4 hd"><span>Principal</span><span>Conector</span><span>Centro</span><span>Verbo al final</span></div>'};
V.gramatica=(mode='g')=>{const u=cur();main.innerHTML=`<h1>Gramática</h1><div class="sel"><button data-m="g">Unidad</button><button data-m="v">Vocabulario</button><button data-m="t">Tablas</button></div><div id="g"></div>`;
 main.querySelectorAll('[data-m]').forEach(b=>{b.classList.toggle('on',b.dataset.m===mode);b.onclick=()=>V.gramatica(b.dataset.m)});const g=$('#g');
 if(mode==='t'){g.innerHTML=`<input id="q" placeholder="Buscar: helfen, warten, weil…">`+REF.map(t=>`<details class="card"><summary>${t.t}</summary><div class="scroll"><table>${t.r.map((r,i)=>`<tr>${r.map(c=>i?`<td>${c}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</table></div></details>`).join('');
  $('#q').oninput=e=>{const q=e.target.value.toLowerCase().trim();g.querySelectorAll('details').forEach(d=>{let hit=0;d.querySelectorAll('tr').forEach((r,i)=>{const ok=!q||!i||r.textContent.toLowerCase().includes(q);r.hidden=!ok;if(ok&&i)hit++});d.hidden=!hit;d.open=!!q&&!!hit})};return}
 g.innerHTML=picker();bindPick(()=>V.gramatica(mode));
 if(mode==='v'){g.append(el(`<div><p class="s">Toca para escuchar.</p>${u.vocab.map(([d,e])=>`<button data-w="${esc(d)}">${d} <span class="mut">· ${e}</span></button>`).join('')}</div>`));g.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>sayWord(b.dataset.w));return}
 g.append(el(`<div><p class="s"><span class="v">Dorado</span>: verbo · <span style="color:var(--plus)">lila</span>: conector</p>${u.grammar.map((x,i)=>{let last='';return`<details class="card ${cls(x.lvl)}" ${i?'':'open'}><summary><span class="tag ${cls(x.lvl)}">${{a:'A2',b:'B1',p:'B1+/B2',x:'Examen'}[x.lvl]}</span>${x.t}</summary><div class="scroll"><p>${x.h}</p></div>${x.ex.map(r=>{const h=r[0]!==last?HD[r[0]]:'';last=r[0];return h+row(r)}).join('')}</details>`}).join('')}<button class="pri" id="toex">Practicar esta unidad</button><button id="dudo">Preguntar a Gemini</button><div id="r"></div></div>`));
 $('#toex').onclick=()=>go('ejercicios');$('#dudo').onclick=()=>{const r=$('#r');r.innerHTML='<textarea rows="2" placeholder="¿Qué no entiendes de este tema?"></textarea><button class="pri">Preguntar</button><div></div>';const[a,b,o]=r.children;b.onclick=()=>a.value.trim()&&run(b,o,async()=>{const j=await ask(`Responde mi duda con claridad, mostrando la posición del verbo si es relevante: ${a.value}\nJSON: {"explicacion": en español, "ejemplos":[{"de","es"}]}`);o.innerHTML=`<div class="card b"><p>${esc(j.explicacion)}</p>${(j.ejemplos||[]).map(e=>`<p><b>${esc(e.de)}</b><br><span class="s">${esc(e.es)}</span></p>`).join('')}</div>`})}};

const EXK=[['choice','Elegir'],['gap','Completar'],['order','Ordenar'],['trans','Traducir'],['read','Leer'],['listen','Dictado'],['sound','Pronunciar'],['flash','Tarjetas']];
V.ejercicios=()=>{main.innerHTML=`<h1>Ejercicios</h1>${picker()}<div class="sel">${EXK.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('')}<button data-k="review" class="pri">Repasar errores (${S.errors.length})</button></div><div id="x"></div>`;bindPick(V.ejercicios);
 main.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>EX(b.dataset.k));EX('choice')};
function EX(k){const x=$('#x'),u=cur();x.innerHTML='';main.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
 const box=h=>{const c=el(`<div class="card ${cls(u.lvl)}">${h}<div class="fb"></div></div>`);x.append(c);return c};
 const more=(label,fn)=>{const g=el(`<div><button class="pri">＋ ${label}</button><div></div></div>`);x.append(g);const b=g.firstChild;b.onclick=()=>run(b,g.lastChild,()=>fn(g.lastChild))};
 if(['choice','gap','order','trans'].includes(k))list(u,k).forEach((_,i)=>x.append(card({u,k,i,id:idOf(u,k,i)})));
 if(k==='choice'||k==='gap')more('5 ejercicios nuevos con Gemini',async()=>{const r=await ask(`Crea 5 ejercicios NUEVOS de completar sobre la gramática y el vocabulario de esta unidad. Cada uno con un solo hueco ___ y solución inequívoca (palabra base entre paréntesis). No repitas: ${gaps(u).slice(-12).map(g=>g[0]).join(' | ')}. JSON: {"items":[{"frase","respuestas":[],"pista" en español}]}`);
  const n=(r.items||[]).filter(i=>i.frase?.split('___').length===2&&Array.isArray(i.respuestas)&&i.respuestas.length);if(!n.length)throw new Error('No llegaron ejercicios válidos. Prueba otra vez.');S.extra.push(...n.map(i=>['ia',i.frase,i.respuestas.map(String),i.pista||'',u.id]));save();EX('gap');x.lastChild.previousSibling?.scrollIntoView()});
 if(k==='read'){let n=0;u.read.forEach(r=>{const c=box(`<h2>${r.t}</h2><p>${r.x}</p><button>🔊 Escuchar</button><button>🐢 Lento</button>`),[a,b]=c.querySelectorAll('button');a.onclick=()=>say(r.x);b.onclick=()=>say(r.x,.7);r.q.forEach(()=>{x.append(card({u,k,i:n,id:idOf(u,k,n)}));n++})});
  if(!u.read.length)x.innerHTML='<p class="mut">Esta unidad no tiene lectura fija. Pide una nueva.</p>';
  more('Lectura nueva con Gemini',async o=>{const r=await ask('Escribe un texto original (100-130 palabras) del nivel y tema de esta unidad, con 4 afirmaciones para richtig/falsch. JSON: {"titulo","texto","preguntas":[{"frase","correcta": true/false}]}');o.innerHTML='';const c=el(`<div class="card ${cls(u.lvl)}"><h2>${esc(r.titulo)}</h2><p>${esc(r.texto)}</p><button>🔊 Escuchar</button></div>`);c.querySelector('button').onclick=()=>say(r.texto);o.append(c);
   (r.preguntas||[]).forEach(q=>{const d=el(`<div class="card"><p>${esc(q.frase)}</p><button data-v="1">Richtig</button><button data-v="">Falsch</button><p class="fb"></p></div>`);d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const ok=!!b.dataset.v===!!q.correcta;mark(null,true);d.querySelector('.fb').innerHTML=ok?'<span class="ok">✔ Correcto</span>':'<span class="no">✘ Vuelve a leer</span>'});o.append(d)})})}
 if(k==='listen')u.listen.forEach((t,i)=>{const c=box(`<p>Audio ${i+1}: escucha y escribe.</p><button>🔊 Normal</button><button>🐢 Lento</button><textarea rows="2"></textarea><button class="pri">Comprobar</button>`),[a,s,o]=c.querySelectorAll('button');a.onclick=()=>say(t);s.onclick=()=>say(t,.65);
  o.onclick=()=>{const v=c.querySelector('textarea').value;if(!v.trim())return;const ok=same(v,t);mark(null,ok,{q:'Dictado: '+t.split(' ').slice(0,2).join(' ')+'…',a:t,why:'Comprensión auditiva'});c.querySelector('.fb').innerHTML=(ok?'<p class="ok">✔ Correcto.</p>':'<p class="s">Compara:</p>')+`<p>${diff(t,v)}</p>`}});
 if(k==='sound'){[...u.sounds,...u.listen.map(t=>['Repite',t])].forEach(([s,w])=>{const c=box(`<p class="s">${s}</p><p>${w}</p><button>🔊 Escuchar</button><button class="pri">🎤 Repetir</button>`),[a,m]=c.querySelectorAll('button');a.onclick=()=>say(w,.8);m.onclick=()=>listenMic(m,t=>{mark(null,true);c.querySelector('.fb').innerHTML=`<p>${diff(w,t)}</p><p class="s">El teléfono entendió: ${esc(t)}</p>`})})}
 if(k==='flash'){const d=u.vocab.filter(v=>!S.srs[v[0]]||due(v[0]));if(d.length)flash(shuffle(d).map(v=>({u,v})),x);else{x.innerHTML='<p class="ok">Hoy no toca ninguna de esta unidad.</p><button>Repasar igualmente</button>';x.querySelector('button').onclick=()=>flash(shuffle(u.vocab).map(v=>({u,v})),x)}}
 if(k==='review'){if(!S.errors.length)x.innerHTML='<p class="mut">No hay errores guardados.</p>';[...S.errors].reverse().slice(0,40).forEach(e=>{const c=box(`<p>${esc(e.q)}</p><p class="s">Piensa o di la versión correcta.</p><button>Ver solución</button>`);c.querySelector('button').onclick=()=>{c.querySelector('.fb').innerHTML=`<p class="ok">${esc(e.a)}</p><p class="s">${esc(e.why)}</p><button>Ya lo domino</button>`;c.querySelector('.fb button').onclick=()=>{S.solved[ekey(e)]=Date.now();S.errors=S.errors.filter(z=>ekey(z)!==ekey(e));mark(null,true);c.remove()}}})}}
const NUM={1:'eins',2:'zwei',3:'drei',4:'vier',5:'fünf',6:'sechs',7:'sieben',8:'acht',9:'neun',10:'zehn',11:'elf',12:'zwölf',20:'zwanzig'};
const toks=s=>norm(s).split(' ').filter(Boolean).map(w=>NUM[w]||w);
const same=(a,b)=>toks(a).join(' ')===toks(b).join(' ');
// Marca en verde las palabras del modelo que aparecen, en orden, en la respuesta (LCS)
function diff(model,got){const M=model.split(/\s+/),A=M.map(w=>toks(w)[0]||''),B=toks(got),n=A.length,m=B.length,L=Array.from({length:n+1},()=>Array(m+1).fill(0));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=A[i]===B[j]?1+L[i+1][j+1]:Math.max(L[i+1][j],L[i][j+1]);
 let j=0;return M.map((w,i)=>{if(!A[i])return esc(w);while(j<m&&A[i]!==B[j]&&L[i][j+1]===L[i][j])j++;const ok=j<m&&A[i]===B[j];if(ok)j++;return`<span class="${ok?'ok':'no'}">${esc(w)}</span>`}).join(' ')}

V.escribir=()=>{const u=cur();main.innerHTML=`<h1>Escribir</h1>${picker()}<select id="ta">${u.write.map(([l,t],i)=>`<option value="${i}">Tarea ${i+1}: ${esc(t.slice(0,42))}…</option>`).join('')}<option value="libre">Tema libre</option></select><div class="card ${cls(u.lvl)}" id="task"></div><textarea rows="9" id="tx" placeholder="Schreib hier…"></textarea><p class="s" id="n"></p><button id="mc">🎤 Dictar</button><button class="pri" id="go">Corregir con Gemini</button><div id="r"></div><details class="card"><summary>Mis textos (${S.texts.length})</summary>${[...S.texts].reverse().slice(0,30).map(t=>`<details><summary class="s">${esc(t.d)} · ${esc(t.t.slice(0,40))}…</summary><p>${esc(t.t)}</p>${t.c?`<p class="ok">${esc(t.c)}</p>`:''}</details>`).join('')}</details>`;bindPick(V.escribir);
 const s=$('#ta'),a=$('#tx'),b=$('#go'),task=()=>s.value==='libre'?'Tema libre: escribe sobre lo que quieras.':u.write[s.value][1],key=()=>s.value==='libre'?'libre':pre(u)+s.value;
 const count=()=>$('#n').textContent=(a.value.trim()?a.value.trim().split(/\s+/).length:0)+' palabras',upd=()=>{$('#task').textContent=task();a.value=(S.drafts[key()]||[''])[0];count()};
 s.onchange=upd;a.oninput=()=>{S.drafts[key()]=[a.value,Date.now()];save();count()};upd();$('#mc').onclick=e=>mic(a,e.target);
 b.onclick=()=>{if(!a.value.trim())return;run(b,$('#r'),async()=>{const t=a.value,r=await ask(`Tarea: ${task()}\nMi texto:\n${t}\nJSON: {${CORR}, "nota": valoración breve en español incluyendo si cumplo la tarea, "frases":[3 frases alemanas útiles para mejorarlo]}`);S.texts.push({id:Date.now()+'-'+Math.random().toString(36).slice(2,7),d:day(),t,c:r.corregido||''});showCorr($('#r'),r)})}};

let chat=[],scene=0,cu='';
V.hablar=()=>{const u=cur();if(cu!==u.id){cu=u.id;scene=0;chat=[]}const T=[...u.talk,['Tema libre','Eres un amigo alemán. Conversamos de cualquier tema.','Hey! Schön, dich zu sehen. Worüber möchtest du heute sprechen?']];
 main.innerHTML=`<h1>Hablar</h1>${picker()}<select id="sc">${T.map(([n],i)=>`<option value="${i}">${n}</option>`).join('')}</select><p class="s">Toca una burbuja para oírla.</p><div id="c"></div><textarea rows="2" id="tx" placeholder="Antworte auf Deutsch…"></textarea><button id="m">🎤 Hablar</button><button class="pri" id="go">Enviar</button><button id="id">Dame una idea</button><div id="r"></div>`;bindPick(V.hablar);
 const s=$('#sc'),c=$('#c'),a=$('#tx');s.value=scene;
 const bubble=(t,me)=>{const d=el(`<div class="msg ${me?'me':''}">${esc(t)}</div>`);if(!me)d.onclick=()=>say(t);c.append(d)},draw=()=>{c.innerHTML='';bubble(T[scene][2]);chat.forEach(m=>bubble(m.t,m.me))};
 s.onchange=()=>{scene=+s.value;chat=[];$('#r').innerHTML='';draw()};draw();$('#m').onclick=()=>mic(a,$('#m'));
 $('#id').onclick=e=>run(e.target,$('#r'),async()=>{const r=await ask(`Situación: ${T[scene][1]} Última frase: "${(chat.at(-1)||{t:T[scene][2]}).t}". Dame 3 respuestas posibles cortas. JSON: {"ideas":[{"de","es"}]}`);$('#r').innerHTML=(r.ideas||[]).map(i=>`<div class="card"><b>${esc(i.de)}</b><p class="s">${esc(i.es)}</p></div>`).join('')});
 $('#go').onclick=()=>{const t=a.value.trim();if(!t)return;const b=$('#go'),mine=chat;run(b,$('#r'),async()=>{
  const hist=[{role:'user',parts:[{text:'(Empieza la conversación)'}]},{role:'model',parts:[{text:T[scene][2]}]},...chat.slice(-16).map(m=>({role:m.me?'user':'model',parts:[{text:m.t}]})),{role:'user',parts:[{text:t}]}];
  const r=await gemini(`${tutor()}\nJuego de rol: ${T[scene][1]} Responde en alemán del nivel de la unidad con 1-3 frases y haz avanzar la conversación. Corrige solo mi último mensaje (puede venir de dictado: ignora puntuación y mayúsculas). JSON: {"respuesta": tu réplica en alemán, ${CORR}}`,hist);
  if(mine!==chat||!$('#c'))return;chat.push({t,me:true},{t:r.respuesta});a.value='';draw();showCorr($('#r'),r);say(r.respuesta)})}};

V.ajustes=()=>{main.innerHTML=`<h1>Ajustes</h1><div class="card"><b>Clave de Gemini</b><p class="s">Se guarda solo en este dispositivo. No la escribas en GitHub ni en un chat.</p><input type="password" id="k" autocomplete="off" value="${esc(cfg('key'))}"><input id="mo" placeholder="Modelo: gemini-3.8-flash" value="${esc(cfg('model'))}"><button class="pri" id="sv">Guardar y probar</button><a class="btn" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Crear clave</a><div id="r"></div></div>
 <div class="card"><b>Progreso en GitHub</b><p class="s" id="sy">${syncText()}</p><p class="s">Repositorio privado y token de acceso, una vez por dispositivo.</p><input id="rp" value="${esc(repo())}"><input type="password" id="gt" autocomplete="off" placeholder="Token de GitHub" value="${esc(cfg('gh'))}"><button class="pri" id="gs">Conectar</button><a class="btn" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Crear token</a></div>
 <div class="card"><b>Copia de tu progreso</b><p><button id="ex">Exportar</button><button id="im">Importar</button></p><input type="file" id="f" accept=".json" hidden></div>`;
 $('#sv').onclick=()=>{setCfg('key',$('#k').value.trim());setCfg('model',$('#mo').value.trim());run($('#sv'),$('#r'),async()=>{await gemini('Responde JSON.',[{role:'user',parts:[{text:'{"ok":true}'}]}]);$('#r').innerHTML='<p class="ok">Conexión correcta.</p>'})};
 $('#gs').onclick=async()=>{setCfg('repo',$('#rp').value.trim());setCfg('gh',$('#gt').value.trim());setCfg('repoOk','');if(busy)await busy;ver++;if(cfg('gh'))syncNow();else{hold();setSync('off')}};
 $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='deutsch-progreso.json';a.click()};
 $('#im').onclick=()=>$('#f').click();$('#f').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.errors)||!Array.isArray(j.days))throw 0;S=merge(S,migrate(j));save();alert('Progreso importado.')}catch(_){alert('Archivo no válido.')}}};

const TABS={inicio:'🏠 Inicio',gramatica:'📘 Gramática',ejercicios:'✏️ Ejercicios',escribir:'📝 Escribir',hablar:'💬 Hablar',ajustes:'⚙️ Ajustes'};
function go(t){tab=t;home='';$('nav').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));V[t]();scrollTo(0,0)}
for(const[k,v]of Object.entries(TABS)){const b=el(`<button data-t="${k}">${v.replace(' ','<br>')}</button>`);b.onclick=()=>go(k);$('nav').append(b)}
go('inicio');
syncNow();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
