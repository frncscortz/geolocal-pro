// ============================================================
// Service Worker - Geofence Local Pro
// Permite notificaciones en background y funcionamiento offline
// ============================================================

const CACHE_NAME = 'geofence-local-pro-v1';

// Evento de instalación
self.addEventListener('install', (event) => {
    console.log('[SW] Instalado');
    self.skipWaiting(); // Activar inmediatamente
});

// Evento de activación
self.addEventListener('activate', (event) => {
    console.log('[SW] Activado');
    event.waitUntil(self.clients.claim()); // Tomar control de todas las pestañas
});

// Evento de fetch (para funcionamiento offline)
self.addEventListener('fetch', (event) => {
    // Estrategia: Network first, fallback to cache
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // Clonar respuesta para guardar en cache
                const responseClone = response.clone();
                caches.open(CACHE_NAME).then((cache) => {
                    cache.put(event.request, responseClone);
                });
                return response;
            })
            .catch(() => {
                // Si no hay red, intentar desde cache
                return caches.match(event.request);
            })
    );
});

// Evento de push (para notificaciones futuras)
self.addEventListener('push', (event) => {
    const data = event.data ? event.data.json() : {};
    const title = data.title || 'Notificación';
    const options = {
        body: data.body || 'Tienes una nueva notificación',
        icon: data.icon || '/icon.png',
        badge: '/badge.png',
        vibrate: [200, 100, 200]
    };
    event.waitUntil(self.registration.showNotification(title, options));
});

// Evento de click en notificación
self.addEventListener('notificationclick', (event) => {
    console.log('[SW] Notificación clickeada:', event.notification.title);
    event.notification.close();
    // Aquí puedes abrir una URL específica si lo necesitas
});

console.log('[SW] Service Worker cargado');