// Offline copy. Change VERSION every time you update the site.
const VERSION = 'marrowdeep-1';
const FILES = [
  "./",
  "a/fx.png",
  "a/m_boss.mp3",
  "a/m_calm.mp3",
  "a/m_fight.mp3",
  "a/pack.json",
  "a/pack_data.json",
  "a/sfx.json",
  "a/sfx_data.json",
  "a/t_barbarian.png",
  "a/t_dungeon.png",
  "a/t_knight.png",
  "a/t_mage.png",
  "a/t_rogue.png",
  "a/t_skeleton.png",
  "fonts/grenze-gotisch-latin-700-normal.woff2",
  "fonts/grenze-gotisch-latin-900-normal.woff2",
  "fonts/grenze-latin-500-normal.woff2",
  "fonts/grenze-latin-700-normal.woff2",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "js/audio.js",
  "js/core.js",
  "js/data.js",
  "js/fx.js",
  "js/game.js",
  "js/icons.js",
  "js/main.js",
  "js/pwa.js",
  "js/room.js",
  "js/ui.js",
  "lib/jsm/postprocessing/EffectComposer.js",
  "lib/jsm/postprocessing/MaskPass.js",
  "lib/jsm/postprocessing/Pass.js",
  "lib/jsm/postprocessing/RenderPass.js",
  "lib/jsm/postprocessing/ShaderPass.js",
  "lib/jsm/postprocessing/UnrealBloomPass.js",
  "lib/jsm/shaders/CopyShader.js",
  "lib/jsm/shaders/LuminosityHighPassShader.js",
  "lib/three.module.min.js",
  "manifest.webmanifest"
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('marrowdeep-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  }));
});
