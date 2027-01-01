// Vistas: cada lista se puede ver como lista o como cartas. La elección se guarda en tu cuenta, por página.
// l3/c3: con imágenes (lista, cartas, grandes). l2/c2: sin imágenes. La letra es la vista inicial.
const VP={'gym-ejercicios':'c3','gym-rutinas':'c3','gym-rutina':'l3','ropa-armario':'c3','comida-recetas':'c3','estudios':'c2','estudios-fechas':'l2','dinero-movimientos':'l2','dinero-fijos':'l2','dinero-deudas':'l2','dinero-futuros':'l2','peso-registros':'l2','correr-carreras':'l2','gym-historial':'l2'};
const VT={l:['list','Lista'],c:['layout-grid','Cartas'],g:['image','Grandes']},vOps=k=>VP[k][1]==='3'?['l','c','g']:['l','c'];
const view=k=>{const v=(S.app[k.split('-')[0]]?.v||{})[k];return vOps(k).includes(v)?v:VP[k][0]};
Object.assign(DX,{'Vista':'Ansicht','Cambiar vista':'Ansicht wechseln','Lista':'Liste','Cartas':'Karten','Grandes':'Groß'});
/* Botón de vista junto al título. Las páginas de filas simples pasan a cartas solo con estilo (data-v="rc") */
function vBar(k,arg){main.dataset.v='';if(!VP[k]||arg&&k==='estudios'||main.querySelector('.empty'))return;const v=view(k),rows=VP[k]==='l2';main.dataset.v=rows&&v==='c'?'rc':v;vBtn(main,k,v)}
function vBtn(o,k,v){o.querySelector('.top h1').insertAdjacentHTML('afterend',`<button class="ico vb" data-a="vista" data-v="${k}" aria-label="Cambiar vista" title="Cambiar vista" aria-haspopup="dialog">${I(VT[v][0])}</button>`)}
/* Carta con la imagen a sangre; el texto va encima, sobre un velo que oscurece solo la parte de abajo */
const iCard=(im,go,lb,o)=>`<article class="ic ${o.c||''}">${im}<${go[0]==='#'?`a href="${go}"`:`button ${go}`} class="ia" aria-label="${esc(lb)}"></${go[0]==='#'?'a':'button'}>${o.tag?`<span class="it">${o.tag}</span>`:''}<div class="io"><b>${esc(lb)}</b>${o.s?`<span class="s">${o.s}</span>`:''}${o.n?`<span class="num">${o.n}</span>`:''}${o.b?`<div class="ib">${o.b}</div>`:''}</div></article>`;
const iGrid=(v,h)=>`<div class="ig ${v==='g'?'xl':''}">${h}</div>`;
const VA={vista(k){const b=$(`.vb[data-v="${k}"]`);sheet('vista','Vista',`<div class="ops">${vOps(k).map(v=>`<button class="op ${view(k)===v?'on':''}" data-a="vSet" data-v="${k}|${v}" aria-pressed="${view(k)===v}">${I(VT[v][0])}<span class="t">${VT[v][1]}</span>${view(k)===v?I('check'):''}</button>`).join('')}</div>`,{pos:'tr'});const z=zoom()/100,r=b.getBoundingClientRect(),s=$('#vista .sh');s.style.top=r.bottom/z+6+'px';s.style.right='auto';s.style.left=Math.max(8,Math.min(r.right/z-220,innerWidth/z-228))+'px'},
 vSet(x){const[k,v]=x.split('|'),a=k.split('-')[0],o=S.app[a]??={};o.v={...o.v,[k]:v};shut('vista');save();render();$(`.vb[data-v="${k}"]`)?.focus({preventScroll:true})}};

/* Tablet apaisada y PC: lista a la izquierda y detalle a la derecha. Clave: la lista; valor: prefijo de su detalle ('*' = ficha de producto) */
const SPL={'comida-recetas':'comida-receta','comida-compras':'*','correr-carreras':'correr-carrera','gym-ejercicios':'gym-ejercicio','gym-rutinas':'gym-rutina',estudios:'estudios'},SEL={};let SPN='';
const spOk=()=>zdev()!=='tel'&&vw()>=860&&innerWidth>innerHeight,spOf=k=>Object.keys(SPL).find(l=>SPL[l]===k),spPre=l=>`#${SPL[l]}-`;
const spFirst=(l,o)=>SPL[l]==='*'?(prod(SEL[l])?SEL[l]:o.querySelector('[data-a=pro][data-v]')?.dataset.v):(()=>{const has={'comida-recetas':S.rec,'correr-carreras':S.cor,'gym-ejercicios':S.eje,'gym-rutinas':S.rut,estudios:S.cur}[l].some(x=>x.id===(l==='comida-recetas'?exB(SEL[l]):SEL[l]));return has?SEL[l]:o.querySelector(`a[href^="${spPre(l)}"]`)?.getAttribute('href').slice(spPre(l).length)})();
const spDet=(l,id)=>SPL[l]==='*'?`<div class="top"><h2 class="ph">${esc(prod(id).n)}</h2></div><section class="card">${prod(id).de?`<p class="s" style="margin-bottom:10px">${esc(prod(id).de)}</p>`:''}<div id="opb"></div></section>`:R[SPL[l]](id);
const spIn=(l,id,o)=>{SEL[l]=id;const rw=q=>`.spL .row:has(${q}){background:color-mix(in srgb,var(--acc) 14%,var(--s1));box-shadow:0 0 0 8px color-mix(in srgb,var(--acc) 14%,var(--s1));border-radius:8px}`;$('#sps').textContent=SPL[l]==='*'?rw(`[data-a=pro][data-v="${id}"]`):rw(`a[href="${spPre(l)}${id}"]`)+`.spL .ic:has(>a[href="${spPre(l)}${id}"])::after{box-shadow:inset 0 0 0 3px var(--acc)}.spL .op[href="${spPre(l)}${id}"],.spL section.card:not(.ops):has(>h2 a[href="${spPre(l)}${id}"]){background:color-mix(in srgb,var(--acc) 16%,var(--s1))}`;
 if(SPL[l]==='*'){OE='n';opUI(id)}if(l==='gym-rutinas')vBtn(o,'gym-rutina',view('gym-rutina'))};
/* Parte la pantalla. Devuelve false si no cabe o no hay nada que mostrar */
function spDraw(l,html){main.innerHTML=`<style id="sps"></style><div class="spl"><div class="spL">${html}</div><aside class="spR" aria-label="${T1('Detalle')}"></aside></div>`;const L=$('.spL'),o=$('.spR'),id=spFirst(l,L);if(!id){main.innerHTML=html;return false}o.innerHTML=spDet(l,id);spIn(l,id,o);return true}
/* Elegir otro elemento solo cambia el lado derecho: la lista no se mueve */
function spGo(l,id){const o=$('.spR');CH=[];o.innerHTML=spDet(l,id);spIn(l,id,o);fotosIn(o);tr(o);dress(o);draw();o.scrollTop=0;if(HH!==l){history.replaceState(null,'','#'+l);HH=last=l}}
const curD=k=>{const p='#'+k+'-';return location.hash.startsWith(p)?location.hash.slice(p.length):SPN&&SPL[SPN]===k?SEL[SPN]:''};
document.addEventListener('click',e=>{if(!SPN||e.ctrlKey||e.metaKey)return;const a=e.target.closest?.('.spL a[href]'),p=spPre(SPN);if(a&&SPL[SPN]!=='*'&&a.getAttribute('href').startsWith(p)){e.preventDefault();spGo(SPN,a.getAttribute('href').slice(p.length))}});
DX.Detalle='Details';
