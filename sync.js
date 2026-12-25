// Estado y sincronización. La fuente de verdad es progreso.json en un repositorio privado de GitHub.
// En el dispositivo solo queda una copia temporal de lo que aún no se ha subido.
const KEY='deutsch.v1';
const empty=()=>({v:2,done:{},errors:[],solved:{},days:[],texts:[],extra:[],drafts:{},srs:{},cur:null});
const ekey=e=>e.q+'|'+e.a;
function migrate(o){const s=Object.assign(empty(),o||{});if(o&&o.v!==2){s.v=2;const ex=(o.extra||[]);
  s.done={};for(const[k,v]of Object.entries(o.done||{})){const m=k.match(/^gap(\d+)$/);const i=m?+m[1]:-1;const id=i>=10&&ex[i-10]?'ia:'+ex[i-10][1]:k;s.done[id]=Array.isArray(v)?v:[v?1:0,1]}
  s.errors=(o.errors||[]).map(e=>({...e,t:e.t||1}));s.texts=(o.texts||[]).map((t,i)=>({...t,id:t.id||t.d+'-'+i}))}
 return s}
function merge(a,b){const r=empty();
 const newest=(x,y)=>{const o={...x};for(const k in y)if(!o[k]||y[k][1]>o[k][1])o[k]=y[k];return o};
 r.done=newest(a.done,b.done);r.drafts=newest(a.drafts,b.drafts);r.srs=newest(a.srs,b.srs);r.cur=!a.cur?b.cur:!b.cur?a.cur:(b.cur[1]>a.cur[1]?b.cur:a.cur);
 r.solved={...a.solved};for(const k in b.solved)r.solved[k]=Math.max(r.solved[k]||0,b.solved[k]);
 const m={};[...a.errors,...b.errors].forEach(e=>{const k=ekey(e);if(!m[k]||e.t>m[k].t)m[k]=e});
 r.errors=Object.values(m).filter(e=>e.t>(r.solved[ekey(e)]||0)).sort((x,y)=>x.t-y.t);
 r.days=[...new Set([...a.days,...b.days])].sort();
 const uniq=(l,f)=>{const s=new Set();return l.filter(x=>{const k=f(x);if(s.has(k))return false;s.add(k);return true})};
 r.texts=uniq([...a.texts,...b.texts],t=>t.id);r.extra=uniq([...a.extra,...b.extra],x=>x[1]);return r}

const SL=(es,de)=>cfg('lang')==='de'?de:es;
const cfg=k=>{try{return localStorage.getItem('deutsch.'+k)||''}catch(e){return''}};
const setCfg=(k,v)=>{try{localStorage.setItem('deutsch.'+k,v)}catch(e){}};
let S=empty(),ver=0,saved=0,timer=null,busy=null,sync={state:'off',msg:''},onSync=()=>{};
try{const raw=localStorage.getItem(KEY);if(raw){S=migrate(JSON.parse(raw));ver=1}}catch(e){}
const repo=()=>cfg('repo')||'ErickDiazRuiz/deutsch-datos';
const setSync=(state,msg='')=>{sync={state,msg};onSync()};
const hold=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const release=()=>{try{localStorage.removeItem(KEY)}catch(e){}};
function save(){ver++;hold();if(!cfg('gh'))return setSync('off');setSync('pending');clearTimeout(timer);timer=setTimeout(syncNow,4000)}

const b64=s=>{let o='';new TextEncoder().encode(s).forEach(c=>o+=String.fromCharCode(c));return btoa(o)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function gh(path,opt={}){return fetch('https://api.github.com/repos/'+repo()+path,{...opt,cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+cfg('gh'),...(opt.body?{'Content-Type':'application/json'}:{})}})}
function ghErr(r){return new Error({401:SL('El token no es válido o caducó.','Der Token ist ungültig oder abgelaufen.'),403:SL('El token no tiene permiso de escritura (Contents: Read and write).','Dem Token fehlt das Schreibrecht (Contents: Read and write).'),404:SL('No encuentro el repositorio privado, o el token no tiene acceso a él.','Privates Repository nicht gefunden, oder der Token hat keinen Zugriff.')}[r.status]||SL('GitHub respondió ','GitHub antwortete ')+r.status)}
async function checkRepo(){const r=await gh('');if(!r.ok)throw ghErr(r);if(!(await r.json()).private)throw new Error(SL('Ese repositorio es público. Usa uno privado para tu progreso.','Dieses Repository ist öffentlich. Nimm ein privates.'))}
async function pull(){const r=await gh('/contents/progreso.json');if(r.status===404)return{sha:null,data:null};if(!r.ok)throw ghErr(r);
 const j=await r.json();let txt;if(j.content)txt=unb64(j.content);else{const b=await gh('/git/blobs/'+j.sha);if(!b.ok)throw ghErr(b);txt=unb64((await b.json()).content)}
 return{sha:j.sha,data:migrate(JSON.parse(txt))}}
function syncNow(){if(!cfg('gh'))return Promise.resolve();if(busy)return busy;clearTimeout(timer);busy=doSync().finally(()=>{busy=null;if(sync.state==='ok'&&ver!==saved)save()});return busy}
async function doSync(){setSync('busy');try{
 if(!cfg('repoOk')){await checkRepo();setCfg('repoOk','1')}
 for(let n=0;n<4;n++){const{sha,data}=await pull();if(data)S=merge(S,data);
  if(ver===saved){release();return setSync('ok')}
  const at=ver;const r=await gh('/contents/progreso.json',{method:'PUT',body:JSON.stringify({message:'Progreso',content:b64(JSON.stringify(S)),...(sha?{sha}:{})})});
  if(r.status===409||r.status===422)continue;if(!r.ok)throw ghErr(r);
  saved=at;if(ver===at)release();return setSync('ok')}
 throw new Error(SL('Otro dispositivo está guardando. Se reintentará.','Ein anderes Gerät speichert gerade. Neuer Versuch folgt.'))}
 catch(e){hold();setSync('error',e instanceof TypeError?SL('Sin conexión. Se subirá al volver.','Keine Verbindung. Wird später hochgeladen.'):e.message);if(ver===saved)release()}}
addEventListener('online',syncNow);
document.addEventListener('visibilitychange',()=>syncNow());
