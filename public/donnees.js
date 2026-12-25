/* Cases, schémas et morceaux de créature */
const T={
 sujet:{l:'Un sujet',h:'Au singulier, avec son article',i:['un pigeon syndicaliste','ma voisine du dessus','le président du club de pétanque','une raclette','mon ex','un contrôleur SNCF','la grand-mère du voisin','un poulpe']},
 adj:{l:'Un adjectif',h:'Valable pour il comme pour elle : timide, énorme…',i:['timide','illégitime','moustachu·e','fragile','diabolique','fluorescent·e','sous-coté·e','allergique au lundi']},
 verbe:{l:'Un verbe d’action',h:'Au présent, avec il ou elle : dévore, repeint…',i:['dévore','repeint','insulte','kidnappe','chatouille','épouse en secret','revend sur Vinted','aspire']},
 objet:{l:'Un complément',h:'Une chose ou quelqu’un, avec son article',i:['une baguette tiède','le facteur','un sapin de Noël','trois hérissons','la tour Eiffel','un vieux Nokia','ton banquier','des chaussettes seules']},
 lieu:{l:'Un lieu',h:'Avec dans, sur, chez, à…',i:['dans un Flunch','sur la Lune','chez le dentiste','au fond du jardin','dans le métro à 8 h','à la braderie de Lille','sous la table','dans un sauna']},
 quand:{l:'Un moment',h:'Hier soir, un lundi, pendant la messe…',i:['à 4 h du matin','le jour du bac','pendant l’apéro','en 1789','un dimanche de pluie','juste avant Noël']},
 maniere:{l:'Une manière',h:'Lentement, en pleurant, à cloche-pied…',i:['en pleurant','à cloche-pied','avec un accent belge','sans pantalon','très poliment','au ralenti']},
 raison:{l:'Une raison',h:'La suite de « parce que… »',pre:'parce que ',i:['il n’y avait plus de frites','c’est la loi','personne ne regardait','la lune était pleine','le Wi-Fi était en panne']},
 dit:{l:'Une réplique',h:'Ce que quelqu’un dit, sans guillemets',pre:'en criant « ',post:' »',i:['c’est pas ce que tu crois','t’as pas une clope ?','rends-moi mon slip','je suis une licorne','on se connaît ?']},
 fin:{l:'Une conclusion',h:'Une phrase entière : ils ouvrent un kebab',i:['ils ouvrent un kebab','tout le monde pleure','la police arrive','ils adoptent un lama','il pleut des merguez']}
};
const X={
 classique:{n:'Classique',s:[['sujet'],['adj'],['verbe'],['objet'],['lieu']]},
 histoire:{n:'Petite histoire',s:[['quand',{post:','}],['sujet'],['verbe'],['objet'],['lieu'],['raison']]},
 rencontre:{n:'La rencontre',d:'qui, avec qui, où, il dit, on répond, conclusion',s:[['sujet',{l:'Quelqu’un'}],['sujet',{l:'Quelqu’un d’autre',pre:'rencontre '}],['lieu',{post:'.'}],['dit',{l:'La première réplique',pre:'Ça commence par « '}],['dit',{l:'La réponse',pre:'et ça répond « ',post:' ».'}],['fin',{pre:'Et à la fin, '}]]}
};

/* Créature en trois morceaux : tête, corps, jambes */
const seg=(b,h=110)=>`<svg viewBox="0 0 200 ${h}" aria-hidden="true">${b}</svg>`,P='#2c1038',R='#e8391f',Y='#ffcb1f',B='#2f7fd6',G='#2f9a5b',K='#ff9db0';
const M=[[
 `<path d="M85 110V80h30v30z" fill="${B}"/><path d="M145 55l42-30q-10 30 0 60z" fill="#1f62ab"/><ellipse cx="95" cy="55" rx="68" ry="38" fill="${B}"/><path d="M30 66q50 34 120-2q-20 29-55 29q-45 0-65-27z" fill="#1f62ab"/><path d="M80 18q22-18 42 6z" fill="${R}"/><circle cx="60" cy="46" r="12" fill="#fff"/><circle cx="57" cy="47" r="6" fill="${P}"/><path d="M28 64q14 8 24 0" fill="none" stroke="${P}" stroke-width="4" stroke-linecap="round"/><path d="M95 40q12 14 0 28M114 40q12 14 0 28" fill="none" stroke="#9ccaf5" stroke-width="4" stroke-linecap="round"/>`,
 `<path d="M92 110V70h16v40z" fill="${P}"/><circle cx="100" cy="78" r="17" fill="${Y}"/><path d="M68 10h64l30 62H38z" fill="${R}"/><path d="M112 10h20l30 62h-34z" fill="#b52713"/><circle cx="82" cy="46" r="6" fill="#fff"/><circle cx="112" cy="46" r="6" fill="#fff"/><circle cx="83" cy="47" r="3" fill="${P}"/><circle cx="113" cy="47" r="3" fill="${P}"/><path d="M88 60q10 7 20 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
 `<path d="M85 110V85h30v25z" fill="${P}"/><path d="M58 50L55 6l32 20zM142 50l3-44-32 20z" fill="${P}"/><path d="M64 34l-1-16 13 9zM136 34l1-16-13 9z" fill="${K}"/><ellipse cx="100" cy="58" rx="46" ry="38" fill="${P}"/><ellipse cx="82" cy="52" rx="10" ry="12" fill="${Y}"/><ellipse cx="118" cy="52" rx="10" ry="12" fill="${Y}"/><path d="M82 42v20M118 42v20" stroke="${P}" stroke-width="5"/><path d="M94 68h12l-6 7z" fill="${K}"/><path d="M62 70l-34-5M62 77l-32 7M138 70l34-5M138 77l32 7" stroke="#8a6b96" stroke-width="3" stroke-linecap="round"/>`
],[
 `<path d="M140 40q42-6 38 26t-44 22" fill="none" stroke="#b52713" stroke-width="12"/><path d="M62 70Q30 66 20 24l16-4q8 26 36 26z" fill="${R}"/><ellipse cx="100" cy="58" rx="52" ry="46" fill="${R}"/><path d="M128 19q50 40 0 78q-14 9-40 7q56-22 40-85z" fill="#b52713"/><path d="M85 0h30v14H85z" fill="${P}"/><path d="M68 14h64v8H68z" fill="${P}"/><path d="M80 100h40v10H80z" fill="#b52713"/><circle cx="84" cy="58" r="7" fill="${Y}"/><circle cx="106" cy="58" r="7" fill="${Y}"/><circle cx="95" cy="76" r="7" fill="${Y}"/>`,
 `<path d="M88 0h24v30H88z" fill="${P}"/><path d="M100 14c30 0 32 22 26 32c26 8 26 64-26 64s-52-56-26-64c-6-10-4-32 26-32z" fill="#e58a1f"/><path d="M116 17c18 8 14 22 10 29c26 8 26 64-26 64c40-14 24-52 8-60c10-12 14-22 8-33z" fill="#b9640c"/><circle cx="98" cy="62" r="13" fill="${P}"/><path d="M80 88h36v7H80z" fill="${P}"/><path d="M92 0v90M98 0v90M104 0v90" stroke="#fff4dc" stroke-width="1.6"/>`,
 `<path d="M72 74H46q-14 0-14-14V34M128 62h26q14 0 14-14V22" fill="none" stroke="${G}" stroke-width="20" stroke-linecap="round"/><path d="M74 110V26Q74 0 100 0t26 26v84z" fill="${G}"/><path d="M108 1q18 5 18 25v84h-18z" fill="#1f7543"/><path d="M86 24v10M86 50v10M86 76v10M100 36v10M100 64v10M116 26v10M116 54v10M116 82v10" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="24" r="9" fill="${K}"/><circle cx="168" cy="12" r="9" fill="${K}"/>`
],[
 `<path d="M62 0h76q-4 34-38 34T62 0z" fill="${P}"/><path d="M84 30v58M116 30v58" stroke="#e58a1f" stroke-width="7"/><path d="M84 86l-26 14M84 86l-4 17M84 86l16 13M116 86l-16 14M116 86l4 17M116 86l26 13" stroke="#e58a1f" stroke-width="6" stroke-linecap="round"/>`,
 `<path d="M72 0h56l8 76h-28l-8-48-8 48H64z" fill="${B}"/><path d="M112 0h16l8 76h-14z" fill="#1f62ab"/><path d="M52 72h40v20H46q0-14 6-20zM108 72h34q12 6 12 20h-46z" fill="${R}"/><g fill="${P}"><circle cx="56" cy="98" r="8"/><circle cx="82" cy="98" r="8"/><circle cx="118" cy="98" r="8"/><circle cx="144" cy="98" r="8"/></g>`,
 `<g fill="none" stroke="${K}" stroke-width="15" stroke-linecap="round"><path d="M80 12Q60 60 26 56T18 84"/><path d="M92 14Q92 70 62 80T64 100"/><path d="M108 14q0 56 30 66t-2 20"/><path d="M120 12q20 48 54 44t8 28"/></g><path d="M68 0h64q0 32-32 32T68 0z" fill="${K}"/><g fill="#fff"><circle cx="50" cy="55" r="3"/><circle cx="84" cy="62" r="3"/><circle cx="116" cy="62" r="3"/><circle cx="150" cy="55" r="3"/></g>`
]];

if(typeof module!=='undefined')module.exports={T,X};
