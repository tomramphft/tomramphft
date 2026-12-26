/* Serveur du jeu : fichiers statiques + une seule route, POST /api */
const http=require('http'),fs=require('fs'),path=require('path'),{randomInt,randomUUID}=require('crypto');
const {X,casesDe}=require('./public/donnees.js');
const PUB=path.join(__dirname,'public'),PORT=process.env.PORT||3000;
const TYPES={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png',webmanifest:'application/manifest+json'};
const files=new Map(fs.readdirSync(PUB).map(f=>['/'+f,{b:fs.readFileSync(path.join(PUB,f)),t:TYPES[f.split('.').pop()]||'application/octet-stream'}]));
files.set('/',files.get('/index.html'));

const rooms=new Map(),made=new Map(),HOUR=36e5;
setInterval(()=>{const n=Date.now();for(const [c,r] of rooms)if(n-r.at>6*HOUR)rooms.delete(c);made.clear()},HOUR).unref();
class Err extends Error{}
const txt=(s,n)=>String(s??'').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
/* Une manche = un scénario. plan : la suite de toutes les cases, manche après manche */
const plan=r=>r.tir.flatMap(x=>casesDe(x));
const rounds=r=>r.tir.reduce((n,x)=>n+X[x].s.length,0);
function tirage(r){
 r.tir=[];
 for(let q=0;q<r.reps;q++){
  let x=r.x;
  if(x==='hasard'){let l=Object.keys(X).filter(k=>!r.vus.includes(k));if(!l.length){r.vus=r.vus.slice(-1);l=Object.keys(X).filter(k=>!r.vus.includes(k))}x=l[randomInt(l.length)];r.vus.push(x)}
  r.tir.push(x);
 }
}
const playing=r=>r.ordre.map(id=>r.players.find(p=>p.id===id));
const round=r=>Math.min(...playing(r).map(p=>p.w.length));
const idea=(r,n)=>{const i=plan(r)[n].i;return i[randomInt(i.length)]};
function advance(r){
 const here=r.players.filter(p=>!p.parti);
 if(!here.length){rooms.delete(r.code);return}
 if(!here.some(p=>p.id===r.hote))r.hote=here[0].id;
 if(r.etat==='salon'){
  r.players=here;
  if(here.length>1&&here.every(p=>p.pret)){r.etat='jeu';r.ordre=here.map(p=>p.id);r.r=0;tirage(r);for(const p of here)p.w=[]}
 }
 if(r.etat==='jeu'){
  /* Un joueur parti est remplacé par le hasard */
  for(let n;(n=round(r))<rounds(r);){const late=playing(r).filter(p=>p.w.length<=n);if(late.some(p=>!p.parti))break;late.forEach(p=>p.w.push(idea(r,n)))}
  if(round(r)>=rounds(r))r.etat='fin';
 }
}
function view(r,me){
 const v={code:r.code,etat:r.etat,g:r.g,moi:me.id,hote:r.hote,x:r.x,reps:r.reps,joue:r.etat==='salon'||r.ordre.includes(me.id)};
 const n=r.etat==='jeu'?round(r):0;
 v.joueurs=(r.etat==='salon'?r.players:r.etat==='jeu'?playing(r):r.players.filter(p=>!p.parti)).map(p=>({id:p.id,nom:p.nom,ok:r.etat==='salon'?p.pret:p.w.length>n,parti:p.parti}));
 if(r.etat==='jeu'){let q=0,c=n;while(c>=X[r.tir[q]].s.length)c-=X[r.tir[q++]].s.length;v.sc=r.tir[q];v.case=c;v.manche=q;v.tour=n;v.tours=rounds(r);v.mot=v.joue&&me.w.length>n?me.w[n]:null}
 if(r.etat==='fin'){ /* Les mots ne partent vers les téléphones qu'une fois dépliés */
  const N=r.ordre.length,P=playing(r);v.total=N*rounds(r);v.r=Math.min(r.r,v.total);v.phrases=[];let left=v.r,base=0;
  for(const x of r.tir){const L=X[x].s.length;for(let k=0;k<N&&left>0;k++){const mots=[];for(let i=0;i<L&&left>0;i++,left--){const j=P[(k+base+i)%N];mots.push([j.w[base+i],j.nom])}v.phrases.push({x,mots})}base+=L}
 }
 return v;
}
const ABC='ABCDEFGHJKLMNPRSTUVWXYZ';
const ACT={
 pret(r,p,d){if(r.etat==='salon')p.pret=!!d.v},
 regle(r,p,d){if(r.etat!=='salon'||p.id!==r.hote)return;if(d.x==='hasard'||Object.hasOwn(X,d.x))r.x=d.x;if([1,2,3,4,5].includes(d.reps))r.reps=d.reps},
 mot(r,p,d){if(r.etat!=='jeu'||!r.ordre.includes(p.id)||d.tour!==round(r)||p.w.length!==d.tour)return;const w=txt(d.w,90);if(!w)throw new Err('Écris un mot.');p.w.push(w)},
 reprend(r,p){if(r.etat==='jeu'&&p.w.length>round(r))p.w.pop()},
 passe(r,p,d){if(r.etat!=='jeu'||p.id!==r.hote||d.tour!==round(r))return;const n=d.tour;for(const q of playing(r))if(q.w.length<=n)q.w.push(idea(r,n))},
 deplie(r,p,d){if(r.etat==='fin'&&Number.isInteger(d.r)&&d.r>r.r)r.r=Math.min(d.r,r.ordre.length*rounds(r))},
 encore(r){if(r.etat!=='fin')return;r.etat='salon';r.g++;r.ordre=[];for(const p of r.players){p.pret=false;p.w=[]}},
 vire(r,p,d){if(r.etat==='salon'&&p.id===r.hote&&d.id!==p.id)r.players=r.players.filter(q=>q.id!==d.id)},
 quitte(r,p){p.parti=true}
};
function api(d,ip){
 const key=txt(d.key,64);if(key.length<16)throw new Err('Recharge la page.');
 let r,p;
 if(d.a==='cree'){
  const nom=txt(d.nom,18);if(!nom)throw new Err('Mets d’abord ton prénom.');
  const n=(made.get(ip)||0)+1;made.set(ip,n);if(n>60||rooms.size>2000)throw new Err('Trop de parties créées, réessaie plus tard.');
  let code;do code=Array.from({length:4},()=>ABC[randomInt(ABC.length)]).join('');while(rooms.has(code));
  p={id:randomUUID().slice(0,8),key,nom,pret:false,w:[],parti:false};
  r={code,hote:p.id,players:[p],etat:'salon',g:1,x:'hasard',vus:[],tir:[],reps:1,ordre:[],r:0,at:Date.now()};rooms.set(code,r);
 }else{
  r=rooms.get(txt(d.code,4).toUpperCase());if(!r)throw Object.assign(new Err('Cette partie n’existe plus.'),{gone:1});
  p=r.players.find(q=>q.key===key);
  if(d.a==='rejoint'){
   const nom=txt(d.nom,18);if(!nom)throw new Err('Mets d’abord ton prénom.');
   if(p){p.parti=false;p.nom=nom}else{if(r.players.length>=12)throw new Err('La partie est complète (12 joueurs).');p={id:randomUUID().slice(0,8),key,nom,pret:false,w:[],parti:false};r.players.push(p)}
  }else if(!p||p.parti)throw Object.assign(new Err('Tu n’es plus dans la partie.'),{gone:1});
  else if(Object.hasOwn(ACT,d.a))ACT[d.a](r,p,d);
 }
 if(d.a!=='etat')r.at=Date.now();
 advance(r);
 return d.a==='quitte'?{}:view(r,p);
}
http.createServer((q,s)=>{
 const url=q.url.split('?')[0];
 if(q.method==='POST'&&url==='/api'){
  let b='';q.setEncoding('utf8');
  q.on('data',c=>{b+=c;if(b.length>4000)q.destroy()});
  q.on('end',()=>{let o,c=200;try{const d=JSON.parse(b);o=api(d&&typeof d==='object'?d:{},String(q.headers['x-forwarded-for']||q.socket.remoteAddress).split(',')[0])}catch(e){c=e.gone?410:400;o={err:e instanceof Err?e.message:'Demande invalide.'};if(!(e instanceof Err)&&!(e instanceof SyntaxError))console.error(e)}
   s.writeHead(c,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});s.end(JSON.stringify(o))});
  return;
 }
 const f=files.get(url);
 if(!f||!['GET','HEAD'].includes(q.method)){s.writeHead(404,{'content-type':'text/plain; charset=utf-8'});return s.end('Introuvable')}
 s.writeHead(200,{'content-type':f.t,'cache-control':'no-cache','x-content-type-options':'nosniff','referrer-policy':'no-referrer'});s.end(q.method==='HEAD'?'':f.b);
}).listen(PORT,'0.0.0.0',()=>console.log('Prêt sur le port '+PORT));
