// Keeps the app on the device. Made by build/build.py: run it after changing any file.
// Files: 84700e1100d5d921
const V='dance-cycle-56';const FILES=["./", "app.js", "apple-touch-icon.png", "content.js", "dance.js", "data.js", "extra.js", "figure.js", "fonts/carlito-b.woff2", "fonts/carlito.woff2", "fonts/gelasio-b.woff2", "fonts/gelasio-i.woff2", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "library.js", "manifest.webmanifest", "massage.js", "more.js", "moves.js", "playlists.js", "poses.js", "turn.js", "unwork.js", "weave.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('dance-cycle-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
