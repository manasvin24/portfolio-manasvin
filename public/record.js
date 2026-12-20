(() => {
  const record = document.getElementById('record');
  const panel = document.getElementById('record-player');
  const status = document.getElementById('record-status');
  const closeButton = document.getElementById('close-record');
  let controller, sdk, loading = false, timer, generation = 0;
  function close() {
    generation++;
    clearTimeout(timer);
    timer = undefined;
    panel.hidden = true;
    record.setAttribute('aria-expanded', 'false');
    if (controller) {
      controller.destroy();
      controller = null;
    }
    document.getElementById('spotify-slot').replaceChildren();
  }
  function createPlayer() {
    if (panel.hidden) return;
    const active = generation;
    const slot = document.createElement('div');
    document.getElementById('spotify-slot').replaceChildren(slot);
    sdk.createController(slot, {uri:'spotify:track:3o7fRP0dbeTZHTyos2YdIz', width:'100%', height:152}, player => {
      if (active !== generation) { player.destroy(); return; }
      controller = player;
      player.addListener('ready', () => {
        if (active !== generation) return;
        status.textContent = 'Press play if the preview doesn’t start.';
        player.play();
      });
      function playing() {
        if (active !== generation || timer !== undefined) return;
        status.textContent = 'Playing an 8-second preview.';
        timer = setTimeout(close, 8000);
      }
      player.addListener('playback_started', playing);
      player.addListener('playback_update', ({data}) => {
        if (!data.isPaused && !data.isBuffering) playing();
      });
    });
  }
  window.onSpotifyIframeApiReady = api => { sdk = api; createPlayer(); };
  function open() {
    if (!panel.hidden) { controller?.play(); return; }
    panel.hidden = false;
    record.setAttribute('aria-expanded','true');
    status.textContent = 'Loading the Spotify player…';
    if (sdk) { createPlayer(); return; }
    if (loading) return;
    loading = true;
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.onerror = () => {
      loading = false;
      close();
      panel.hidden = false;
      record.setAttribute('aria-expanded', 'true');
      status.textContent = 'Spotify couldn’t load. You can open the song below.';
    };
    document.head.append(script);
  }
  record.addEventListener('click', open);
  record.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse' && matchMedia('(hover:hover)').matches) open();
  });
  closeButton.addEventListener('click', () => { close(); record.focus({preventScroll:true}); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) { close(); record.focus({preventScroll:true}); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !panel.hidden) close(); });
  window.addEventListener('pagehide', () => { if (!panel.hidden) close(); });
})();
