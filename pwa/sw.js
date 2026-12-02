/**
 * Service Worker for UG-SOC Portfolio
 * Provides offline functionality and performance optimization through caching
 */

const CACHE_NAME = 'ug-soc-v1.5.0';
const RUNTIME_CACHE = 'ug-soc-runtime-v1.5.0';

// Resources to cache immediately
const PRECACHE_URLS = [
    './',
    './index.html',
    './pages/blog.html',
    './pages/case-studies.html',
    './pages/tool-index.html',
    './pages/testimonials.html',
    './pages/vault.html',
    './pages/arc.html',
    './pages/log.html',
    './css/tailwind.min.css',
    './css/style.css',
    './js/scripts.js',
    './js/CommandPalette.js',
    './js/enhancements.js',
    './pwa/manifest.json',
    './assets/project-asllock.svg',
    './assets/project-secretjuice.svg',
    './assets/project-sejdacrack.svg',
    './assets/project-trackify.svg',
    './assets/project-sniprun.svg',
    './assets/project-syncmaster.svg',
    './assets/project-cyberpath.svg',
    './assets/project-skfitness.svg',
    './assets/project-rahulsoni.svg',
    './assets/project-secura.svg',
    './assets/project-finx.svg',
    './assets/project-meancli.svg',
    './assets/project-regymonitor.svg',
    './assets/project-zenflow.svg',
    './assets/project-ireader.svg',
    './assets/project-playground.svg',
    './assets/project-vidyarthi.svg',
    './assets/project-footo.svg',
    './assets/project-shalunutrition.svg',
    './assets/UmangGupta_Resume.pdf',
    './assets/resumes/UmangGupta_UI_UX_Designer_Resume.pdf',
    './assets/resumes/UmangGupta_Software_Developer_Resume.pdf',
    './assets/resumes/UmangGupta_Systems_Architect_Workflow_Resume.pdf',
    './assets/resumes/UmangGupta_Security_SOC_Resume.pdf',
    './pwa/icon.svg',
    './pwa/icon-72.png',
    './pwa/icon-96.png',
    './pwa/icon-128.png',
    './pwa/icon-144.png',
    './pwa/icon-152.png',
    './pwa/icon-192.png',
    './pwa/icon-256.png',
    './pwa/icon-384.png',
    './pwa/icon-512.png'
];

// Install event - cache resources safely
self.addEventListener('install', event => {
    console.log('[ServiceWorker] Install event');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('[ServiceWorker] Pre-caching offline resources');
                return Promise.allSettled(
                    PRECACHE_URLS.map(url =>
                        cache.add(url).catch(err => {
                            console.warn(`[ServiceWorker] Failed to cache ${url}:`, err);
                        })
                    )
                );
            })
            .then(() => self.skipWaiting())
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('[ServiceWorker] Activate event');
    
    const currentCaches = [CACHE_NAME, RUNTIME_CACHE];
    
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (!currentCaches.includes(cacheName)) {
                        console.log('[ServiceWorker] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
    // Skip cross-origin requests
    if (!event.request.url.startsWith(self.location.origin) && 
        !event.request.url.includes('cdn') && 
        !event.request.url.includes('fonts')) {
        return;
    }
    
    event.respondWith(
        caches.match(event.request).then(cachedResponse => {
            if (cachedResponse) {
                console.log('[ServiceWorker] Serving from cache:', event.request.url);
                return cachedResponse;
            }
            
            return caches.open(RUNTIME_CACHE).then(cache => {
                return fetch(event.request).then(response => {
                    // Cache successful responses
                    if (response.status === 200) {
                        cache.put(event.request, response.clone());
                    }
                    return response;
                }).catch(error => {
                    console.log('[ServiceWorker] Fetch failed:', error);
                    
                    // Return offline page for navigation requests
                    if (event.request.mode === 'navigate') {
                        return caches.match('./index.html');
                    }
                    
                    throw error;
                });
            });
        })
    );
});

// Background sync
self.addEventListener('sync', event => {
    if (event.tag === 'sync-portfolio') {
        console.log('[ServiceWorker] Background sync');
        event.waitUntil(syncPortfolio());
    }
});

async function syncPortfolio() {
    // Sync logic here
    console.log('[ServiceWorker] Syncing portfolio data');
}

// Push notifications (optional)
self.addEventListener('push', event => {
    if (event.data) {
        const data = event.data.json();
        const options = {
            body: data.body,
            icon: './icon-192.png',
            badge: './badge-72.png',
            vibrate: [200, 100, 200],
            data: {
                url: data.url || './'
            }
        };
        
        event.waitUntil(
            self.registration.showNotification(data.title, options)
        );
    }
});

// Notification click
self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    event.waitUntil(
        clients.openWindow(event.notification.data.url)
    );
});

console.log('[ServiceWorker] Loaded successfully');
