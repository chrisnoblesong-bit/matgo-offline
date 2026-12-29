/* 오프라인 맞고 — Service Worker (완전 오프라인 PWA)
 * install: 앱 셸 + 아이콘 + 화투패 48장을 전부 precache
 * fetch: cache-first, 오프라인 폴백 포함
 * activate: 구버전 캐시 정리
 * rev 2026-12-29 (v4): 모션 1.5배속 + 폭탄·흔들기·특수 이벤트 대형 이펙트 반영 (캐시 이름 v4로 올림)
 * rev 2026-12-29 (v4-3): 흔들기 부채꼴을 배너 위쪽으로 더 올림(테이블 상단 25%) + 크기 100px — 재설치로 최신 index.html 다시 precache
 * rev 2026-12-29 (v5): 3인 고스톱 모드 + AI 4단계 난이도(하수·중수·고수·초고수) & 100점마다 해금 시스템 — 캐시 이름 v5로 올림
 */
const CACHE_NAME = 'matgo-offline-v5';
const PRECACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
  '/cards/m01_gwang.svg',
  '/cards/m01_hong.svg',
  '/cards/m01_pi1.svg',
  '/cards/m01_pi2.svg',
  '/cards/m02_bird.svg',
  '/cards/m02_hong.svg',
  '/cards/m02_pi1.svg',
  '/cards/m02_pi2.svg',
  '/cards/m03_gwang.svg',
  '/cards/m03_hong.svg',
  '/cards/m03_pi1.svg',
  '/cards/m03_pi2.svg',
  '/cards/m04_bird.svg',
  '/cards/m04_cho.svg',
  '/cards/m04_pi1.svg',
  '/cards/m04_pi2.svg',
  '/cards/m05_cho.svg',
  '/cards/m05_pi1.svg',
  '/cards/m05_pi2.svg',
  '/cards/m05_yeol.svg',
  '/cards/m06_chung.svg',
  '/cards/m06_pi1.svg',
  '/cards/m06_pi2.svg',
  '/cards/m06_yeol.svg',
  '/cards/m07_cho.svg',
  '/cards/m07_pi1.svg',
  '/cards/m07_pi2.svg',
  '/cards/m07_yeol.svg',
  '/cards/m08_bird.svg',
  '/cards/m08_gwang.svg',
  '/cards/m08_pi1.svg',
  '/cards/m08_pi2.svg',
  '/cards/m09_chung.svg',
  '/cards/m09_gukjin.svg',
  '/cards/m09_pi1.svg',
  '/cards/m09_pi2.svg',
  '/cards/m10_chung.svg',
  '/cards/m10_pi1.svg',
  '/cards/m10_pi2.svg',
  '/cards/m10_yeol.svg',
  '/cards/m11_gwang.svg',
  '/cards/m11_pi1.svg',
  '/cards/m11_pi2.svg',
  '/cards/m11_ssangpi.svg',
  '/cards/m12_bigwang.svg',
  '/cards/m12_rain.svg',
  '/cards/m12_ssangpi.svg',
  '/cards/m12_yeol.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('matgo-offline-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok && res.type === 'basic') {
            cache.put(req, res.clone());
          }
          return res;
        }).catch(() => {
          if (req.mode === 'navigate') {
            return cache.match('/index.html').then((r) => r || cache.match('/'));
          }
          return new Response('오프라인 상태입니다.', {
            status: 503,
            statusText: 'Offline',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        });
      })
    )
  );
});
