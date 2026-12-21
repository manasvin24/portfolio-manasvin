(() => {
  const narrow = matchMedia('(max-width:720px)');

  function setupCases(layout) {
    const section = layout.closest('section');
    const slot = layout.querySelector('.case-slot');
    const rows = [...layout.querySelectorAll('[data-project]')];
    const cases = new Map(rows.map(row => [row.dataset.project, document.getElementById(row.dataset.project)]));
    const first = rows[0].dataset.project;
    let current = cases.has(location.hash.slice(1)) ? location.hash.slice(1) : first;

    function renderCases() {
      if (!narrow.matches && !current) current = first;
      for (const row of rows) {
        const id = row.dataset.project;
        const article = cases.get(id);
        const selected = id === current;
        if (narrow.matches || !selected) row.after(article);
        else slot.append(article);
        article.hidden = !selected;
        row.classList.toggle('active', selected);
        row.setAttribute('aria-controls', id);
        row.setAttribute('aria-expanded', String(selected));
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
        const previous = current;
        current = narrow.matches && id === current ? '' : id;
        const hash = '#' + (current || section.id);
        if (location.hash !== hash) history.pushState(null, '', hash);
        renderCases();
        if (narrow.matches && previous && current && row.getBoundingClientRect().top < 0) {
          row.scrollIntoView();
        }
      });
    }

    window.addEventListener('hashchange', () => {
      const id = location.hash.slice(1);
      if (cases.has(id)) {
        current = id;
        renderCases();
        const row = rows.find(row => row.dataset.project === id);
        (narrow.matches ? row : section).scrollIntoView();
      } else if (id === section.id) {
        current = first;
        renderCases();
      }
    });
    narrow.addEventListener('change', renderCases);
    renderCases();
  }

  document.documentElement.classList.add('js');
  document.querySelectorAll('.work-layout').forEach(setupCases);
})();
