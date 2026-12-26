/* Historical Legacy: modalità TV della web app (26 dicembre 2026, richiesta dall'utente per una Samsung 65" del 2025).
   Caricato da hub/, da fam/ e dalla pagina del libro (lo inserisce fam/). Fuori dalle TV mostra solo, nella pagina Accesso
   e su schermi larghi, il pulsante «Modalità TV». Si accende da solo sui browser delle TV; a mano con ?tv=1 / ?tv=0 o con il pulsante.
   - testi ingranditi (zoom) come se lo schermo fosse largo 1200 punti
   - frecce del telecomando: evidenziano il prossimo elemento e scorrono la pagina; OK apre; Indietro chiude schede, foto e menù
   - se il browser usa il puntatore, le frecce restano al browser
   - codice di accesso su una tastiera a schermo */
(function(){
var CH='hl_tv',q=new URLSearchParams(location.search).get('tv'),sc=null;
try{if(q==='1'||q==='0')localStorage.setItem(CH,q);sc=localStorage.getItem(CH)}catch(e){}
if(q==='1'||q==='0')sc=q;
var UA=/SMART-?TV|TV Safari|Web0S|NetCast|HbbTV|Google ?TV|Android TV|BRAVIA|VIDAA|CrKey|\bAFT[A-Z]/i.test(navigator.userAgent);
var ON=sc==='1'||(sc!=='0'&&UA),D=document,R=D.documentElement,HUB=/\/hub\//.test(location.pathname);
window.HL_TVON=ON;
function pronto(f){D.readyState==='loading'?D.addEventListener('DOMContentLoaded',f):f()}
function interruttore(){
 var m=D.querySelector('.made');if(!HUB||!m||(!ON&&innerWidth<900))return;
 var b=D.createElement('button');b.type='button';b.className='tvsw';b.textContent=ON?'Esci dalla modalità TV':'Modalità TV';
 b.style.cssText='display:block;margin:0 auto 10px;background:none;border:0;color:inherit;font:inherit;text-decoration:underline;min-height:40px;cursor:pointer';
 b.onclick=function(){try{localStorage.setItem(CH,ON?'0':'1')}catch(e){}
  var p=new URLSearchParams(location.search);p.set('tv',ON?'0':'1');location.replace(location.pathname+'?'+p)};
 m.insertBefore(b,m.firstChild);
}
if(!ON){pronto(interruttore);return}

/* ---- aspetto ---- */
R.classList.add('tv');
function misura(){var z=Math.max(1,Math.min(3.4,innerWidth/1200));R.style.setProperty('--tvz',z);R.style.zoom=z}
misura();addEventListener('resize',misura);
var st=D.createElement('style');
st.textContent='html.tv{scroll-behavior:auto}'
+'.tv a:focus-visible,.tv button:focus-visible,.tv input:focus-visible,.tv summary:focus-visible,.tv .tvf{outline:4px solid #E0A93B!important;outline-offset:3px;border-radius:6px}'
+'.tv a,.tv button,.tv input,.tv summary{scroll-margin:90px 0 50px}'
+'.tv dialog a,.tv dialog button{scroll-margin:24px 0}'
+'.tv a[href^="mailto:"]{pointer-events:none;text-decoration:none}'
+'.tv #pdfl{display:none!important}.tv .wrap{padding-left:36px;padding-right:36px}'
+'.tv #lb img{max-height:calc(80vh / var(--tvz))}'
+'.tv dialog{max-height:calc(94vh / var(--tvz))}'
+'@media(min-width:1101px){.tv nav .theme.wide{display:none}.tv .nl.more{display:flex;margin-left:auto}.tv .nl.more .sm{display:inline}.tv .nl{padding:14px 8px}}'
+'#tvm{position:fixed;right:18px;bottom:16px;z-index:6;border:0;border-radius:999px;background:#24361C;color:#F1E3B8;padding:9px 18px;font:600 15px/1.2 "Source Serif 4",Georgia,serif;box-shadow:0 3px 14px rgba(0,0,0,.35)}'
+'.tvpunt #tvm{display:none}'
+'#tvp{position:fixed;left:0;top:0;right:0;bottom:0;visibility:hidden;pointer-events:none;z-index:-1}'
/* pagine Accesso e apertura del libro */
+'.tv body:not(:has(nav)){min-height:calc(100vh / var(--tvz))}'
+'.tvhub header{padding:14px 20px 12px}.tvhub header .lg{width:70px;height:48px;margin-bottom:4px}.tvhub h1{font-size:32px}.tvhub header p{display:none}'
+'.tvhub main{max-width:720px;padding-top:14px}.tvhub #list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}'
+'#tvk{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:7px;width:100%;max-width:560px}'
+'#tvk button{min-height:42px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink);font:600 19px/1 ui-monospace,Consolas,monospace;cursor:pointer}';
(D.head||R).appendChild(st);

/* ---- telecomando ---- */
var ultimo=null,ultR=null,tasto=0,modo='',px=null,py=null,probe,menu;
var SEL='a[href]:not([href^="mailto:"]),button:not([disabled]),input,summary';
function strato(){var d=D.querySelectorAll('dialog[open]');return d.length?d[d.length-1]:null}
function vivo(e){return e&&e.isConnected&&e!==D.body&&e!==R}
function fisso(e){return e===menu||(e.closest&&!!e.closest('nav'))}
function elementi(s){
 return Array.prototype.filter.call((s||D.body).querySelectorAll(SEL),function(e){
  if(e.closest('#sc'))return false;                       // i punti del grafico: troppi per le frecce
  if(!s&&e.closest('dialog'))return false;
  var d=e.closest('details:not([open])');if(d&&e.tagName!=='SUMMARY')return false;
  return true}).map(function(e){return {e:e,r:e.getBoundingClientRect(),f:!s&&fisso(e)}}).filter(function(x){return x.r.width>0&&x.r.height>0});
}
/* la parte visibile, nelle stesse unità dei rettangoli (con lo zoom cambiano da un browser all'altro: si misura) */
function banda(s){
 if(s){var r=s.getBoundingClientRect();return {t:r.top,b:r.bottom}}
 var v=probe.getBoundingClientRect(),n=D.querySelector('nav'),t=v.top,b=v.bottom;
 if(n){var k=n.getBoundingClientRect();if(k.bottom>v.top&&k.top<v.bottom){if(k.top<=v.top+4)t=k.bottom;else if(k.bottom>=v.bottom-4)b=k.top}}
 return {t:t,b:b};
}
function visibile(r,B){return r.bottom>B.t+12&&r.top<B.b-12}
function scorri(s,dir){var o=s||D.scrollingElement||R,p=o.scrollTop;o.scrollTop=p+(dir==='giu'?1:-1)*o.clientHeight*.45;return Math.abs(o.scrollTop-p)>1}
function vai(e){modo='tasti';if(ultimo&&ultimo!==e)ultimo.classList.remove('tvf');e.focus({preventScroll:true});e.classList.add('tvf');if(!fisso(e))e.scrollIntoView({block:'nearest',inline:'nearest'});ultimo=e;ultR=e.getBoundingClientRect()}
function migliore(l,c,dir){
 var w=null,m=1e9,vert=dir==='su'||dir==='giu';
 l.forEach(function(x){var r=x.r,d,g;
  if(vert){d=dir==='giu'?r.top-c.bottom:c.top-r.bottom;if((dir==='giu'?r.top+r.bottom<=c.top+c.bottom:r.top+r.bottom>=c.top+c.bottom)||d<-Math.min(r.height,c.height)*.5)return;
   g=Math.max(0,r.left-c.right,c.left-r.right);d=Math.max(0,d)+g*2+Math.abs(r.left-c.left)*.05}
  else{d=dir==='dx'?r.left-c.right:c.left-r.right;if(d<-Math.min(r.width,c.width)*.5||(dir==='dx'?r.left<=c.left:r.left>=c.left))return;
   g=Math.max(0,r.top-c.bottom,c.top-r.bottom);if(g>c.height*1.5+20)return;d=Math.max(0,d)+g*4+Math.abs(r.top-c.top)*.1}
  if(d<m){m=d;w=x}});
 return w;
}
function alMenu(){var n=D.querySelector('nav a.nl.on')||D.querySelector('nav a.nl');if(!n)return;vai(n);n.closest('nav').scrollIntoView({block:'nearest'})}
function primo(l,B,dir){
 var v=l.filter(function(x){return visibile(x.r,B)});if(!v.length)return null;
 v.sort(function(a,b){return (dir==='su'?b.r.top-a.r.top:a.r.top-b.r.top)||a.r.left-b.r.left});return v[0];
}
function muovi(dir){
 var s=strato(),B=banda(s),T=elementi(s),C=T.filter(function(x){return !x.f}),F=T.filter(function(x){return x.f}),a=D.activeElement,vert=dir==='su'||dir==='giu',x;
 var c=vivo(a)&&(s||D.body).contains(a)&&a!==s?a.getBoundingClientRect():(ultR&&ultimo&&!ultimo.isConnected?ultR:null);
 if(!s&&c&&vivo(a)&&fisso(a)){
  if(a===menu){if(dir==='sx'){x=migliore(C.filter(function(y){return visibile(y.r,B)}),c,'sx')||primo(C,B,'giu');if(x)vai(x.e)}else if(vert)scorri(s,dir);return}
  if(!vert){x=migliore(F.filter(function(y){return y.e!==menu}),c,dir);if(x)vai(x.e);return}
  x=migliore(C.filter(function(y){return visibile(y.r,B)}),c,dir)||null;
  if(x)vai(x.e);else scorri(s,dir);return;
 }
 if(!c||!visibile(c,B)){x=primo(C,B,dir);if(x)vai(x.e);else if(vert)scorri(s,dir);return}
 x=migliore(C.filter(function(y){return y.e!==a}),c,dir);
 if(!vert){if(x)vai(x.e);else if(dir==='dx'&&!s&&menu)vai(menu);return}
 if(x&&visibile(x.r,B)){vai(x.e);return}
 if(!scorri(s,dir))return;
 if(x&&visibile(x.e.getBoundingClientRect(),banda(s)))vai(x.e);
}
var FR={ArrowUp:'su',ArrowDown:'giu',ArrowLeft:'sx',ArrowRight:'dx',38:'su',40:'giu',37:'sx',39:'dx'};
addEventListener('keydown',function(e){
 var d=FR[e.key]||FR[e.keyCode],s=strato(),a=D.activeElement;
 if(d){
  if(modo==='puntatore'||e.altKey||e.ctrlKey||e.metaKey)return;
  if(s&&s.id==='lb'&&(d==='sx'||d==='dx'))return;                    // nelle foto le frecce le usa già l'album
  if(a&&a.tagName==='INPUT'&&!a.readOnly&&(d==='sx'||d==='dx')&&a.value)return;
  tasto=Date.now();e.preventDefault();e.stopPropagation();muovi(d);return;
 }
 if(e.key==='Enter'||e.keyCode===13){if(a&&a.id==='q'&&a.readOnly){e.preventDefault();scrivi(a)}return}
 if((e.keyCode===10009||e.keyCode===461||e.key==='GoBack'||e.key==='BrowserBack')&&s){e.preventDefault();e.stopPropagation();s.close()}
},true);
/* alcuni browser delle TV muovono un puntatore con le frecce: se il puntatore si sposta davvero subito dopo un tasto, le lasciamo a lui */
addEventListener('mousemove',function(e){
 var m=px!==null&&(e.screenX!==px||e.screenY!==py);px=e.screenX;py=e.screenY;
 if(!m)return;
 if(Date.now()-tasto<200&&tasto){modo='puntatore';R.classList.add('tvpunt')}
},true);
addEventListener('blur',function(e){if(e.target.classList)e.target.classList.remove('tvf')},true);
/* il campo di ricerca apre la tastiera della TV solo con OK, non quando ci si passa sopra con le frecce */
function scrivi(i){i.readOnly=false;i.blur();i.focus()}

pronto(function(){
 probe=D.createElement('div');probe.id='tvp';D.body.appendChild(probe);
 interruttore();
 var nav=D.querySelector('nav');
 if(nav){
  menu=D.createElement('button');menu.id='tvm';menu.type='button';menu.textContent='Menù ▲';menu.setAttribute('aria-label','Vai al menù del libro');
  menu.onclick=alMenu;D.body.appendChild(menu);
 }
 var cerca=D.getElementById('q');
 if(cerca){cerca.readOnly=true;cerca.addEventListener('click',function(){if(cerca.readOnly)scrivi(cerca)});cerca.addEventListener('blur',function(){setTimeout(function(){if(D.activeElement!==cerca)cerca.readOnly=true},0)})}
 /* Indietro chiude il menù Altro e le foto (le schede delle persone hanno già il loro indirizzo #p-…) */
 var viaLink=false;
 ['more','lb'].forEach(function(id){var d=D.getElementById(id);if(!d)return;
  var apri=d.showModal;d.showModal=function(){apri.call(d);viaLink=false;try{history.pushState({hltv:id},'')}catch(e){}};
  d.addEventListener('click',function(e){if(e.target.closest('a'))viaLink=true},true);
  d.addEventListener('close',function(){if(!viaLink&&history.state&&history.state.hltv===id)history.back()});
 });
 addEventListener('popstate',function(){['more','lb'].forEach(function(id){var d=D.getElementById(id);if(d&&d.open)d.close()})});
 /* se l'elemento evidenziato viene ridisegnato (filtri, albero, accessi rapidi) si evidenzia quello nello stesso posto */
 var att=0;
 new MutationObserver(function(){if(att)return;att=setTimeout(function(){att=0;
  if(modo!=='tasti'||!ultimo||ultimo.isConnected||vivo(D.activeElement)||!ultR)return;
  var s=strato();if(s)return;
  var w=null,m=1e9;elementi(null).forEach(function(x){var k=Math.abs(x.r.left-ultR.left)+Math.abs(x.r.top-ultR.top);if(k<m){m=k;w=x}});
  if(w&&m<120)vai(w.e)},30)}).observe(D.body,{childList:true,subtree:true});
 if(HUB)accesso();
});

/* ---- codice di accesso con la tastiera a schermo ---- */
function accesso(){
 R.classList.add('tvhub');
 var i=D.getElementById('cod'),k=D.createElement('div');k.id='tvk';k.setAttribute('role','group');k.setAttribute('aria-label','Tastiera');
 i.readOnly=true;i.setAttribute('inputmode','none');i.tabIndex=-1;i.style.pointerEvents='none';
 function metti(v){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}
 function lettera(c){metti(i.value+c);if(i.value.replace('-','').length>=10&&modo!=='puntatore')vai(D.getElementById('ent'))}
 function togli(){metti(i.value.replace(/-$/,'').slice(0,-1).replace(/-$/,''))}
 'ABCDEFGHJKMNPQRSTUVWXYZ23456789⌫'.split('').forEach(function(c){var b=D.createElement('button');b.type='button';b.textContent=c;
  if(c==='⌫')b.setAttribute('aria-label','Cancella');b.onclick=c==='⌫'?togli:function(){lettera(c)};k.appendChild(b)});
 D.getElementById('frm').insertBefore(k,D.getElementById('ent'));
 /* anche con una tastiera collegata alla TV */
 addEventListener('keydown',function(e){if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(/^[a-z0-9]$/i.test(e.key))lettera(e.key);else if(e.key==='Backspace'){e.preventDefault();togli()}});
 setTimeout(function(){if(!vivo(D.activeElement))vai(D.querySelector('#list .f')||k.firstChild)},50);
}
})();
