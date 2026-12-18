/* スマホアプリ「当番」のサービスワーカー（Ver12.199.0）
   ・Ver12.199.0：画面（toban.html）は、このスマホに残っている前のものをすぐ出し、うしろでネットから新しいものを取りに行って入れかえておく
     （前は、毎回ネットから取り終わるまで何も出なかった＝電波が弱いと「読み込んでいます…」のまま数秒待った）。
     新しい版が出たときは、画面の「自動で新しい版にする」（?upd= で版数を確かめて読み直す。Ver12.141.0）で、そのまま新しい版になる。
     スマホに残すときは、アドレスのうしろ（?k=… の個人QRの合言葉など）を外して残す
   ・残っていないとき（はじめて・消されたとき）は、今までどおりネットから取る
   ・当番や希望のデータ（Apps Script）にはさわらない
   ・Ver12.141.0：画面が新しい版をたしかめるとき（?upd=）は、通すだけ */
const CACHE = 'toban-12.199.0';
const FILES = ['toban.html', 'toban.webmanifest', 'toban-icon-192.png', 'toban-icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('toban-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !/\/toban[^/]*$/.test(u.pathname)) return;
  if (u.searchParams.has('upd')) return;   /* Ver12.141.0：新しい版があるかの確かめは、いつもネットから（ためない） */
  const key = u.origin + u.pathname;   /* Ver12.199.0：合言葉などのうしろの部分は残さない */
  const net = fetch(e.request);
  e.waitUntil(net.then(r => { if (r && r.ok) return caches.open(CACHE).then(x => x.put(key, r.clone())); }).catch(() => {}));   /* 取れた新しいものを残しておく（次に開いたとき用） */
  e.respondWith(caches.open(CACHE).then(x => x.match(key)).then(hit => {
    if (hit) return hit;   /* 残っていれば、すぐそれを出す（新しいものは、うしろで残しておく） */
    return net.catch(() => caches.match(e.request, {ignoreSearch:true}));
  }).catch(() => net));
});
