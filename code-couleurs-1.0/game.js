'use strict';
(function(root){
const COLORS=Object.freeze(['rouge','bleu','vert','jaune','orange','violet']);
const SECRET_LENGTH=4;
const MAX_ATTEMPTS=10;
function validateCode(code){
 if(!Array.isArray(code))return {code:'invalid-type',message:'Utilisez un tableau de quatre couleurs.'};
 for(let i=0;i<code.length;i++){
  if(!Object.prototype.hasOwnProperty.call(code,i)||typeof code[i]!=='string')return {code:'invalid-type',message:'Choisissez une couleur pour chacun des quatre emplacements.'};
 }
 if(code.length!==SECRET_LENGTH)return {code:'invalid-length',message:'Une proposition doit contenir exactement quatre couleurs.'};
 if(code.some(c=>!COLORS.includes(c)))return {code:'invalid-color',message:code.includes('')?'Choisissez une couleur pour chacun des quatre emplacements.':'Couleur non autorisée : utilisez rouge, bleu, vert, jaune, orange ou violet.'};
 return null;
}
function validationError(error){return Object.assign(new TypeError(error.message),{code:error.code});}
function score(secret,guess){
 const error=validateCode(secret)||validateCode(guess);if(error)throw validationError(error);
 let wellPlaced=0,misplaced=0;const left=[],right=[];
 for(let i=0;i<4;i++){if(secret[i]===guess[i])wellPlaced++;else{left.push(secret[i]);right.push(guess[i]);}}
 for(const color of right){const i=left.indexOf(color);if(i!==-1){misplaced++;left.splice(i,1);}}
 return {wellPlaced,misplaced};
}
function randomIndex(){const b=new Uint32Array(1);do{root.crypto.getRandomValues(b);}while(b[0]>=4294967292);return b[0]%6;}
function createGame({autoStart=true}={}){
 let secret=null,history=[],status='setup',lastError=null;
 function snapshot(){return {status,attempts:history.length,remaining:MAX_ATTEMPTS-history.length,history:history.map(r=>({guess:[...r.guess],...r.clue})),secret:status==='playing'||!secret?null:[...secret],lastError:lastError?{...lastError}:null};}
 function reset(code){
  if(code!==undefined){const error=validateCode(code);if(error)throw validationError(error);}
  secret=code===undefined?Array.from({length:SECRET_LENGTH},()=>COLORS[randomIndex()]):[...code];
  history=[];status='playing';lastError=null;return snapshot();
 }
 function prepareTest(){secret=null;history=[];status='setup';lastError=null;return snapshot();}
 function submit(guess){
  const error=status==='setup'?{code:'game-not-started',message:'Démarrez une partie avant de proposer des couleurs.'}
   :status!=='playing'?{code:'game-finished',message:'La partie est terminée. Lancez une nouvelle partie.'}:validateCode(guess);
  if(error){lastError={...error};return {ok:false,error:error.message,...snapshot()};}
  const clue=score(secret,guess);history.push({guess:[...guess],clue});
  lastError=null;
  if(clue.wellPlaced===SECRET_LENGTH)status='won';else if(history.length===MAX_ATTEMPTS)status='lost';
  return {ok:true,...snapshot()};
 }
 if(autoStart)reset();return Object.freeze({submit,reset,snapshot,prepareTest});
}
const api=Object.freeze({COLORS,SECRET_LENGTH,MAX_ATTEMPTS,validateCode,score,createGame});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CodeCouleurs=api;
})(globalThis);
