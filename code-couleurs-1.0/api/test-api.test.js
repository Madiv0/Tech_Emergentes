'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {loadInterface,plain}=require('./test-helpers.js');
const {createGame,COLORS}=require('../game.js');
const {createAPI}=require('./test-api.js');
const [r,b,v,j,o,vi]=COLORS,reds=[r,r,r,r],blues=[b,b,b,b];
const initial={status:'not-started',attempts:0,history:[],lastGuess:null,lastResult:null,lastError:null};
const state=api=>plain(api.getState());
function business(s){const {lastError,...rest}=s;return rest;}
function assertBoard(ui,s){
 assert.equal(ui.element('progress').textContent,s.attempts+' / 10 essais');
 assert.equal(ui.element('history').children.length,10);
 s.history.forEach((entry,i)=>{
  const row=ui.element('history').children[i];
  assert.deepEqual(row.children[1].children.map(ball=>ball['aria-label']),entry.guess);
  assert.equal(row.children[2].children[0].textContent,entry.result.wellPlaced);
  assert.equal(row.children[2].children[1].textContent,entry.result.misplaced);
 });
 assert.equal(ui.element('submit').disabled,s.status!=='playing');
 assert.equal(ui.element('secret').children.map(ball=>ball.textContent).join(''),'????');
 assert.equal(Object.hasOwn(s,'secret'),false);assert.equal(Object.hasOwn(s,'solution'),false);
}

test('activation uniquement avec test=1, état initial et nouvelle page sans secret mémorisé',async()=>{
 for(const search of ['', '?test=0','?test=01','?autre=1','?test=true']){
  const ui=loadInterface(search);assert.equal(Object.hasOwn(ui.context,'codeSecretTest'),false);
  assert.equal(ui.element('test-toggle')['aria-checked'],'false');assert.equal(ui.draws(),4);
 }
 const ui=loadInterface('?autre=conserve&test=1');
 assert.deepEqual(state(ui.api),initial);assert.equal(ui.draws(),0);assertBoard(ui,initial);
 assert.equal(ui.element('test-toggle')['aria-checked'],'true');
 await ui.api.startGame({secret:reds});
 assert.deepEqual(state(loadInterface().api),initial);
});

test('configuration 0.2 exacte, getters synchrones et copies indépendantes',()=>{
 const ui=loadInterface(),{api}=ui,view=ui.view();
 assert.equal(api.version,'0.2');
 assert.deepEqual(plain(api.getConfig()),{apiVersion:'0.2',rulesVersion:'code-couleurs-1.0',secretLength:4,maxAttempts:10,allowDuplicates:true,colors:[...COLORS]});
 assert.equal(api.getConfig().then,undefined);assert.equal(api.getState().then,undefined);
 api.getConfig().colors[0]='rose';api.getState().history.push({});
 assert.equal(api.getConfig().colors[0],r);assert.deepEqual(state(api),initial);assert.equal(ui.view(),view);
});

test('submit avant démarrage résout vers game-not-started en priorité',async()=>{
 const ui=loadInterface(),{api}=ui,promise=api.submitGuess(null);
 assert.equal(typeof promise.then,'function');const result=plain(await promise);
 assert.equal(result.lastError.code,'game-not-started');assert.ok(result.lastError.message);
 assert.deepEqual(business(result),business(initial));assert.deepEqual(result,state(api));assertBoard(ui,result);
 const view=ui.view();api.getState();api.getConfig();assert.equal(ui.view(),view);assert.deepEqual(state(api),result);
});

const cases=[
 ['T01',[r,b,v,j],[r,v,b,o],1,2],['T02',[r,b,v,j],[o,vi,r,b],0,2],
 ['T03',[r,b,v,j],[b,r,j,v],0,4],['T04',[r,b,v,j],[r,b,j,v],2,2],
 ['T05',[r,b,v,j],[r,b,v,j],4,0],['T06',[r,r,b,v],reds,2,0],
 ['T07',[r,r,b,v],[r,b,r,v],2,2],['T08',[r,r,b,v],[r,r,b,v],4,0],
 ['T09',[r,r,b,v],[r,b,r,r],1,2]
];
for(const [id,secret,guess,wellPlaced,misplaced]of cases)test(id+' : indices, état et historique visible',async()=>{
 const ui=loadInterface(),{api}=ui,promise=api.startGame({secret});assert.equal(typeof promise.then,'function');
 const started=plain(await promise);assert.deepEqual(started,{...initial,status:'playing'});assertBoard(ui,started);
 const result=plain(await api.submitGuess(guess));
 const clue={wellPlaced,misplaced};
 assert.deepEqual(result,{status:wellPlaced===4?'won':'playing',attempts:1,history:[{guess,result:clue}],lastGuess:guess,lastResult:clue,lastError:null});
 assert.deepEqual(result,state(api));assertBoard(ui,result);
});

test('startGame absent, undefined ou objet vide tire un code neuf sans retenir le code imposé',async()=>{
 const ui=loadInterface(),{api}=ui;
 await api.startGame({secret:reds});assert.equal(ui.draws(),0);
 for(const args of [[],[undefined],[{}]]){
  const draws=ui.draws();const result=plain(await api.startGame(...args));
  assert.equal(ui.draws(),draws+4);assert.deepEqual(result,{...initial,status:'playing'});assertBoard(ui,result);
 }
});

const invalidCodes=[
 ['invalid-type',null],['invalid-type',undefined],['invalid-type','rouge'],['invalid-type',new Array(4)],
 ['invalid-type',[r,null]],['invalid-type',[r,1,r,r]],['invalid-type',[r,undefined,r,r]],
 ['invalid-length',[]],['invalid-length',[r]],['invalid-length',[r,r,r,r,r]],
 ['invalid-color',[r,r,r,'Violet']],['invalid-color',[r,r,r,'violet ']],
 ['invalid-color',[r,r,r,'purple']],['invalid-color',[r,r,r,'#ff0000']],['invalid-color',[r,r,r,'']]
];
test('refus de proposition : ordre type, longueur, couleur et seule lastError change',async()=>{
 const ui=loadInterface(),{api}=ui;await api.startGame({secret:[r,r,b,o]});await api.submitGuess(reds);
 const before=business(state(api));
 for(const [code,guess]of invalidCodes){
  const result=plain(await api.submitGuess(guess));
  assert.equal(result.lastError.code,code);assert.ok(result.lastError.message);
  assert.deepEqual(business(result),before);assert.deepEqual(result,state(api));
  assert.equal(ui.element('message').textContent,result.lastError.message);assertBoard(ui,result);
 }
 assert.equal((await api.submitGuess(blues)).lastError,null);
});

test('startGame invalide rejette Error codée et préserve intégralement partie et interface',async()=>{
 const ui=loadInterface(),{api}=ui;await api.startGame({secret:reds});await api.submitGuess([r]);
 const before=state(api),view=ui.view(),draws=ui.draws();
 const options=[null,[],false,0,'',()=>{},new Date(),new Map(),Object.create({secret:reds}),{unknown:true},{secret:null,unknown:true},{[Symbol('inconnue')]:1}];
 for(const value of options){
  await assert.rejects(api.startGame(value),error=>error.name==='Error'&&error.code==='invalid-options'&&Boolean(error.message));
  assert.deepEqual(state(api),before);assert.equal(ui.view(),view);assert.equal(ui.draws(),draws);
 }
 for(const [code,secret]of invalidCodes){
  await assert.rejects(api.startGame({secret}),error=>error.name==='Error'&&error.code===code&&Boolean(error.message));
  assert.deepEqual(state(api),before);assert.equal(ui.view(),view);assert.equal(ui.draws(),draws);
 }
 await api.startGame(Object.create(null));assert.deepEqual(state(api),{...initial,status:'playing'});
});

test('les entrées héritées ne rendent pas un tableau creux valide',async()=>{
 const {api}=loadInterface();await api.startGame({secret:reds});
 const guess=[r,r,r,r];delete guess[1];const proto=Object.create(Array.prototype);proto[1]=r;Object.setPrototypeOf(guess,proto);
 assert.equal((await api.submitGuess(guess)).lastError.code,'invalid-type');
});

test('les entrées et tous les objets retournés sont indépendants de la partie',async()=>{
 const ui=loadInterface(),{api}=ui,secret=[r,r,b,v],guess=reds.slice();
 const started=await api.startGame({secret});secret.fill(o);started.history.push({});
 const result=await api.submitGuess(guess);guess.fill(o);const before=state(api),view=ui.view();
 result.history[0].guess[0]=o;result.history[0].result.wellPlaced=99;result.lastGuess[0]=o;result.lastResult.misplaced=99;
 result.history.push({});result.status='lost';
 assert.deepEqual(state(api),before);assert.equal(ui.view(),view);
 await api.submitGuess([r]);const error=api.getState().lastError;error.code='autre';assert.equal(api.getState().lastError.code,'invalid-length');
 const won=plain(await api.submitGuess([r,r,b,v]));assert.equal(won.status,'won');assertBoard(ui,won);
});

for(const invalidAtNine of [false,true])test('victoire au dixième essai'+(invalidAtNine?' avec refus à neuf essais':''),async()=>{
 const ui=loadInterface(),{api}=ui;await api.startGame({secret:reds});
 for(let i=0;i<9;i++)await api.submitGuess(blues);
 if(invalidAtNine){const refused=await api.submitGuess([r]);assert.equal(refused.lastError.code,'invalid-length');assert.equal(refused.attempts,9);}
 const result=plain(await api.submitGuess(reds));assert.equal(result.status,'won');assert.equal(result.attempts,10);assert.equal(result.history.length,10);assert.equal(result.lastError,null);assertBoard(ui,result);
 const refused=plain(await api.submitGuess(null));assert.equal(refused.lastError.code,'game-finished');assert.deepEqual(business(refused),business(result));assertBoard(ui,refused);
 const reset=plain(await api.startGame({secret:blues}));assert.deepEqual(reset,{...initial,status:'playing'});assertBoard(ui,reset);
});

test('défaite à dix, verrouillage prioritaire et redémarrage depuis lost',async()=>{
 const ui=loadInterface(),{api}=ui;await api.startGame({secret:reds});
 for(let i=0;i<10;i++)await api.submitGuess(blues);
 const result=state(api);assert.equal(result.status,'lost');assert.equal(result.attempts,10);assert.deepEqual(result.lastResult,{wellPlaced:0,misplaced:0});assertBoard(ui,result);
 for(const guess of [null,reds,[]]){
  const refused=plain(await api.submitGuess(guess));assert.equal(refused.lastError.code,'game-finished');assert.deepEqual(business(refused),business(result));
 }
 assert.deepEqual(plain(await api.startGame()),{...initial,status:'playing'});assertBoard(ui,state(api));
});

test('même partie dans les deux sens : API → écran → saisie utilisateur → API',async()=>{
 const ui=loadInterface(),{api}=ui;await api.startGame({secret:[r,r,b,o]});
 await api.submitGuess(reds);assertBoard(ui,state(api));
 ui.guess([r,r,b,o]);const won=state(api);assert.equal(won.status,'won');assert.equal(won.attempts,2);assert.equal(won.history.length,2);assertBoard(ui,won);
 ui.element('restart').click();assert.deepEqual(state(api),initial);assert.equal(ui.element('test-setup').hidden,false);
 ui.chooseSecret([r,r,b,o]);assert.equal(state(api).status,'playing');
 const result=plain(await api.submitGuess(reds));assert.deepEqual(result.lastResult,{wellPlaced:2,misplaced:0});assertBoard(ui,result);
 ui.element('test-toggle').click();assert.deepEqual(state(api),{...initial,status:'playing'});assert.equal(ui.element('test-toggle')['aria-checked'],'false');
});

test('les quatre violets sont autorisés, sans révélation indépendante même après victoire',async()=>{
 const ui=loadInterface(),{api}=ui;await api.startGame({secret:[vi,vi,vi,vi]});
 const result=plain(await api.submitGuess([vi,vi,vi,vi]));assert.equal(result.status,'won');assert.equal(result.lastError,null);assertBoard(ui,result);
 for(const label of ui.element('test-code').children)assert.equal(label.children[0].value,'');
});

test('une exception inattendue reste un rejet de fonctionnement',async()=>{
 const game=createGame({autoStart:false});const failure=new Error('Échec du rendu de test');
 const api=createAPI(game,()=>{throw failure;});await assert.rejects(api.startGame({secret:reds}),failure);
});
