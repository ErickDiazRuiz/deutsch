const $=s=>document.querySelector(s), main=$('#main');
const el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=(d=new Date())=>d.toLocaleDateString('sv');
function mark(id,ok,err){if(!S.days.includes(day()))S.days.push(day());
 if(id)S.done[id]=[ok?1:0,Date.now()];
 if(!ok&&err){S.errors=S.errors.filter(e=>ekey(e)!==ekey(err));S.errors.push({...err,t:Date.now()})}save()}
function streak(){let n=0,d=new Date();if(!S.days.includes(day(d)))d.setDate(d.getDate()-1);while(S.days.includes(day(d))){n++;d.setDate(d.getDate()-1)}return n}
const norm=s=>s.toLowerCase().replace(/[.,!?;:]/g,'').replace(/\s+/g,' ').trim();

/* voz */
function say(t,rate=.95){if(!window.speechSynthesis)return alert('Este navegador no puede leer en voz alta.');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=rate;speechSynthesis.speak(u)}
function mic(target,btn){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return alert('El dictado no está disponible en este navegador. Prueba Chrome, o usa el micrófono del teclado.');
 const r=new R();r.lang='de-DE';btn.textContent='● Escuchando…';btn.disabled=true;
 r.onresult=e=>{target.value=(target.value+' '+e.results[0][0].transcript).trim()};
 r.onerror=e=>alert('Micrófono: '+e.error);r.onend=()=>{btn.textContent='🎤 Hablar';btn.disabled=false};r.start()}

/* Gemini */
async function gemini(system,contents){const key=cfg('key');if(!key)throw new Error('Falta tu clave. Ponla en Ajustes.');
 const models=[cfg('model')||'gemini-3.8-flash','gemini-3.5-flash-lite'];let last;
 for(const m of [...new Set(models)]){
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},
   body:JSON.stringify({system_instruction:{parts:[{text:system}]},contents,generationConfig:{responseMimeType:'application/json'}})});
  const j=await r.json().catch(()=>({}));
  if(r.ok){const t=(j.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('');return JSON.parse(t.replace(/^```(json)?|```$/g,''))}
  last=new Error(`Gemini ${r.status}: ${j.error?.message||'error'}`);if(![404,429,500,503].includes(r.status))break}
 throw last}
const TUTOR=`Eres profesor de alemán (nivel B1) de un hispanohablante. Explicas en español, breve. Vigila: inversión tras dann/zuerst/danach/also, mayúscula de sustantivos, wenn/als, pronombres reflexivos, auxiliar del Perfekt, declinación de adjetivos, género, negación omitida, posición del verbo.`;
const CORR=`"corregido": texto completo corregido en alemán, "errores": [{"original","correccion","tipo","regla"}] (vacío si no hay errores reales)`;
function showCorr(box,r){const e=r.errores||[];box.innerHTML=`<div class="card b1">${r.nota?`<p><b>${esc(r.nota)}</b></p>`:''}<p>${esc(r.corregido)}</p><button data-say>🔊 Escuchar</button>
 ${e.length?e.map(x=>`<div class="card"><p class="no">${esc(x.original)}</p><p class="ok">${esc(x.correccion)}</p><p class="s">${esc(x.tipo)}: ${esc(x.regla)}</p></div>`).join(''):'<p class="ok">Sin errores.</p>'}
 ${r.frases?.length?`<h2>Frases útiles</h2>${r.frases.map(f=>`<p>• ${esc(f)}</p>`).join('')}`:''}</div>`;
 box.querySelector('[data-say]').onclick=()=>say(r.corregido);
 e.forEach(x=>mark(null,false,{q:x.original,a:x.correccion,why:x.regla}));mark(null,true)}
async function run(btn,box,fn){btn.disabled=true;box.innerHTML='<p class="mut">Corrigiendo…</p>';try{await fn()}catch(e){box.innerHTML=`<p class="no">${esc(e.message)}</p>`}btn.disabled=false}

/* vistas */
const idOf=(k,i)=>k==='gap'&&i>=CH1.gap.length?'ia:'+S.extra[i-CH1.gap.length][1]:k+i;
const items=()=>({choice:CH1.choice,gap:[...CH1.gap,...S.extra],order:CH1.order,trans:CH1.trans});
function stats(){const all=items();let t=0,o=0,d=0;const per={};for(const k in all){let ok=0;all[k].forEach((_,i)=>{const v=S.done[idOf(k,i)];if(v)d++;if(v&&v[0])ok++});per[k]=[ok,all[k].length];t+=all[k].length;o+=ok}return{t,o,d,per}}
const V={};
const syncText=()=>({off:'○ Sin conectar a GitHub: el progreso está solo en este dispositivo (Ajustes).',pending:'◌ Cambios por subir…',busy:'◌ Sincronizando…',ok:'● Guardado en GitHub',error:'▲ '+esc(sync.msg)})[sync.state];
let tab='inicio';onSync=()=>{if(tab==='inicio'&&sync.state==='ok')V.inicio();else{const e=$('#sy');if(e)e.innerHTML=syncText()}};
V.inicio=()=>{const s=stats(),p=Math.round(100*s.o/s.t),n={choice:'Elegir',gap:'Completar',order:'Ordenar',trans:'Traducir'};
 main.innerHTML=`<h1>Deutsch · Ruta B1</h1><p class="s" id="sy">${syncText()}</p>
 <div class="card b1"><b>Kapitel 1 · Gute Reise!</b><div class="bar"><i style="width:${p}%"></i></div><p class="s">${p}% dominado · ${s.o} de ${s.t} ejercicios</p></div>
 <div class="card"><p>🔥 Racha: <b>${streak()}</b> día(s)</p><p>📝 Textos corregidos: <b>${S.texts.length}</b></p><p>📕 Errores por repasar: <b>${S.errors.length}</b></p>
 ${Object.entries(s.per).map(([k,[a,b]])=>`<p class="s">${n[k]}: ${a}/${b}</p><div class="bar"><i style="width:${100*a/b}%"></i></div>`).join('')}</div>
 <p><span class="tag a2">● Base A2</span><span class="tag b1">● B1</span><span class="tag plus">● Avanzado</span></p>
 <div class="card"><b>Para escuchar más</b><p><a class="btn" href="https://learngerman.dw.com/de/nicos-weg/c-36519687" target="_blank" rel="noopener">DW Nicos Weg (A1–B1)</a></p></div>
 <p class="s">Capítulos 2–12: pendientes.</p>`};
V.gramatica=()=>{main.innerHTML='<h1>Gramática</h1><p class="s">El recuadro dorado marca el verbo conjugado.</p>'+CH1.grammar.map(g=>`<details class="card ${g.lvl}"><summary><span class="tag ${g.lvl}">${g.lvl==='plus'?'B1+':g.lvl.toUpperCase()}</span>${g.t}</summary>${g.h}${(g.ex||[]).map(r=>`<div class="row">${r.filter(c=>c!=='.').map(c=>`<span>${c}</span>`).join('')}</div>`).join('')}${g.n?`<p class="s">${g.n}</p>`:''}</details>`).join('')
 +'<h1>Wortschatz</h1><p class="s">Toca para escuchar.</p>'+CH1.vocab.map(([d,e])=>`<button data-w="${esc(d)}">${d} <span class="mut">· ${e}</span></button>`).join('');
 main.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>say(b.dataset.w.split(',')[0]))};

V.ejercicios=()=>{main.innerHTML=`<h1>Ejercicios</h1><button data-k="choice">Elegir</button><button data-k="gap">Completar</button><button data-k="order">Ordenar</button><button data-k="trans">Traducir</button><button data-k="listen">Dictado</button><button data-k="sound">Pronunciación</button><button data-k="review" class="pri">Repasar errores (${S.errors.length})</button><div id="x"></div>`;
 main.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>EX(b.dataset.k));EX('choice')};
function EX(k){const x=$('#x');x.innerHTML='';
 const card=h=>{const c=el(`<div class="card b1">${h}<div class="fb"></div></div>`);x.append(c);return c};
 const fb=(c,ok,txt)=>c.querySelector('.fb').innerHTML=`<p class="${ok?'ok':'no'}">${ok?'✔ Correcto. ':'✘ '}${txt}</p>`;
 if(k==='choice')CH1.choice.forEach(([t,q,a,w,why],i)=>{const o=[a,...w].sort(()=>Math.random()-.5);const c=card(`<p>${q}</p>${o.map(v=>`<button>${v}</button>`).join('')}`);
  c.querySelectorAll('button').forEach(b=>b.onclick=()=>{const ok=b.textContent===a;mark('choice'+i,ok,{q,a,why});fb(c,ok,why)})});
 if(k==='gap'){items().gap.forEach(([t,q,a,h],i)=>{const c=card(`<p>${esc(q)}</p><p class="s">${esc(h)}</p><input autocomplete="off" autocapitalize="off"><button>Comprobar</button>`);
   c.querySelector('button').onclick=()=>{const v=c.querySelector('input').value;if(!v.trim())return;const ok=a.some(z=>norm(z)===norm(v));mark(idOf('gap',i),ok,{q,a:a[0],why:h});fb(c,ok,ok?'':'Solución: '+esc(a[0]))}});
  const g=el('<div><button class="pri">＋ 5 ejercicios nuevos con Gemini</button><div></div></div>');x.append(g);const b=g.firstChild;
  b.onclick=()=>run(b,g.lastChild,async()=>{const r=await gemini(TUTOR,[{role:'user',parts:[{text:`Crea 5 ejercicios NUEVOS de completar sobre viajes: weil/da, obwohl/trotzdem, Infinitiv con zu, inversión. Cada uno con un solo hueco ___ y solución inequívoca (verbo entre paréntesis). JSON: {"items":[{"frase","respuestas":[],"pista"}]}`}]}]);
   const n=(r.items||[]).filter(i=>i.frase?.includes('___')&&i.respuestas?.length);S.extra.push(...n.map(i=>['ia',i.frase,i.respuestas,i.pista||'']));save();EX('gap')})}
 if(k==='order')CH1.order.forEach(([t,es,sol],i)=>{const words=sol[0].split(' ').sort(()=>Math.random()-.5);const c=card(`<p>${es}</p><div class="msg line">&nbsp;</div><div class="pool">${words.map(w=>`<button>${w}</button>`).join('')}</div><button class="pri chk">Comprobar</button><button class="clr">Borrar</button>`);
  let got=[];const line=c.querySelector('.line');c.querySelectorAll('.pool button').forEach(b=>b.onclick=()=>{got.push(b.textContent);b.disabled=true;line.textContent=got.join(' ')});
  c.querySelector('.clr').onclick=()=>{got=[];line.innerHTML='&nbsp;';c.querySelectorAll('.pool button').forEach(b=>b.disabled=false)};
  c.querySelector('.chk').onclick=()=>{if(got.length<words.length)return fb(c,false,'Usa todas las palabras.');const ok=sol.some(s=>norm(s)===norm(got.join(' ')));mark('order'+i,ok,{q:es,a:sol[0],why:'Orden de palabras'});fb(c,ok,ok?'':'Una solución: '+sol[0])}});
 if(k==='trans')CH1.trans.forEach(([t,es,m],i)=>{const c=card(`<p>${es}</p><textarea rows="2"></textarea><button class="pri">Corregir</button>`);const b=c.querySelector('button'),f=c.querySelector('.fb');
  b.onclick=()=>{const v=c.querySelector('textarea').value.trim();if(!v)return;
   if(norm(v)===norm(m)){mark('trans'+i,true);return fb(c,true,'')}
   if(!cfg('key')){f.innerHTML=`<p>Modelo (puede haber otras correctas): <b>${m}</b></p><button>La mía está bien</button><button>Me equivoqué</button>`;const [y,n]=f.querySelectorAll('button');y.onclick=()=>{mark('trans'+i,true);fb(c,true,'')};n.onclick=()=>{mark('trans'+i,false,{q:es,a:m,why:'Traducción'});fb(c,false,m)};return}
   run(b,f,async()=>{const r=await gemini(TUTOR,[{role:'user',parts:[{text:`Traducir: "${es}". Modelo: "${m}". Mi respuesta: "${v}". Acepta variantes correctas. JSON: {${CORR}}`}]}]);showCorr(f,r);mark('trans'+i,!(r.errores||[]).length)})}});
 if(k==='listen')CH1.listen.forEach((t,i)=>{const c=card(`<p>Anuncio ${i+1}: escucha y escribe.</p><button>🔊 Normal</button><button>🐢 Lento</button><textarea rows="2"></textarea><button class="pri">Comprobar</button>`);const [a,s,o]=c.querySelectorAll('button');a.onclick=()=>say(t);s.onclick=()=>say(t,.65);
  o.onclick=()=>{const v=c.querySelector('textarea').value;if(!v.trim())return;const num={'3':'drei','7':'sieben','20':'zwanzig'};const fix=z=>norm(z).replace(/\b(3|7|20)\b/g,d=>num[d]);const ok=fix(v)===fix(t);mark(null,ok,{q:'Dictado',a:t,why:'Comprensión auditiva'});fb(c,ok,ok?'':t)}});
 if(k==='sound')CH1.sounds.forEach(([s,w])=>{const c=card(`<p><b>${s}</b>: ${w}</p><button>🔊 Escuchar</button><button>🎤 Hablar</button><input placeholder="Lo que el teléfono entendió">`);const [a,m]=c.querySelectorAll('button');a.onclick=()=>say(w,.75);m.onclick=()=>mic(c.querySelector('input'),m)});
 if(k==='review'){if(!S.errors.length)x.innerHTML='<p class="mut">No hay errores guardados.</p>';S.errors.forEach(e=>{const c=card(`<p>${esc(e.q)}</p><p class="s">Piensa o di la versión correcta.</p><button>Ver solución</button>`);c.querySelector('button').onclick=()=>{c.querySelector('.fb').innerHTML=`<p class="ok">${esc(e.a)}</p><p class="s">${esc(e.why)}</p><button>Ya lo domino</button>`;c.querySelector('.fb button').onclick=()=>{S.solved[ekey(e)]=Date.now();S.errors=S.errors.filter(z=>ekey(z)!==ekey(e));mark(null,true);c.remove()}}})}}

V.escribir=()=>{main.innerHTML=`<h1>Escribir</h1><select>${CH1.write.map(([l,t],i)=>`<option value="${i}">${l==='plus'?'B1+':l.toUpperCase()} · ${t.slice(0,45)}…</option>`).join('')}</select><div class="card b1" id="task"></div><textarea rows="9" placeholder="Schreib hier…"></textarea><p class="s" id="n">0 palabras</p><button class="pri">Corregir con Gemini</button><div id="r"></div>`;
 const s=$('select'),a=$('textarea'),b=$('.pri');const upd=()=>{$('#task').textContent=CH1.write[s.value][1];a.value=(S.drafts[s.value]||[''])[0];count()};const count=()=>$('#n').textContent=(a.value.trim()?a.value.trim().split(/\s+/).length:0)+' palabras';
 s.onchange=upd;a.oninput=()=>{S.drafts[s.value]=[a.value,Date.now()];save();count()};upd();
 b.onclick=()=>{if(!a.value.trim())return;run(b,$('#r'),async()=>{const r=await gemini(TUTOR,[{role:'user',parts:[{text:`Tarea: ${CH1.write[s.value][1]}\nMi texto:\n${a.value}\nJSON: {${CORR}, "nota": valoración breve en español incluyendo si cumplo la tarea, "frases":[3 frases alemanas útiles para mejorarlo]}`}]}]);S.texts.push({id:Date.now()+'-'+Math.random().toString(36).slice(2,7),d:day(),t:a.value,c:r.corregido||''});showCorr($('#r'),r)})}};

let chat=[],scene=0;
V.hablar=()=>{main.innerHTML=`<h1>Conversar</h1><select>${CH1.talk.map(([n],i)=>`<option value="${i}">${n}</option>`).join('')}</select><div id="c"></div><textarea rows="2" placeholder="Antworte auf Deutsch…"></textarea><button id="m">🎤 Hablar</button><button class="pri" id="go">Enviar</button><div id="r"></div>`;
 const s=$('select'),c=$('#c'),a=$('textarea');s.value=scene;
 const bubble=(t,me)=>{const d=el(`<div class="msg ${me?'me':''}">${esc(t)}</div>`);if(!me)d.onclick=()=>say(t);c.append(d)};
 const draw=()=>{c.innerHTML='';bubble(CH1.talk[scene][2]);chat.forEach(m=>bubble(m.t,m.me))};
 s.onchange=()=>{scene=+s.value;chat=[];$('#r').innerHTML='';draw()};draw();
 $('#m').onclick=()=>mic(a,$('#m'));
 $('#go').onclick=()=>{const t=a.value.trim();if(!t)return;const b=$('#go');run(b,$('#r'),async()=>{
  const hist=[{role:'user',parts:[{text:'(Empieza la conversación)'}]},{role:'model',parts:[{text:CH1.talk[scene][2]}]},...chat.map(m=>({role:m.me?'user':'model',parts:[{text:m.t}]})),{role:'user',parts:[{text:t}]}];
  const r=await gemini(`${TUTOR}\nJuego de rol: ${CH1.talk[scene][1]} Responde en alemán B1 con 1-3 frases y haz avanzar la conversación. Corrige solo mi último mensaje (puede venir de dictado: ignora puntuación y mayúsculas). JSON: {"respuesta": tu réplica en alemán, ${CORR}}`,hist);
  chat.push({t,me:true},{t:r.respuesta});a.value='';draw();showCorr($('#r'),r);say(r.respuesta)})}};

V.ajustes=()=>{main.innerHTML=`<h1>Ajustes</h1><div class="card"><b>Clave de Gemini</b><p class="s">Se guarda solo en este dispositivo. No la escribas en GitHub ni en un chat.</p><input type="password" id="k" autocomplete="off" value="${esc(cfg('key'))}"><input id="mo" placeholder="Modelo: gemini-3.8-flash" value="${esc(cfg('model'))}"><button class="pri" id="sv">Guardar y probar</button><a class="btn" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Crear clave</a><div id="r"></div></div>
 <div class="card"><b>Progreso en GitHub</b><p class="s" id="sy">${syncText()}</p><p class="s">Repositorio privado y token de acceso, una vez por dispositivo.</p><input id="rp" value="${esc(repo())}"><input type="password" id="gt" autocomplete="off" placeholder="Token de GitHub" value="${esc(cfg('gh'))}"><button class="pri" id="gs">Conectar</button><a class="btn" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Crear token</a></div>
 <div class="card"><b>Copia de tu progreso</b><p><button id="ex">Exportar</button><button id="im">Importar</button></p><input type="file" id="f" accept=".json" hidden></div>`;
 $('#sv').onclick=()=>{setCfg('key',$('#k').value.trim());setCfg('model',$('#mo').value.trim());run($('#sv'),$('#r'),async()=>{await gemini('Responde JSON.',[{role:'user',parts:[{text:'{"ok":true}'}]}]);$('#r').innerHTML='<p class="ok">Conexión correcta.</p>'})};
 $('#gs').onclick=async()=>{setCfg('repo',$('#rp').value.trim());setCfg('gh',$('#gt').value.trim());setCfg('repoOk','');if(busy)await busy;ver++;if(cfg('gh'))syncNow();else{hold();setSync('off')}};
 $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='deutsch-progreso.json';a.click()};
 $('#im').onclick=()=>$('#f').click();$('#f').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.errors)||!Array.isArray(j.days))throw 0;S=merge(S,migrate(j));save();alert('Progreso importado.')}catch(_){alert('Archivo no válido.')}}};

const TABS={inicio:'🏠 Inicio',gramatica:'📘 Gramática',ejercicios:'✏️ Ejercicios',escribir:'📝 Escribir',hablar:'💬 Hablar',ajustes:'⚙️ Ajustes'};
function go(t){tab=t;$('nav').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));V[t]();scrollTo(0,0)}
for(const[k,v]of Object.entries(TABS)){const b=el(`<button data-t="${k}">${v.replace(' ','<br>')}</button>`);b.onclick=()=>go(k);$('nav').append(b)}
go('inicio');
syncNow();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
