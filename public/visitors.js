(() => {
  function countView() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', countView);
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
    fetch('/api/view', {method: 'POST', keepalive: true}).catch(() => {});
  }
  document.addEventListener('visibilitychange', countView);
  countView();

  const form = document.getElementById('visitor-form');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const input = form.elements.name;
    const name = input.value.trim();
    if (!name) { input.focus(); return; }
    const button = form.querySelector('button');
    const status = document.getElementById('visitor-status');
    button.disabled = true;
    try {
      const result = await fetch('/api/hello', {
        method: 'POST', headers: {'Content-Type': 'text/plain'}, body: name
      });
      if (!result.ok) throw new Error();
      status.textContent = 'Thanks for stopping by, ' + name + '!';
      input.disabled = true;
    } catch {
      status.textContent = 'Your hello didn’t go through. Please try again later.';
      button.disabled = false;
    }
  });
})();
