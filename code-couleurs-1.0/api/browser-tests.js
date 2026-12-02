'use strict';
const frame=document.getElementById('game'),run=document.getElementById('run');
const summary=document.getElementById('summary'),results=document.getElementById('results');
const colors=['rouge','bleu','vert','jaune','orange','violet'];
const [r,b,v,j,o,vi]=colors,reds=[r,r,r,r],blues=[b,b,b,b];
const plain=value=>JSON.parse(JSON.stringify(value));
function assert(condition,message){if(!condition)throw new Error(message);}
function equal(actual,expected,message){assert(JSON.stringify(actual)===JSON.stringify(expected),message);}
const api=()=>frame.contentWindow.codeSecretTest;
const doc=()=>frame.contentDocument;
const data=()=>plain(api().getState());
const initial={status:'not-started',attempts:0,history:[],lastGuess:null,lastResult:null,lastError:null};
function business(state){const {lastError,...rest}=state;return rest;}
function visual(){return JSON.stringify({html:doc().body.innerHTML,values:[...doc().querySelectorAll('select')].map(e=>e.value)});}
function load(search){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('Chargement du jeu trop long.')),10000);
  frame.addEventListener('load',()=>{clearTimeout(timer);resolve();},{once:true});
  frame.src='../index.html'+search;
 });
}
function checkScreen(state){
 assert(doc().getElementById('progress').textContent===state.attempts+' / 10 essais','Compteur visible différent de l’état API.');
 const rows=doc().querySelectorAll('#history > li');
 state.history.forEach((entry,i)=>{
  equal([...rows[i].querySelectorAll('.row-code .ball')].map(ball=>ball.getAttribute('aria-label')),entry.guess,'Proposition absente de l’historique visible.');
  const clues=rows[i].querySelectorAll('.clue');
  equal([...clues].map(clue=>Number(clue.textContent)),[entry.result.wellPlaced,entry.result.misplaced],'Indices visibles différents.');
 });
 assert(doc().getElementById('submit').disabled===(state.status!=='playing'),'Disponibilité de la validation incorrecte.');
 assert(doc().getElementById('secret').textContent==='????','Révélation indépendante du secret.');
 assert(!Object.hasOwn(state,'secret')&&!Object.hasOwn(state,'solution'),'Secret exposé dans l’état API.');
}
run.addEventListener('click',async()=>{
 run.disabled=true;results.replaceChildren();summary.textContent='Vérifications en cours…';
 let passed=0,failed=0;
 async function check(name,fn){
  const line=document.createElement('li');
  try{await fn();passed++;line.className='passed';line.textContent='Réussi — '+name;}
  catch(error){failed++;line.className='failed';line.textContent='Échec — '+name+' : '+error.message;}
  results.append(line);
 }
 try{
  await check('API absente sans test=1',async()=>{
   for(const search of ['', '?test=0']){await load(search);assert(!Object.hasOwn(frame.contentWindow,'codeSecretTest'),'API exposée hors du mode commun.');}
  });
  await check('Activation, configuration, état initial et paramètres conservés',async()=>{
   await load('?autre=conserve&test=1');assert(api()?.version==='0.2','API 0.2 indisponible.');
   equal(data(),initial,'État initial incorrect.');
   equal(plain(api().getConfig()),{apiVersion:'0.2',rulesVersion:'code-couleurs-1.0',secretLength:4,maxAttempts:10,allowDuplicates:true,colors},'Configuration incorrecte.');
   assert(!api().getState().then&&!api().getConfig().then,'Getters non synchrones.');checkScreen(data());
  });
  await check('Refus avant démarrage',async()=>{
   const promise=api().submitGuess(null);assert(typeof promise.then==='function','La mutation doit renvoyer une promesse.');
   const state=plain(await promise);assert(state.lastError.code==='game-not-started','Priorité game-not-started incorrecte.');checkScreen(state);
  });
  const cases=[
   ['T01',[r,b,v,j],[r,v,b,o],1,2],['T02',[r,b,v,j],[o,vi,r,b],0,2],
   ['T03',[r,b,v,j],[b,r,j,v],0,4],['T04',[r,b,v,j],[r,b,j,v],2,2],
   ['T05',[r,b,v,j],[r,b,v,j],4,0],['T06',[r,r,b,v],reds,2,0],
   ['T07',[r,r,b,v],[r,b,r,v],2,2],['T08',[r,r,b,v],[r,r,b,v],4,0],
   ['T09',[r,r,b,v],[r,b,r,r],1,2]
  ];
  for(const [id,secret,guess,wellPlaced,misplaced]of cases)await check(id+' et synchronisation de l’écran',async()=>{
   const promise=api().startGame({secret});assert(typeof promise.then==='function','Démarrage non asynchrone.');
   equal(plain(await promise),{...initial,status:'playing'},'Remise à zéro incorrecte.');
   const state=plain(await api().submitGuess(guess));
   equal(state.lastResult,{wellPlaced,misplaced},'Résultat incorrect.');
   assert(state.attempts===1&&state.history.length===1&&state.lastError===null,'Historique ou nombre d’essais incorrect.');
   assert(state.status===(wellPlaced===4?'won':'playing'),'Statut incorrect.');equal(state,data(),'État retourné périmé.');checkScreen(state);
  });
  await check('Refus type, longueur et couleur sans consommation d’essai',async()=>{
   await api().startGame({secret:reds});const before=business(data());
   for(const [guess,code]of [[[r,null],'invalid-type'],[new Array(4),'invalid-type'],[[r],'invalid-length'],[[r,r,r,'Violet'],'invalid-color']]){
    const state=plain(await api().submitGuess(guess));assert(state.lastError.code===code,'Priorité de refus incorrecte.');equal(business(state),before,'Partie modifiée par un refus.');
    assert(doc().getElementById('message').textContent===state.lastError.message,'Refus non expliqué dans l’interface.');checkScreen(state);
   }
  });
  await check('Démarrage invalide rejeté sans aucune mutation',async()=>{
   const before=data(),screen=visual();
   for(const [options,code]of [[null,'invalid-options'],[{autre:true,secret:null},'invalid-options'],[{secret:undefined},'invalid-type'],[{secret:[r]},'invalid-length']]){
    let rejected=false;
    try{await api().startGame(options);}catch(error){rejected=error.code===code&&Boolean(error.message);}
    assert(rejected,'Rejet codé attendu.');equal(data(),before,'État modifié.');assert(visual()===screen,'Interface modifiée.');
   }
  });
  await check('Copies indépendantes des entrées et résultats',async()=>{
   const secret=[r,r,b,v],guess=reds.slice();await api().startGame({secret});secret.fill(o);
   const state=await api().submitGuess(guess);guess.fill(o);const before=data();
   state.history[0].guess[0]=o;state.history[0].result.wellPlaced=99;state.lastGuess[0]=o;state.lastResult.misplaced=99;
   api().getConfig().colors[0]='rose';equal(data(),before,'État interne partagé avec les objets retournés.');
   equal(before.lastResult,{wellPlaced:2,misplaced:0},'Entrée conservée par référence.');checkScreen(data());
  });
  await check('Victoire au dixième avec refus à neuf essais et verrouillage',async()=>{
   await api().startGame({secret:reds});for(let i=0;i<9;i++)await api().submitGuess(blues);
   let state=plain(await api().submitGuess([r]));assert(state.attempts===9&&state.lastError.code==='invalid-length','Refus à neuf essais incorrect.');
   state=plain(await api().submitGuess(reds));assert(state.status==='won'&&state.attempts===10&&state.lastError===null,'Victoire au dixième incorrecte.');checkScreen(state);
   const refused=plain(await api().submitGuess(null));assert(refused.lastError.code==='game-finished','Refus après victoire incorrect.');equal(business(refused),business(state),'Partie terminée modifiée.');
  });
  await check('Défaite et redémarrage depuis won et lost',async()=>{
   equal(plain(await api().startGame({secret:reds})),{...initial,status:'playing'},'Redémarrage depuis won incorrect.');
   for(let i=0;i<10;i++)await api().submitGuess(blues);
   const lost=data();assert(lost.status==='lost'&&lost.attempts===10,'Défaite incorrecte.');checkScreen(lost);
   assert((await api().submitGuess(reds)).lastError.code==='game-finished','Refus après défaite incorrect.');
   for(const args of [[],[undefined],[{}]]){equal(plain(await api().startGame(...args)),{...initial,status:'playing'},'Démarrage aléatoire incorrect.');checkScreen(data());}
  });
  await check('Une action dans l’interface est relue par la même API',async()=>{
   await api().startGame({secret:[r,r,b,o]});await api().submitGuess(reds);
   const guess=[r,r,b,o];
   guess.forEach((color,i)=>{doc().querySelectorAll('#slots button')[i].click();doc().querySelectorAll('#palette button')[colors.indexOf(color)].click();});
   doc().getElementById('submit').click();assert(data().status==='won'&&data().attempts===2,'Saisie de l’interface absente de la partie API.');checkScreen(data());
   doc().getElementById('restart').click();equal(data(),initial,'Nouvelle partie de l’interface non synchronisée.');
   [r,r,b,o].forEach((color,i)=>{doc().querySelectorAll('#test-code select')[i].value=color;});doc().getElementById('test-start').click();
   equal(plain(await api().submitGuess(reds)).lastResult,{wellPlaced:2,misplaced:0},'Code choisi par l’interface non utilisé par l’API.');checkScreen(data());
  });
  await check('Rechargement sans secret imposé conservé',async()=>{await load('?test=1');equal(data(),initial,'Partie précédente conservée.');checkScreen(data());});
 }catch(error){failed++;const li=document.createElement('li');li.className='failed';li.textContent=error.message;results.append(li);}
 summary.textContent=passed+' vérifications réussies, '+failed+' échec'+(failed>1?'s':'')+'.';
 summary.dataset.result=failed?'failed':'passed';run.disabled=false;
});
