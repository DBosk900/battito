#!/usr/bin/env python3
"""Crea docs/, la versione di Battito da installare sul telefono e usare senza internet."""
import hashlib, json, pathlib, shutil
R = pathlib.Path(__file__).parent; A = R / 'docs'
if A.exists(): shutil.rmtree(A)
(A / 'suoni').mkdir(parents=True); (A / 'caratteri').mkdir()
s = (R / 'index.html').read_text()

def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80])
    s = s.replace(a, b)

r('width=device-width,initial-scale=1">', '''width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Battito"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#1c0f2b"><meta name="description" content="Studio musicale da telefono per rock, jazz e blues.">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="icon" type="image/png" href="icon-192.png">''')
i = s.index('<meta name="claude:search"'); s = s[:i] + s[s.index('>', i) + 2:]
i = s.index('<link rel="stylesheet" href="https://fonts.googleapis.com'); s = s[:i] + s[s.index('>', i) + 2:]
r('<style>\n', '''<style>
@font-face{font-family:Figtree;font-weight:300 900;font-display:swap;src:url(caratteri/figtree.woff2) format("woff2")}
@font-face{font-family:Shrikhand;font-weight:400;font-display:swap;src:url(caratteri/shrikhand.woff2) format("woff2")}
''')
r('</style>', '''main{padding-top:env(safe-area-inset-top,0px)}@media(display-mode:standalone){html{min-height:calc(100% + env(safe-area-inset-top,0px))}}#inst{margin:12px 0 0;padding:12px 14px;border-radius:12px;background:var(--off)}
</style>''')
r('<footer>', '<p id="inst" hidden></p>\n<footer>')
r('</body></html>', '''<script>
{
  const e=document.getElementById('inst'),app=navigator.standalone||matchMedia('(display-mode:standalone)').matches;
  if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{if(!app){e.textContent='Pronto anche senza internet. Per installarlo: tocca Condividi, poi Aggiungi alla schermata Home.';e.hidden=false}}).catch(()=>{});
  if('serviceWorker'in navigator&&location.protocol!=='file:'){
    // versione nuova: si attiva quando lo chiedi, mai mentre registri
    const g=document.getElementById('agg'),b=document.getElementById('aggb');let chiesto=false,ult=Date.now();
    navigator.serviceWorker.ready.then(r=>{const v=()=>{if(r.waiting&&navigator.serviceWorker.controller)g.hidden=false};v();r.addEventListener('updatefound',()=>{const n=r.installing;n&&n.addEventListener('statechange',v)});
      b.onclick=()=>{if(document.querySelector('.rec.on')){g.firstElementChild.textContent='Finisci prima la registrazione, poi aggiorna.';return}chiesto=true;b.disabled=true;if(r.waiting)r.waiting.postMessage('attiva');else location.reload()};
      document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-ult>18e5){ult=Date.now();r.update().catch(()=>{})}})});
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(chiesto)location.reload()});
  }
  if(app&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
}
</script></body></html>''')
(A / 'index.html').write_text(s)
for f in ('app.js', 'motore.js', 'spartito.js', 'dal.js', 'maestro.js', 'cattura.js', 'mp3.js', 'lame.js'): shutil.copy(R / f, A / f)
for f in ('apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'): shutil.copy(R / 'app' / f, A / f)
for f in (R / 'app' / 'caratteri').iterdir(): shutil.copy(f, A / 'caratteri' / f.name)
for f in (R / 'suoni').iterdir():
    if f.name != 'chjazz.mp3': shutil.copy(f, A / 'suoni' / f.name)
(A / 'manifest.webmanifest').write_text(json.dumps({
    'id': './', 'name': 'Battito', 'short_name': 'Battito', 'lang': 'it', 'description': 'Studio musicale da telefono per rock, jazz e blues.',
    'start_url': './', 'scope': './', 'display': 'standalone', 'orientation': 'any', 'background_color': '#1c0f2b', 'theme_color': '#1c0f2b', 'categories': ['music'],
    'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'}, {'src': 'icon-maskable.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]}, ensure_ascii=False, indent=1))
tutti = sorted(str(f.relative_to(A)) for f in A.rglob('*') if f.is_file() and f.suffix != '.txt')
audio = [f for f in tutti if f.startswith('suoni/')]; base = [f for f in tutti if f not in audio]
h = lambda l: hashlib.sha256(b''.join(f.encode() + (A / f).read_bytes() for f in l)).hexdigest()[:10]
# i suoni hanno un deposito a parte: un aggiornamento dell'app non li scarica di nuovo
(A / 'sw.js').write_text("""// Salva Battito sul dispositivo. Una nuova versione si attiva alla riapertura o con Aggiorna ora.
const V='battito-app-%s',U='battito-suoni-%s',F=%s,G=%s;
const metti=(n,l)=>caches.open(n).then(c=>Promise.all(l.map(async u=>{if(!await c.match(u))await c.add(new Request(u,{cache:'reload'}))})));
self.addEventListener('install',e=>e.waitUntil(Promise.all([metti(V,F),metti(U,G)])));
self.addEventListener('message',e=>{if(e.data==='attiva')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('battito-')&&n!==V&&n!==U).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const u=e.request.mode==='navigate'?'./':e.request;e.respondWith(caches.open(V).then(c=>c.match(u,{ignoreSearch:true})).then(r=>r||caches.open(U).then(c=>c.match(u,{ignoreSearch:true}))).then(r=>r||fetch(e.request)))});
""" % (h(base), h(audio), json.dumps(['./'] + [f for f in base if f != 'index.html']), json.dumps(audio)))
print('versione', h(base), 'suoni', h(audio), sum(f.stat().st_size for f in A.rglob('*') if f.is_file()) // 1024, 'KB')
