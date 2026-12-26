// 오프라인 캐시. 게임을 고치면 build_pwa.py를 다시 돌려 버전을 바꾼다.
const V='nyang-f601ab306f';
const CORE=['./','index.html','search/','search/index.html','common.js','plus.js','voice.js','privacy.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  const main=u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname)&&new URL('./',location).pathname===u.pathname.replace(/index\.html$/,'');
  if(r.mode==='navigate'&&main){ // 캣타워 첫 화면: 새 버전 우선, 오프라인이면 캐시
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('index.html',c));return res}).catch(()=>caches.match('index.html')));return}
  if(u.pathname.endsWith('/version.txt'))return; // 새 버전 확인은 늘 인터넷에서
  if(u.origin===location.origin&&(r.mode==='navigate'||/\/(search|pang|merge|jump|room|run|factory)\/|(common|plus|voice)\.js$/.test(u.pathname))){ // 다른 게임과 공통 코드: 새 버전 우선
    e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r)));return}
  if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})))}
});
