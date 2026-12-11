const V='juv-train-v16';
const SHELL=['./','index.html','exercises.js','coach.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','art3d/dumbbell.png','art3d/shoe.png','art3d/flame.png','art3d/kettlebell.png','art3d/plate.png','art3d/shaker.png','art3d/stopwatch.png','art3d/bottle.png','art3d/headphones.png','art3d/flag.png','art3d/mat.png','art3d/roller.png','art3d/medal.png','art3d/medal_big.png','art3d/digits/g0.png','art3d/digits/g1.png','art3d/digits/g2.png','art3d/digits/g3.png','art3d/digits/g4.png','art3d/digits/g5.png','art3d/digits/g6.png','art3d/digits/g7.png','art3d/digits/g8.png','art3d/digits/g9.png','art3d/mascot/sad.webp','art3d/mascot/sad_end.png','art3d/mascot/cheer.webp','art3d/mascot/cheer_end.png','art3d/mascot/flex.webp','art3d/mascot/flex_end.png','art3d/mascot/point.webp','art3d/mascot/point_end.png','art3d/mascot/run.webp','art3d/mascot/stop.webp','art3d/mascot/turn.webp','art3d/mascot/sleepy.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin===location.origin){
    // network first so plan updates arrive, cache when offline
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
  }else if(/fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r})));
  }
});
