'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');

// DOM minimal pour les tests d'intégration ; ne valide pas le rendu du navigateur.
function loadInterface(search='?test=1'){
 class Element{
  constructor(){
   this.children=[];this.listeners={};this.disabled=false;this.hidden=false;this.textContent='';this.value='';
   this.classList={remove(){},toggle(){}};
  }
  append(...items){this.children.push(...items);}
  replaceChildren(...items){this.children=[...items];}
  setAttribute(name,value){this[name]=value;}
  addEventListener(name,fn){this.listeners[name]=fn;}
  click(){if(!this.disabled)this.listeners.click?.();}
  focus(){}
  showModal(){this.open=true;}
  close(){this.open=false;}
 }
 const root=path.join(__dirname,'..'),nodes=new Map();
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const [,id]of html.matchAll(/id="([^"]+)"/g)){
  if(nodes.has(id))throw new Error('Identifiant HTML dupliqué : '+id);
  nodes.set(id,new Element());
 }
 let draws=0;
 const context={URLSearchParams,location:{search},crypto:{getRandomValues(buffer){buffer[0]=(draws++)%6;return buffer;}},document:{
  getElementById(id){if(!nodes.has(id))throw new Error('Élément HTML absent : '+id);return nodes.get(id);},
  createElement(){return new Element();},createTextNode(text){return text;}
 }};
 context.window=context;vm.createContext(context);
 const scripts=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(match=>match[1]);
 for(const source of scripts)vm.runInContext(fs.readFileSync(path.join(root,source),'utf8'),context,{filename:source});
 const element=id=>nodes.get(id);
 function view(){
  return JSON.stringify({title:context.document.title,nodes:[...nodes.entries()]},(key,value)=>key==='listeners'||key==='classList'?undefined:value);
 }
 function chooseSecret(colors){
  colors.forEach((color,i)=>{element('test-code').children[i].children[0].value=color;});
  element('test-start').click();
 }
 function guess(colors){
  colors.forEach((color,i)=>{
   element('slots').children[i].click();
   element('palette').children[['rouge','bleu','vert','jaune','orange','violet'].indexOf(color)].click();
  });
  element('submit').click();
 }
 return {api:context.codeSecretTest,context,element,view,chooseSecret,guess,draws:()=>draws};
}
const plain=value=>JSON.parse(JSON.stringify(value));
module.exports={loadInterface,plain};
