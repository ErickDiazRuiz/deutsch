// Estado y sincronización. La fuente de verdad es progreso.json en un repositorio privado de GitHub.
// En el dispositivo solo queda una copia temporal de lo que aún no se ha subido.
const KEY='deutsch.v1';
const empty=()=>({v:2,done:{},errors:[],solved:{},days:[],texts:[],extra:[],drafts:{},srs:{},cur:null,ui:null});
const ekey=e=>e.q+'|'+e.a;
function migrate(o){const s=Object.assign(empty(),o||{});if(o&&o.v!==2){s.v=2;const ex=(o.extra||[]);
  s.done={};for(const[k,v]of Object.entries(o.done||{})){const m=k.match(/^gap(\d+)$/);const i=m?+m[1]:-1;const id=i>=10&&ex[i-10]?'ia:'+ex[i-10][1]:k;s.done[id]=Array.isArray(v)?v:[v?1:0,1]}
  s.errors=(o.errors||[]).map(e=>({...e,t:e.t||1}));s.texts=(o.texts||[]).map((t,i)=>({...t,id:t.id||t.d+'-'+i}))}
 return s}
function merge(a,b){const r=empty();
 const newest=(x,y)=>{const o={...x};for(const k in y)if(!o[k]||y[k][1]>o[k][1])o[k]=y[k];return o};
 r.done=newest(a.done,b.done);r.drafts=newest(a.drafts,b.drafts);r.srs=newest(a.srs,b.srs);r.ui=!a.ui?b.ui:!b.ui?a.ui:(b.ui[1]>a.ui[1]?b.ui:a.ui);r.cur=!a.cur?b.cur:!b.cur?a.cur:(b.cur[1]>a.cur[1]?b.cur:a.cur);
 r.solved={...a.solved};for(const k in b.solved)r.solved[k]=Math.max(r.solved[k]||0,b.solved[k]);
 const m={};[...a.errors,...b.errors].forEach(e=>{const k=ekey(e);if(!m[k]||e.t>m[k].t)m[k]=e});
 r.errors=Object.values(m).filter(e=>e.t>(r.solved[ekey(e)]||0)).sort((x,y)=>x.t-y.t);
 r.days=[...new Set([...a.days,...b.days])].sort();
 const uniq=(l,f)=>{const s=new Set();return l.filter(x=>{const k=f(x);if(s.has(k))return false;s.add(k);return true})};
 r.texts=uniq([...a.texts,...b.texts],t=>t.id);r.extra=uniq([...a.extra,...b.extra],x=>x[1]);return r}

const SL=(es,de)=>cfg('lang')==='de'?de:es;
const cfg=k=>{try{return localStorage.getItem('deutsch.'+k)||''}catch(e){return''}};
const setCfg=(k,v)=>{try{localStorage.setItem('deutsch.'+k,v)}catch(e){}};
let S=empty(),ver=0,saved=0,timer=null,busy=null,sync={state:'off',msg:''},onSync=()=>{},onRemote=()=>{},lastSha=null,pushed=0;
// CACHE: última copia ya guardada en línea; solo sirve para mostrar tu progreso al instante al abrir
const CACHE='deutsch.cache';
try{const raw=localStorage.getItem(KEY),c=localStorage.getItem(CACHE);if(c)S=migrate(JSON.parse(c));if(raw){S=merge(S,migrate(JSON.parse(raw)));ver=1}}catch(e){}
if(cfg('gh'))sync.state='busy';
const repo=()=>cfg('repo')||'ErickDiazRuiz/deutsch-datos';
const setSync=(state,msg='',net=false)=>{sync={state,msg,net};onSync()};
const hold=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const release=()=>{try{localStorage.removeItem(KEY);localStorage.setItem(CACHE,JSON.stringify(S))}catch(e){}};
function save(){ver++;hold();if(!cfg('gh'))return setSync('off');setSync('pending');clearTimeout(timer);
 /* Sube enseguida; si acabas de subir algo, junta los cambios para no pasar el límite de GitHub */
 timer=setTimeout(syncNow,Math.max(1500,pushed+10000-Date.now()))}

const b64=s=>{let o='';new TextEncoder().encode(s).forEach(c=>o+=String.fromCharCode(c));return btoa(o)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function gh(path,opt={}){return fetch('https://api.github.com/repos/'+repo()+path,{...opt,cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+cfg('gh'),...(opt.body?{'Content-Type':'application/json'}:{})}})}
function ghErr(r){if(r.status===429||r.status===403&&(r.headers.get('retry-after')||r.headers.get('x-ratelimit-remaining')==='0'))return new Error(SL('GitHub pide esperar un poco. Se reintenta solo.','GitHub bittet um eine kurze Pause. Neuer Versuch folgt automatisch.'));return new Error({401:SL('El token no es válido o caducó.','Der Token ist ungültig oder abgelaufen.'),403:SL('El token no tiene permiso de escritura (Contents: Read and write).','Dem Token fehlt das Schreibrecht (Contents: Read and write).'),404:SL('No encuentro el repositorio privado, o el token no tiene acceso a él.','Privates Repository nicht gefunden, oder der Token hat keinen Zugriff.')}[r.status]||SL('GitHub respondió ','GitHub antwortete ')+r.status)}
async function checkRepo(){const r=await gh('');if(!r.ok)throw ghErr(r);if(!(await r.json()).private)throw new Error(SL('Ese repositorio es público. Usa uno privado para tu progreso.','Dieses Repository ist öffentlich. Nimm ein privates.'))}
async function pull(){const r=await gh('/contents/progreso.json');if(r.status===404)return{sha:null,data:null};if(!r.ok)throw ghErr(r);
 const j=await r.json();let txt;if(j.content)txt=unb64(j.content);else{const b=await gh('/git/blobs/'+j.sha);if(!b.ok)throw ghErr(b);txt=unb64((await b.json()).content)}
 return{sha:j.sha,data:migrate(JSON.parse(txt))}}
function syncNow(){if(!cfg('gh'))return Promise.resolve();if(busy)return busy;clearTimeout(timer);busy=doSync().finally(()=>{busy=null;if(sync.state==='ok'&&ver!==saved){if(document.hidden)syncNow();else save()}});return busy}
async function doSync(){let changed=false;if(ver!==saved||!['ok','error'].includes(sync.state))setSync('busy');try{
 if(!cfg('repoOk')){await checkRepo();setCfg('repoOk','1')}
 for(let n=0;n<4;n++){const{sha,data}=await pull();if(data&&sha!==lastSha){const m=merge(S,data);if(JSON.stringify(m)!==JSON.stringify(merge(S,S)))changed=true;S=m;lastSha=sha}else if(!data&&S.days.length)ver++;
  if(ver===saved){if(changed||sync.state!=='ok'){release();setSync('ok')}if(changed)onRemote();return}
  const at=ver;const r=await gh('/contents/progreso.json',{method:'PUT',body:JSON.stringify({message:'Progreso',content:b64(JSON.stringify(S)),...(sha?{sha}:{})})});
  if(r.status===409||r.status===422)continue;if(!r.ok)throw ghErr(r);
  lastSha=((await r.json().catch(()=>({}))).content||{}).sha||null;pushed=Date.now();saved=at;if(ver===at)release();setSync('ok');if(changed)onRemote();return}
 throw new Error(SL('Otro dispositivo está guardando. Se reintentará.','Ein anderes Gerät speichert gerade. Neuer Versuch folgt.'))}
 catch(e){hold();const net=e instanceof TypeError;setSync('error',e instanceof TypeError?SL('Sin conexión. Se subirá al volver.','Keine Verbindung. Wird später hochgeladen.'):e.message,net);if(ver===saved)release()}}
addEventListener('online',syncNow);
document.addEventListener('visibilitychange',()=>{if(!document.hidden||ver!==saved)syncNow()});
/* Mientras la app está abierta, mira cada 10 segundos si hay algo nuevo de otro dispositivo */
setInterval(()=>{if(!document.hidden&&navigator.onLine&&!busy)syncNow()},10000);

/* Vincular otro dispositivo: basta con abrir una vez el enlace o escanear el QR. Quien tenga el enlace tiene el acceso, por eso va detrás de # (no llega a ningún servidor) */
const u64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function dkey(code,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const cleanCode=c=>c.toUpperCase().replace(/[^A-Z0-9]/g,'');
async function makeLink(){const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=[];while(r.length<8){const n=crypto.getRandomValues(new Uint8Array(1))[0];if(n<248)r.push(AB[n%31])}const code=r.join('');
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),data={g:cfg('gh'),r:repo(),k:cfg('key'),m:cfg('model'),e:Date.now()+15*6e4};
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await dkey(code,salt),new TextEncoder().encode(JSON.stringify(data)));
 return location.origin+location.pathname+'#/vincular/'+u64(salt)+'.'+u64(iv)+'.'+u64(ct)+'.'+code}
async function openLink(blob){const x=blob.split('.'),code=x[3]||'',[a,b,c]=x.slice(0,3).map(un64);let d;try{d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b},await dkey(cleanCode(code),a),c)))}catch(e){throw new Error(SL('El enlace está incompleto. Crea otro en tu dispositivo conectado.','Der Link ist unvollständig. Erstelle einen neuen auf dem verbundenen Gerät.'))}
 if(Date.now()>d.e)throw new Error(SL('El enlace caducó. Crea otro en tu dispositivo conectado.','Der Link ist abgelaufen. Erstelle einen neuen auf dem verbundenen Gerät.'));
 setCfg('gh',d.g);setCfg('repo',d.r);if(d.k)setCfg('key',d.k);if(d.m)setCfg('model',d.m);setCfg('repoOk','');navigator.storage?.persist?.()}
