const CACHE_NAME = 'interativa-v2';
const DATA_CACHE_NAME = 'interativa-data-v2';

// App shell + all report pages (pre-cached routes)
const APP_SHELL = [
  '/',
  '/index.html',
  '/VisualizarRelatorioVistoria',
  '/VisualizarRelatorioAnalise',
  '/VisualizarRelatorioKickOff',
  '/GaleriaRelatorio',
  '/VisualizarDiarioObra',
  '/VisualizarAprovacaoAmostra',
  '/VisualizarVistoriaTerminalidade',
  '/GaleriaVistoriaTerminalidade',
  '/VisualizarRelatorioSemanal',
  '/VisualizarRelatorioPrimeirosServicos',
  '/VisualizarInspecaoArCondicionado',
  '/VisualizarInspecaoHidrantes',
  '/VisualizarInspecaoSprinklers',
  '/VisualizarInspecaoAlarme',
  '/VisualizarInspecaoSDAI',
  '/VisualizarInspecaoCFTV',
  '/VisualizarInspecaoControleAcesso',
  '/VisualizarInspecaoEletrica',
  '/VisualizarInspecaoGas',
  '/VisualizarInspecaoHidraulica',
  '/VisualizarNaoConformidade',
  '/VisualizarAtaReuniao',
  '/VisualizarListaDocumentos',
  '/VisualizarListaDocumentosReport',
  '/VisualizarTermoAceite',
];

// Install: cache app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Cache routes individually, ignore failures (routes may not pre-exist as files)
      return Promise.allSettled(APP_SHELL.map((url) => cache.add(url).catch(() => null)));
    })
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== DATA_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Helper: is this a report/visualizar route?
function isReportRoute(url) {
  const reportPaths = [
    '/VisualizarRelatorio',
    '/GaleriaRelatorio',
    '/GaleriaVistoria',
    '/VisualizarDiario',
    '/VisualizarAprovacao',
    '/VisualizarVistoria',
    '/VisualizarInspecao',
    '/VisualizarNaoConformidade',
    '/VisualizarAtaReuniao',
    '/VisualizarLista',
    '/VisualizarTermo',
  ];
  return reportPaths.some((p) => url.pathname.startsWith(p));
}

// Fetch strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // API / data requests (Supabase, base44 API): Network first, cache fallback
  if (
    url.hostname.includes('supabase') ||
    url.pathname.includes('/api/') ||
    url.pathname.includes('/entities/') ||
    url.pathname.includes('/functions/') ||
    url.hostname.includes('base44')
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const cloned = response.clone();
            caches.open(DATA_CACHE_NAME).then((cache) => cache.put(request, cloned));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || new Response('{"error":"offline"}', { status: 503, headers: { 'Content-Type': 'application/json' } })))
    );
    return;
  }

  // Report pages: Network first with cache fallback (always serve fresh if possible)
  if (isReportRoute(url)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const cloned = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, cloned));
          }
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/index.html')))
    );
    return;
  }

  // All other assets (JS, CSS, images): Cache first, fallback to network
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const cloned = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, cloned));
        }
        return response;
      }).catch(() => caches.match('/index.html'));
    })
  );
});

// Background sync for offline queue
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-offline-queue') {
    event.waitUntil(syncOfflineQueue());
  }
});

async function syncOfflineQueue() {
  const clients = await self.clients.matchAll();
  clients.forEach((client) => client.postMessage({ type: 'SYNC_OFFLINE_QUEUE' }));
}

// Message handler: prefetch a list of URLs into data cache
self.addEventListener('message', (event) => {
  if (event.data?.type === 'PREFETCH_URLS') {
    const urls = event.data.urls || [];
    caches.open(DATA_CACHE_NAME).then((cache) => {
      urls.forEach((url) => {
        fetch(url)
          .then((res) => { if (res.ok) cache.put(url, res); })
          .catch(() => {});
      });
    });
  }
});
