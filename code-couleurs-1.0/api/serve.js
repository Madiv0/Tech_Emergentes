'use strict';
// Serveur de fichiers statiques de vérification, limité à la boucle locale.
// L'API du jeu ne lui envoie aucune requête métier.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const files=new Map([
 ['/index.html','text/html'],['/styles.css','text/css'],['/game.js','application/javascript'],
 ['/app.js','application/javascript'],['/api/test-api.js','application/javascript'],
 ['/api/browser-tests.html','text/html'],['/api/browser-tests.js','application/javascript']
]);
const port=Number(process.argv[2]||8000);
const server=http.createServer((request,response)=>{
 let route;
 try{route=new URL(request.url,'http://127.0.0.1').pathname;}catch{response.writeHead(400);response.end();return;}
 // Permet de contrôler aussi les chemins d'un site de projet GitHub Pages.
 if(route.startsWith('/code-couleurs-1.0/'))route=route.slice('/code-couleurs-1.0'.length);
 if(route==='/')route='/index.html';
 if(!['GET','HEAD'].includes(request.method)){response.writeHead(405);response.end();return;}
 const type=files.get(route);
 if(!type){response.writeHead(404);response.end();return;}
 fs.readFile(path.join(root,route.slice(1)),(error,content)=>{
  if(error){response.writeHead(500);response.end();return;}
  response.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'});
  response.end(request.method==='HEAD'?undefined:content);
 });
});
server.on('error',error=>{console.error(error.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log('Vérification locale : http://127.0.0.1:'+port+'/code-couleurs-1.0/api/browser-tests.html'));
