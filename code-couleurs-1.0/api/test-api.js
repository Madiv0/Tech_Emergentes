'use strict';
(function(root){
 const engine=typeof module!=='undefined'&&module.exports?require('../game.js'):root.CodeCouleurs;

 // Cet adaptateur reçoit la partie de l'interface : il n'en crée jamais une autre.
 function createAPI(game,onChange=()=>{}){
  function getConfig(){
   return {apiVersion:'0.2',rulesVersion:'code-couleurs-1.0',secretLength:engine.SECRET_LENGTH,
    maxAttempts:engine.MAX_ATTEMPTS,allowDuplicates:true,colors:[...engine.COLORS]};
  }
  function getState(){
   const state=game.snapshot();
   const history=state.history.map(row=>({guess:[...row.guess],result:{wellPlaced:row.wellPlaced,misplaced:row.misplaced}}));
   const last=history.at(-1);
   return {status:state.status==='setup'?'not-started':state.status,attempts:state.attempts,history,
    lastGuess:last?[...last.guess]:null,lastResult:last?{...last.result}:null,
    lastError:state.lastError?{...state.lastError}:null};
  }
  async function startGame(options){
   let secret;
   if(options!==undefined){
    const proto=options!==null&&typeof options==='object'?Object.getPrototypeOf(options):undefined;
    const plain=proto===null||(proto!==undefined&&Object.getPrototypeOf(proto)===null);
    if(!plain||Array.isArray(options)||Reflect.ownKeys(options).some(key=>key!=='secret')){
     throw Object.assign(new Error('Utilisez un objet ne contenant que la clé facultative secret.'),{code:'invalid-options'});
    }
    if(Object.prototype.hasOwnProperty.call(options,'secret')){
     const candidate=options.secret;
     const error=engine.validateCode(candidate);
     if(error)throw Object.assign(new Error(error.message),{code:error.code});
     secret=candidate;
    }
   }
   game.reset(secret);
   onChange('start');
   return getState();
  }
  async function submitGuess(guess){
   const result=game.submit(guess);
   onChange('submit',result);
   return getState();
  }
  return Object.freeze({version:'0.2',getConfig,startGame,submitGuess,getState});
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={createAPI};
 else root.CodeSecretTestAdapter=Object.freeze({createAPI});
})(globalThis);
