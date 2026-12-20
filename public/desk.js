(() => {
  const rows = [...document.querySelectorAll('[data-project]')];
  const cases = new Map(rows.map(row => [row.dataset.project, document.getElementById(row.dataset.project)]));
  const slot = document.getElementById('case-slot');
  const narrow = matchMedia('(max-width:720px)');
  let current = cases.has(location.hash.slice(1)) ? location.hash.slice(1) : 'linkedin';

  function renderCases() {
    for (const row of rows) {
      const id = row.dataset.project;
      const article = cases.get(id);
      const selected = id === current;
      if (narrow.matches || !selected) row.after(article);
      else slot.append(article);
      article.hidden = !selected;
      row.classList.toggle('active', selected);
      row.setAttribute('aria-controls', id);
      if (selected) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
      row.querySelector('.row-icon').textContent = selected ? '−' : '+';
    }
  }

  for (const row of rows) {
    row.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const id = row.dataset.project;
      if (narrow.matches && id === current) {
        current = '';
        history.pushState(null, '', '#work');
      } else {
        current = id;
        if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
      }
      renderCases();
    });
  }
  function navigateCase() {
    const id = location.hash.slice(1);
    if (cases.has(id)) {
      current = id;
      renderCases();
      if (narrow.matches) document.querySelector('[data-project="' + id + '"]').scrollIntoView();
      else document.getElementById('work').scrollIntoView();
    } else if (id === 'work') {
      current = 'linkedin';
      renderCases();
    }
  }
  window.addEventListener('hashchange', navigateCase);
  narrow.addEventListener('change', renderCases);
  document.documentElement.classList.add('js');
  renderCases();

})();
