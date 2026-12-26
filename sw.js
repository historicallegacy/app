// Historical Legacy: salva l'app sul telefono, così si apre anche senza rete (i libri cifrati li conserva la pagina fam/).
const V='hl-a45a79d086',FILES=["fam/index.html", "hub/index.html", "icone/apple-touch-icon.png", "icone/icona-192.png", "icone/icona-512.png", "index.html", "manifest.webmanifest", "tv.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!=='hl-caratteri'&&n!=='hl-dati').map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.origin===location.origin&&u.pathname.indexOf('/dati/')>=0)return;  // dati cifrati: dalla rete, li gestisce fam/
 if(u.origin===location.origin){
  // pagine e immagini dalla copia sul telefono (senza ?sys=...), se manca dalla rete
  e.respondWith(caches.open(V).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r))));
 }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
  // caratteri: salvati alla prima apertura con la rete
  e.respondWith(caches.open('hl-caratteri').then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{c.put(r,x.clone());return x}))));
 }
});
