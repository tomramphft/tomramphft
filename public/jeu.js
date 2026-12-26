/* Les écrans. Le serveur décide de tout : on lui demande l'état chaque seconde. */
{
const app=document.getElementById('app'),msgEl=document.getElementById('msg'),$=q=>app.querySelector(q);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pick=a=>a[Math.random()*a.length|0];
let L={key:'',nom:'',code:''};try{L={...L,...JSON.parse(localStorage.getItem('cadavre'))}}catch{}
if(!L.key)L.key=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const save=()=>{try{localStorage.setItem('cadavre',JSON.stringify(L))}catch{}};save();
const invite=()=>{const c=location.hash.slice(1).toUpperCase();return /^[A-Z]{4}$/.test(c)?c:''};
let E=null,key='',draft='',m=[0,1,2].map(()=>Math.random()*3|0),qui=true,busy=false,off=false,mt,seq=0;
const say=t=>{msgEl.textContent=t;clearTimeout(mt);mt=setTimeout(()=>msgEl.textContent='',6000)};
const host=()=>E.hote===E.moi,me=()=>E.joueurs.find(j=>j.id===E.moi)||{};
const link=()=>location.origin+'/#'+E.code;

async function call(a,d={}){
 const quiet=a==='etat',n=++seq;if(!quiet)busy=true;
 try{
  const r=await fetch('/api',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a,key:L.key,code:L.code,...d})}),o=await r.json();
  if(off){off=false;say('Reconnecté.')}
  if(quiet&&n!==seq)return false;
  if(!r.ok){if(r.status===410){L.code='';save();E=null;key='';if(location.hash)history.replaceState(null,'','/');home()}say(o.err);return false}
  if(a==='quitte')return true;
  E=o;L.code=o.code;save();if(location.hash!=='#'+o.code)history.replaceState(null,'','#'+o.code);live();return true;
 }catch{if(!off){off=true;say('Connexion perdue. On réessaie tout seul…')}return false}
 finally{if(!quiet)busy=false}
}
setInterval(()=>{if(L.code&&E&&!busy&&!document.hidden)call('etat')},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&L.code&&E&&!busy)call('etat')});

const beast=(c='')=>`<button class="monster ${c}" data-a="mix" aria-label="Mélanger la créature">${m.map((k,i)=>seg(M[i][k])).join('')}</button>`;
const people=()=>E.joueurs.map(j=>`<li><span>${esc(j.nom)}${j.id===E.moi?' (toi)':''}</span><b class="${j.ok?'ok':''}">${j.parti?'Parti':j.ok?'Prêt':E.etat==='salon'?'Pas encore prêt':'Écrit…'}</b>${E.etat==='salon'&&host()&&j.id!==E.moi?`<button data-a="vire:${j.id}" aria-label="Retirer ${esc(j.nom)}">✕</button>`:''}</li>`).join('');
const pretTxt=()=>me().ok?(E.joueurs.length<2?'Prêt ! Il manque un joueur':'Prêt ! On attend les autres'):'Je suis prêt';
const rules=()=>`${E.x==='hasard'?'Scénario au hasard':'Scénario : '+X[E.x].n}, ${E.reps} phrase${E.reps>1?'s':''} par joueur`;
function qr(){const q=qrcode(0,'M');q.addData(link());q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`;return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code pour rejoindre la partie"><path d="${d}" fill="#000"/></svg>`}
const bits=p=>{const S=casesDe(p.x);return p.mots.map(([w,by],i)=>[...colle(S[i],w,i?S[i-1].post||'':null,i===S.length-1),by])};
/* La trame : toute la phrase avec ses liaisons, la case à remplir en rouge, les mots des autres cachés */
const trame=()=>casesDe(E.sc).map((c,i)=>`${esc(c.pre||'')}<i class="${i===E.case?'ici':i<E.case?'plie':''}">${esc(c.c)}</i>${esc(c.post||'')}`).join(' ');
const V={
salon:()=>`<div class="play"><h2>Invite tes amis</h2><div class="qr">${qr()}</div><p class="code" aria-label="Code de la partie">${E.code}</p><p>Ils scannent, ou ouvrent le lien que tu envoies. Dès que tout le monde est prêt, ça démarre.</p>
 <button data-a="partage">Envoyer le lien</button><ul class="list" id="joueurs">${people()}</ul><button class="go" id="pret" data-a="pret">${pretTxt()}</button>
 ${host()?`<details id="reg"><summary id="regl">${rules()}</summary><div><div class="opts">${[['hasard',{n:'Au hasard',t:'Un scénario différent à chaque manche'}],...Object.entries(X)].map(([k,x])=>`<button data-a="x:${k}" aria-pressed="${E.x===k}">${x.n}<small>${x.t}</small></button>`).join('')}</div><div class="row"><b>Phrases par joueur</b><div class="step"><button data-a="o:-1" aria-label="Moins">−</button><output>${E.reps}</output><button data-a="o:1" aria-label="Plus">+</button></div></div></div></details>`:`<p id="regl">${rules()}</p>`}
 <button class="link" data-a="quitte">Quitter la partie</button></div>`,
jeu(){
 const S=casesDe(E.sc),s=E.case,c=S[s];
 if(!E.joue)return `<div class="play"><h2>Partie en cours</h2>${beast('wait')}<p>Tu entres dans la prochaine manche. Reste là.</p><ul class="list" id="joueurs">${people()}</ul><button class="link" data-a="quitte">Quitter</button></div>`;
 return `<div class="play"><p>Tour ${E.tour+1} sur ${E.tours}</p><div class="sc"><h3>${X[E.sc].n}</h3><p class="trame">${trame()}</p></div>${E.mot!=null?`<h2>C’est plié !</h2>${beast('wait')}<p>La suite arrive dès que tout le monde est prêt.</p>`
 :`<h2>À toi, ${esc(me().nom)}</h2><form id="fw" class="sheet">${'<div class="f"></div>'.repeat(s)}<div class="now"><label for="mot">${esc(c.l)}</label><p>${esc(c.h)}</p>${c.pre?`<p class="amorce">${esc(c.pre)}…</p>`:''}<input id="mot" maxlength="90" autocomplete="off" autocapitalize="off" enterkeyhint="done" value="${esc(draft)}"><button class="go">Prêt, suivant</button><button type="button" class="link" data-a="idee">Pas d’idée ? Pioche un mot</button></div>${'<div class="todo"></div>'.repeat(S.length-s-1)}</form>`}
 <ul class="list" id="joueurs">${people()}</ul><div class="row">${E.mot!=null?'<button class="link" data-a="reprend">Modifier mon mot</button>':'<span></span>'}<button class="link" data-a="quitte">Quitter</button></div>${E.mot!=null&&host()?'<button class="link" data-a="passe">Quelqu’un ne répond plus ? Piocher à sa place</button>':''}</div>`},
fin(){
 const done=E.r>=E.total;let h='';
 E.phrases.forEach((p,k)=>{const B=bits(p);if(!k||E.phrases[k-1].x!==p.x)h+=`<h3>${X[p.x].n}</h3>`;h+=`<p class="ph">${B.map((b,i)=>`<span class="${k===E.phrases.length-1&&i===B.length-1&&!done?'new':''}">${esc(b[0])}<b>${esc(b[1])}</b>${esc(b[2])}${qui&&done?` <small>${esc(b[3])}</small>`:''}</span>`).join(' ')}</p>`});
 return `<div class="end"><h2>${done?'Voilà vos chefs-d’œuvre':'On déplie !'}</h2>${h||'<div class="sheet">'+'<div class="f"></div>'.repeat(5)+'</div>'}${done?`<button class="go" data-a="encore">Rejouer</button><div class="acts"><button data-a="copie">Copier les phrases</button><button data-a="qui">${qui?'Cacher':'Voir'} qui a écrit quoi</button></div><button class="link" data-a="quitte">Quitter la partie</button>`:`<button class="go" data-a="deplie:1">Déplier ${E.r?'la suite':'la première case'}</button><button class="link" data-a="deplie:999">Tout déplier d’un coup</button>`}</div>`}
};
function home(){
 const c=invite();
 app.innerHTML=`<div class="home"><section><h1>Cadavre exquis</h1>${beast()}<p>Chacun remplit une case sur son téléphone, sans voir les autres. À la fin, on déplie.</p></section>
 <section><form id="fh" class="open"><label for="nom"><b>Ton prénom</b></label><input id="nom" maxlength="18" autocomplete="given-name" value="${esc(L.nom)}">${c?`<button class="go" value="rejoint">Rejoindre la partie ${c}</button><button type="button" class="link" data-a="accueil">Créer ma propre partie</button>`:'<button class="go" value="cree">Créer une partie</button>'}</form>
 ${c?'':'<form id="fj" class="open"><label for="code"><b>On t’a donné un code ?</b></label><div class="row"><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD"><button>Rejoindre</button></div></form>'}</section></div>`;
}
function live(){
 const k=[E.etat,E.g,E.etat==='salon'?host()+E.x+E.reps:'',E.tour,E.mot!=null,E.r,E.joue,E.etat==='jeu'&&host()].join();
 if(k===key){const l=$('#joueurs');if(l)l.innerHTML=people();const b=$('#pret');if(b)b.textContent=pretTxt();return}
 const [ek,,,tk]=key.split(','),[en,,,tn]=k.split(',');if(tk!==tn)draft='';
 const opened=$('#reg')?.open,same=ek===en&&en!=='jeu';key=k;app.innerHTML=V[E.etat]();
 if(opened&&$('#reg'))$('#reg').open=true;
 if(!same)scrollTo(0,0);else if(en==='fin')$('.go').scrollIntoView({block:'end'});
 $('#mot')?.focus({preventScroll:true});
}
const join=async a=>{L.nom=($('#nom').value||'').trim();save();if(!L.nom){say('Mets d’abord ton prénom.');return $('#nom').focus()}draft='';key='';await call(a,{nom:L.nom,...(a==='rejoint'?{code:invite()}:{})})};
const sure=b=>b.dataset.ok||(b.dataset.ok=1,b.textContent='Sûr ? Touche encore pour quitter',0);
const D={
 mix(v,b){m=m.map(k=>(k+1+(Math.random()*2|0))%3);b.innerHTML=m.map((k,i)=>seg(M[i][k])).join('')},
 accueil(){history.replaceState(null,'','/');home()},
 async partage(v,b){const d={title:'Cadavre exquis',text:'Viens jouer au cadavre exquis !',url:link()};if(navigator.share)try{return await navigator.share(d)}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(link());b.textContent='Lien copié'}catch{say(link())}},
 pret(){call('pret',{v:!me().ok})},vire(id){call('vire',{id})},x(x){call('regle',{x})},o(n){call('regle',{reps:Math.max(1,Math.min(5,E.reps+ +n))})},
 idee(){const i=casesDe(E.sc)[E.case].i.filter(w=>w!==$('#mot').value);draft=$('#mot').value=pick(i)},
 async reprend(){const w=E.mot;await call('reprend');if($('#mot')){draft=w;$('#mot').value=w}},
 passe(){call('passe',{tour:E.tour})},deplie(n){call('deplie',{r:Math.min(E.total,E.r+ +n)})},encore(){call('encore')},
 qui(){qui=!qui;key='';live()},
 async copie(v,b){const t=E.phrases.map(p=>bits(p).map(x=>x[0]+x[1]+x[2]).join(' ')).join('\n\n');try{await navigator.clipboard.writeText(t);b.textContent='Copié'}catch{say('Copie impossible ici.')}},
 async quitte(v,b){if(!sure(b))return;await call('quitte');L.code='';save();E=null;key='';history.replaceState(null,'','/');home()}
};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b){const [a,v]=b.dataset.a.split(':');D[a](v,b)}});
app.addEventListener('input',e=>{if(e.target.id==='mot')draft=e.target.value});
app.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target.id;
 if(f==='fh')return join(invite()?'rejoint':'cree');
 if(f==='fj'){const c=$('#code').value.trim().toUpperCase();if(!/^[A-Z]{4}$/.test(c))return say('Le code fait 4 lettres.');L.nom=$('#nom').value.trim();save();history.replaceState(null,'','#'+c);if(L.nom)return join('rejoint');home();$('#nom').focus();return}
 const w=$('#mot').value.trim().replace(/([^.])\.$/,'$1');if(!w)return $('#mot').focus();
 const g=$('#fw .go');g.disabled=true;await call('mot',{w,tour:E.tour});g.disabled=false;
});
addEventListener('hashchange',()=>{const c=invite();if(c&&c!==L.code){E=null;key='';L.code='';save();home()}});
/* Retour après fermeture : on reprend la partie en cours, sauf si le lien en ouvre une autre */
home();if(L.code&&(!invite()||invite()===L.code))call('etat');
}
