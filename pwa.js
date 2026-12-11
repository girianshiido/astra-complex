(() => {
  const install = document.getElementById('installApp'), update = document.getElementById('updateApp'), status = document.getElementById('appStatus');
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let promptEvent = null, registration = null, reloading = false, applying = false, statusTimer;
  const notify = (message, persistent = false) => { clearTimeout(statusTimer); status.textContent = message; if (!persistent) statusTimer = setTimeout(() => { status.textContent = ''; }, 6500); };
  const setUpdateLabel = text => { update.setAttribute('aria-label', text); update.title = text; };
  function refreshInstall() { install.hidden = standalone(); }
  refreshInstall();
  matchMedia('(display-mode: standalone)').addEventListener?.('change', refreshInstall);
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEvent = e; refreshInstall(); });
  window.addEventListener('appinstalled', () => { promptEvent = null; install.hidden = true; notify('Application installée.'); });
  install.addEventListener('click', async () => {
    if (promptEvent) {
      const event = promptEvent; promptEvent = null;
      try { await event.prompt(); const choice = await event.userChoice; if(choice.outcome === 'accepted') { install.hidden = true; notify('Installation acceptée.'); } } catch { notify('Utilisez le menu du navigateur pour installer Astra Complex.'); }
    } else {
      notify(/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
        ? 'Dans Safari : Partager, puis Sur l’écran d’accueil.'
        : 'Dans le menu du navigateur, choisissez Installer l’application (ou Ajouter au Dock sur Safari).', true);
    }
  });
  const ready = () => { update.classList.add('update-ready'); setUpdateLabel('Installer la mise à jour disponible'); notify('Une nouvelle version est disponible.'); };
  if (!('serviceWorker' in navigator) || !isSecureContext) { update.disabled = true; notify('Installation hors ligne et mises à jour nécessitent HTTPS.'); return; }
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (applying && !reloading) { reloading = true; location.reload(); } });
  function watch(reg) {
    if (reg.waiting && navigator.serviceWorker.controller) ready();
    const watchWorker = worker => { if (!worker) return; const check = () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) ready(); }; worker.addEventListener('statechange', check); check(); };
    watchWorker(reg.installing);
    reg.addEventListener('updatefound', () => watchWorker(reg.installing));
  }
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => { registration = reg; watch(reg); if (navigator.onLine) reg.update().catch(() => {}); }).catch(() => { notify('Mode hors ligne indisponible.'); });
  update.addEventListener('click', async () => {
    if (!registration) { notify('Le service de mise à jour n’est pas encore disponible.'); return; }
    if (!navigator.onLine && !registration.waiting) { notify('Connectez-vous pour vérifier les mises à jour.'); return; }
    update.disabled = true; update.classList.add('update-checking');
    try {
      if (!registration.waiting) { notify('Vérification…'); await registration.update(); }
      if (registration.waiting) {
        if (!document.getElementById('homeScreen').classList.contains('active') && !document.getElementById('titleScreen').classList.contains('active') && !confirm('Installer la mise à jour ? La série en cours sera interrompue.')) return;
        applying = true; notify('Installation de la nouvelle version…', true); registration.waiting.postMessage({type:'SKIP_WAITING'});
      } else if (registration.installing) { notify('Téléchargement de la nouvelle version…'); }
      else { notify('Astra Complex est à jour.'); }
    } catch { notify('Vérification impossible. Réessayez en ligne.'); }
    finally { update.disabled = false; update.classList.remove('update-checking'); }
  });
  const check = () => { if (!document.hidden && registration && navigator.onLine) registration.update().catch(() => {}); };
  document.addEventListener('visibilitychange', check);
  window.addEventListener('online', check);
  setInterval(check, 60000);
})();