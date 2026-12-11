(() => {
  const install = document.getElementById('installApp'), update = document.getElementById('updateApp'), status = document.getElementById('appStatus');
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let promptEvent = null, registration = null, reloading = false, applying = false;
  function refreshInstall() { install.hidden = standalone(); }
  refreshInstall();
  matchMedia('(display-mode: standalone)').addEventListener?.('change', refreshInstall);
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEvent = e; refreshInstall(); });
  window.addEventListener('appinstalled', () => { promptEvent = null; install.hidden = true; status.textContent = 'Application installée.'; });
  install.addEventListener('click', async () => {
    if (promptEvent) {
      const event = promptEvent; promptEvent = null;
      try { await event.prompt(); const choice = await event.userChoice; if(choice.outcome === 'accepted') { install.hidden = true; status.textContent = 'Installation acceptée.'; } } catch { status.textContent = 'Utilisez le menu du navigateur pour installer Astra Complex.'; }
    } else {
      status.textContent = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
        ? 'Dans Safari : Partager, puis Sur l’écran d’accueil.'
        : 'Dans le menu du navigateur, choisissez Installer l’application (ou Ajouter au Dock sur Safari).';
    }
  });
  const ready = () => { update.classList.add('update-ready'); update.textContent = 'Mise à jour disponible • Installer'; status.textContent = 'Une nouvelle version est prête.'; };
  if (!('serviceWorker' in navigator) || !isSecureContext) { update.disabled = true; status.textContent = 'Installation hors ligne et mises à jour nécessitent HTTPS.'; return; }
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (applying && !reloading) { reloading = true; location.reload(); } });
  function watch(reg) {
    if (reg.waiting && navigator.serviceWorker.controller) ready();
    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) ready(); });
    });
  }
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => { registration = reg; watch(reg); }).catch(() => { status.textContent = 'Mode hors ligne indisponible.'; });
  update.addEventListener('click', async () => {
    if (!registration) { status.textContent = 'Le service de mise à jour n’est pas encore disponible.'; return; }
    if (!navigator.onLine && !registration.waiting) { status.textContent = 'Connectez-vous pour vérifier les mises à jour.'; return; }
    update.disabled = true;
    try {
      if (!registration.waiting) { status.textContent = 'Vérification…'; await registration.update(); }
      if (registration.waiting) {
        applying = true; status.textContent = 'Installation de la nouvelle version…'; registration.waiting.postMessage({type:'SKIP_WAITING'});
      } else if (registration.installing) { status.textContent = 'Téléchargement de la nouvelle version…'; }
      else { status.textContent = 'Astra Complex est à jour.'; }
    } catch { status.textContent = 'Vérification impossible. Réessayez en ligne.'; }
    finally { update.disabled = false; }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && registration && navigator.onLine) registration.update().catch(() => {}); });
})();