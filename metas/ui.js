// Piezas de interfaz: hojas, desplegables, calendario y gestos. Las usa app.js.
const wideUI=()=>vw()>=760,buzz=()=>{try{navigator.vibrate?.(8)}catch(e){}};
/* Hoja: sube desde abajo en el celular; en pantallas grandes es una ventana o un panel junto a su botón */
function sheet(id,title,html,o={}){$('#'+id)?.remove();if(id!=='pk')$('#toast')?.remove();
 document.body.insertAdjacentHTML('beforeend',`<div id="${id}" class="ov ${o.pos?'pop '+o.pos:''}"><div class="sh" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="shh"><i class="gr"></i>${o.back?`<button type="button" class="ico" data-x aria-label="Volver">${I('arrow-left')}</button>`:''}<h2>${esc(title)}</h2>${o.back?'':`<button type="button" class="ico" data-x aria-label="Cerrar">${I('x')}</button>`}</div>${html}</div></div>`);
 const el=$('#'+id),sh=el.firstElementChild;if(o.at&&wideUI()){const z=zoom()/100,r=o.at.getBoundingClientRect(),w=Math.max(260,r.width/z),h=Math.min(380,sh.offsetHeight),H=innerHeight/z,b=r.bottom/z;sh.style.cssText=`left:${Math.max(12,Math.min(r.left/z,innerWidth/z-w-12))}px;width:${w}px;top:${b+h+18>H&&r.top/z>h+18?r.top/z-h-6:Math.max(12,Math.min(b+6,H-h-12))}px;max-height:380px`}
 el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-x]'))ask(id)});dragSheet(id,sh);tr(el);hist();return el}
function shut(id){const el=$('#'+id);if(!el)return;el.removeAttribute('id');el.inert=true;el.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));el.classList.add('out');setTimeout(()=>el.remove(),180);if(id==='pk')$('#dlg')?.classList.remove('bh');if(id==='apps')document.querySelectorAll('[data-a=apps]').forEach(b=>b.setAttribute('aria-expanded',false));hist()}
const topSheet=()=>['pk','dlg','apps','quick','mas','pej','vista','zb'].find(i=>$('#'+i));
/* Cerrar sin guardar: si ya escribiste algo, pregunta dentro de la misma hoja */
function ask(id){if(id!=='dlg')return shut(id);if(!F?.dirty)return close();if($('#dsc'))return;$('#dlg form').insertAdjacentHTML('beforeend',`<div id="dsc" role="alert"><b>Tienes cambios sin guardar</b><div class="act"><button type="button" class="bad" data-a="close">Descartar</button><button type="button" data-a="keep">Seguir editando</button></div></div>`);tr($('#dsc'));$('#dsc').scrollIntoView({block:'end'});$('#dsc [data-a=keep]').focus()}

/* El botón Atrás del celular cierra la hoja abierta */
let hT=0,skip=false;
function hist(){document.documentElement.classList.toggle('lock',!!$('#dlg')||!!topSheet()&&!wideUI());if(!WEB)return;clearTimeout(hT);hT=setTimeout(()=>{const o=!!topSheet(),s=!!history.state?.sh;if(o&&!s)history.pushState({sh:1},'');else if(!o&&s){skip=true;history.back()}},60)}
addEventListener('popstate',()=>{if(skip){skip=false;return}const t=topSheet();if(t){ask(t);hist()}});

/* Arrastrar hacia abajo para cerrar */
function dragSheet(id,sh){if(id==='apps')return;let y0=null,x0,t0,d=0,on=false;
 sh.addEventListener('touchstart',e=>{if(wideUI()||e.touches.length>1||e.target.closest('input[type=range]'))return;const free=e.target.closest('.shh')||sh.scrollTop<=0;if(!free)return;y0=e.touches[0].clientY;x0=e.touches[0].clientX;t0=Date.now();d=0;on=false},{passive:true});
 sh.addEventListener('touchmove',e=>{if(y0===null)return;const y=e.touches[0].clientY-y0,x=e.touches[0].clientX-x0;if(!on){if(y<-6||Math.abs(x)>Math.abs(y)+6){y0=null;return}if(y<8)return;on=true;sh.style.transition='none';sh.style.animation='none'}d=Math.max(0,y-8);if(e.cancelable)e.preventDefault();sh.style.transform=`translateY(${d}px)`},{passive:false});
 const end=()=>{if(y0===null)return;y0=null;if(!on)return;sh.style.transition='';if(d>120||d>40&&d/(Date.now()-t0)>.5){if(id==='dlg'&&F?.dirty)sh.style.transform='';else{sh.style.transform='translateY(100%)';buzz()}ask(id)}else sh.style.transform=''};
 sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end)}

/* Deslizar una fila a la izquierda para borrarla (se puede deshacer) */
let sw=null;
document.addEventListener('touchstart',e=>{const r=e.target.closest('#main .row'),b=r&&r.querySelector('.ed');sw=e.touches.length===1&&b?{r,b,x:e.touches[0].clientX,y:e.touches[0].clientY,d:0}:e.target.closest('#side,#scrim')?{m:1,x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
document.addEventListener('touchmove',e=>{if(!sw)return;const x=e.touches[0].clientX-sw.x,y=e.touches[0].clientY-sw.y;if(sw.m){if(x<-60&&Math.abs(y)<40){document.body.classList.remove('open');sw=null}return}
 if(!sw.on){if(Math.abs(y)>10){sw=null;return}if(x>-12)return;sw.on=true;sw.r.classList.add('swi');sw.r.insertAdjacentHTML('beforeend',`<span class="swb">${I('trash-2')}<span>${T1('Borrar')}</span></span>`)}
 if(e.cancelable)e.preventDefault();sw.d=Math.min(0,x);sw.r.style.transform=`translateX(${sw.d}px)`;const g=sw.d<-110;if(g!==sw.g){sw.g=g;sw.r.classList.toggle('go',g);if(g)buzz()}},{passive:false});
const swEnd=()=>{const s=sw;sw=null;if(!s?.on)return;noClick=Date.now();if(s.g){s.r.style.transform='translateX(-110%)';setTimeout(()=>A.rm(s.b.dataset.a,s.b.dataset.v),140)}else{s.r.style.transform='';setTimeout(()=>{s.r.classList.remove('swi','go');s.r.querySelector('.swb')?.remove()},180)}};
document.addEventListener('touchend',swEnd);document.addEventListener('touchcancel',swEnd);
let noClick=0;
document.addEventListener('click',e=>{const r=e.target.closest('#main .row');if(r&&Date.now()-noClick>400&&!e.target.closest('button,a,input,label'))r.querySelector('.ed')?.click()});

/* Desplegables y fechas propios, sobre los controles reales */
const CI={Comida:'utensils',Transporte:'bus',Hogar:'house',Salud:'heart-pulse','Educación':'graduation-cap',Ocio:'party-popper',Ropa:'shirt','Tecnología':'laptop',Deudas:'credit-card',Otros:'ellipsis'};
const av=(i,c)=>`<span class="av" style="--c:${c||'var(--acc)'}">${I(i)}</span>`,avCat=c=>av(CI[c]||'ellipsis',CC[c]);
function dress(root){root.querySelectorAll('select:not(.nat),input[type=date]:not(.nat)').forEach(e=>{const dt=e.tagName==='INPUT',b=document.createElement('button'),L=e.closest('label'),nm=(e.getAttribute('aria-label')||L?.firstChild?.nodeValue||'').trim();
 e.classList.add('nat');b.type='button';b.className='fld'+(e.classList.contains('w')?' w':'');b.setAttribute('aria-haspopup','dialog');
 const up=()=>{const o=e.selectedOptions?.[0],t=dt?(e.value?P(e.value).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short',...(e.value.slice(0,4)===hoy().slice(0,4)?{}:{year:'numeric'})}):T1('Elegir')):o?o.textContent:T1('Elegir');b.innerHTML=(!dt&&e.dataset.ic&&CI[e.value]?avCat(e.value):'')+`<span class="t">${esc(t)}</span>${I(dt?'calendar-days':'chevron-down')}`;b.setAttribute('aria-label',(nm?nm+': ':'')+t)};
 up();e.addEventListener('change',up);if(!dt)new MutationObserver(up).observe(e,{childList:true,subtree:true,characterData:true});e.after(b);
 const go=ev=>{ev.preventDefault();ev.stopPropagation();dt?pickDate(e,b,nm):pick(e,b,nm)};b.addEventListener('click',go);if(L)L.addEventListener('click',go)})}
const setVal=(e,v)=>{const c=e.value!==v;e.value=v;buzz();shut('pk');const b=e.nextElementSibling;if(c){e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}if(b?.isConnected)b.focus({preventScroll:true})};
const behind=()=>{if(!wideUI())$('#dlg')?.classList.add('bh')};
function pick(e,b,nm){const os=[...e.options],li=q=>os.filter(o=>!q||nz(o.textContent).includes(nz(q))).map(o=>`<button type="button" class="op ${o.value===e.value?'on':''}" role="option" aria-selected="${o.value===e.value}" data-o="${esc(o.value)}">${e.dataset.ic&&CI[o.value]?avCat(o.value):o.value==='+'?av('plus'):o.value==='-'?av('minus','#8d918f'):''}<span class="t">${esc(o.textContent)}</span>${o.value===e.value?I('check'):''}</button>`).join('')||'<p class="s" style="padding:12px">Nada coincide.</p>';
 const k=sheet('pk',nm||'Elegir',`${os.length>9?`<input id="pq" class="srch" placeholder="Buscar" aria-label="Buscar" autocomplete="off">`:''}<div class="ops" role="listbox">${li('')}</div>`,{at:b,pos:'at',back:!!$('#dlg')&&!wideUI()});behind();
 k.addEventListener('click',ev=>{const o=ev.target.closest('[data-o]');if(o)setVal(e,o.dataset.o)});$('#pq')?.addEventListener('input',ev=>{k.querySelector('.ops').innerHTML=li(ev.target.value)});
 k.addEventListener('keydown',ev=>{const f=[...k.querySelectorAll('.op')],i=f.indexOf(document.activeElement);if(ev.key==='ArrowDown'){ev.preventDefault();(f[i+1]||f[0])?.focus()}else if(ev.key==='ArrowUp'){ev.preventDefault();(f[i-1]||f.at(-1))?.focus()}else if(ev.key==='Enter'&&ev.target.id==='pq'){ev.preventDefault();f[0]?.click()}});
 const on=k.querySelector('.op.on');on?.scrollIntoView({block:'nearest'});(wideUI()&&$('#pq')||on||k.querySelector('.op'))?.focus({preventScroll:true})}
function pickDate(e,b,nm){let c=P(e.value||hoy());c.setDate(1);const mx=e.max||'',fut=!mx&&e.value>hoy(),chips=fut?[['En 1 semana',D(7)],['En 1 mes',D(30)],['En 3 meses',D(91)]]:[['Hoy',D(0)],['Ayer',D(-1)],['Anteayer',D(-2)]];
 const k=sheet('pk',nm||'Fecha',`<div class="chs">${chips.map(([t,v])=>`<button type="button" data-d="${v}" aria-pressed="${v===e.value}">${t}</button>`).join('')}</div><div class="cal"></div>`,{at:b,pos:'at',back:!!$('#dlg')&&!wideUI()});behind();
 const paint=()=>{const y=c.getFullYear(),m=c.getMonth(),n=new Date(y,m+1,0).getDate(),s=(c.getDay()+6)%7,t=c.toLocaleDateString(LOC(),{month:'long',year:'numeric'});const q=k.querySelector('.cal');q.innerHTML=`<div class="nv"><button type="button" class="ico" data-n="-1" aria-label="Anterior">${I('chevron-left')}</button><b>${t}</b><button type="button" class="ico" data-n="1" aria-label="Siguiente" ${mx&&iso(new Date(y,m+1,1,12))>mx?'disabled':''}>${I('chevron-right')}</button></div><div class="cg">${WD.map(d=>`<span>${T1(d).slice(0,2)}</span>`).join('')}${'<i></i>'.repeat(s)}${Array.from({length:n},(_,i)=>{const v=iso(new Date(y,m,i+1,12));return`<button type="button" data-d="${v}" class="${v===hoy()?'hy':''}" aria-pressed="${v===e.value}" ${mx&&v>mx?'disabled':''}>${i+1}</button>`}).join('')}</div>`;tr(q)};paint();
 k.addEventListener('click',ev=>{const d=ev.target.closest('[data-d]'),n=ev.target.closest('[data-n]');if(d)setVal(e,d.dataset.d);else if(n){c.setMonth(c.getMonth()+ +n.dataset.n);paint()}});k.querySelector('[data-d]').focus({preventScroll:true})}
/* Más y menos en los campos de número */
document.addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;e.preventDefault();const i=b.parentElement.querySelector('input'),v=Math.max(0,r2((num(i.value||'0')||0)+ +b.dataset.st));i.value=String(v).replace('.',',');buzz();i.dispatchEvent(new Event('input',{bubbles:true}))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-col]');if(!b)return;const w=b.closest('.colr');w.querySelector('input').value=b.dataset.col;w.querySelectorAll('[data-col]').forEach(x=>x.setAttribute('aria-pressed',x===b));if(F)F.dirty=1});
document.addEventListener('change',async e=>{const l=e.target.closest('.file');if(!l||!e.target.files[0])return;const u=await img(e.target.files[0],300);if(u){l.querySelector('.fp').innerHTML=`<img src="${u}" alt="">`;l.querySelector('.t').textContent=T1('Foto elegida')}});
const COLS=['#d8d5cc','#b7a58a','#8a8d90','#55585c','#2f3134','#3f4f6d','#5f7ea8','#9db6cf','#5f8f8b','#6d8a70','#a3894f','#c98f5a','#a8706a','#8b3f45','#7a5a42','#8d77a8','#c792a4'];
