/* Deslizar hacia abajo para actualizar: sincroniza tus datos y, si hay una versión nueva de la web, la carga. Lo usan el curso y Metas. */
(()=>{const WEBV='deutsch-89'; // igual que C en sw.js
let y0=0,x0=0,d=0,on=false,run=false,el;const LIM=72,de=()=>document.documentElement.lang==='de',W=(e,a)=>de()?a:e,base=new URL('.',document.currentScript.src).href;
const ring='<svg viewBox="0 0 24 24" fill="none" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle class="bg" cx="12" cy="12" r="9"/><circle class="fg" cx="12" cy="12" r="9" pathLength="100" transform="rotate(-90 12 12)"/><path class="ck" pathLength="100" stroke-linejoin="round" d="m7.8 12.4 2.9 2.9 5.6-6"/></svg>';
const box=()=>{if(!el){el=document.createElement('div');el.id='ptr';el.setAttribute('role','status');document.body.append(el)}return el};
const put=p=>{const b=box();b.style.transition='none';b.style.transform=`translate(-50%,${p}px)`;b.style.opacity=Math.min(1,p/40);b.style.setProperty('--p',Math.min(100,p/LIM*100));b.classList.toggle('go',p>=LIM)};
const hide=()=>{if(!el)return;el.style.transition='';el.style.transform='translate(-50%,-64px)';el.style.opacity=0;el.className=''};
const fresh=async()=>{try{const t=await(await fetch(base+'sw.js',{cache:'no-store'})).text(),v=(t.match(/C='([^']+)'/)||[])[1];return!!v&&v!==WEBV}catch(e){return false}};
const typing=()=>[...document.querySelectorAll('main textarea,main input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]):not(.srch)')].some(i=>i.value!==i.defaultValue);
async function refresh(){run=true;const b=box();b.style.transition='';b.style.transform='translate(-50%,18px)';b.style.opacity=1;b.innerHTML=ring+`<span class="sr">${W('Actualizando…','Wird aktualisiert…')}</span>`;b.className='load';
 const t=Date.now();let nv=false,msg='';try{const r=await Promise.race([Promise.all([fresh(),syncNow()]),new Promise(k=>setTimeout(()=>k(null),12000))]);if(r)nv=r[0];else msg=W('Tarda demasiado. Prueba otra vez.','Dauert zu lange. Versuch es noch einmal.')}catch(e){}
 if(!navigator.onLine)msg=W('Sin conexión','Keine Verbindung');else if(!msg&&sync.state==='error')msg=sync.msg;
 if(nv&&typing()){nv=false;msg=W('Hay una versión nueva. Termina lo que escribes y desliza otra vez.','Neue Version da. Schreib erst fertig und zieh dann noch einmal.')}
 if(nv){try{await(await navigator.serviceWorker?.getRegistration())?.update()}catch(e){}location.reload();return}
 await new Promise(k=>setTimeout(k,Math.max(0,450-(Date.now()-t))));if(msg){b.className='msg';b.innerHTML=`<span>${msg}</span>`}else{b.className='done';b.querySelector('.sr').textContent=W('Actualizado','Aktualisiert')}setTimeout(()=>{hide();run=false},msg?2600:900)}
const stop=()=>{removeEventListener('touchmove',move);removeEventListener('touchend',end);removeEventListener('touchcancel',cancel)};
const cancel=()=>{stop();if(on)hide();on=false};
function move(e){const t=e.touches[0],y=t.clientY-y0,x=t.clientX-x0;if(e.touches.length>1||!on&&(y<-4||Math.abs(x)>Math.abs(y)&&Math.abs(x)>8||scrollY>0))return cancel();if(!on){if(y<12)return;on=true;box().innerHTML=ring}
 if(e.cancelable)e.preventDefault();const p=Math.min(104,Math.max(0,y-12)*.5),g=p>=LIM;if(g&&d<LIM)try{navigator.vibrate?.(8)}catch(z){}d=p;put(p)}
function end(){stop();if(!on)return;on=false;d>=LIM?refresh():hide();d=0}
addEventListener('touchstart',e=>{const q=e.target;if(run||scrollY>0||e.touches.length>1||document.body.classList.contains('open')||document.body.classList.contains('help')||q.closest('.ov,.pop,#tr,#plf,input[type=range],canvas'))return;for(let n=q;n&&n!==document.body;n=n.parentElement)if(n.scrollTop>0)return;y0=e.touches[0].clientY;x0=e.touches[0].clientX;d=0;on=false;addEventListener('touchmove',move,{passive:false});addEventListener('touchend',end);addEventListener('touchcancel',cancel)},{passive:true})})();
