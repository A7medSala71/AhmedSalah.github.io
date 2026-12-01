// Project filter: channel buttons show one area of work at a time.
(() => {
  const buttons = document.querySelectorAll('.ch-btn');
  const projects = document.querySelectorAll('.proj');
  const status = document.getElementById('filter-status');
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

      let shown = 0;
      projects.forEach((p) => {
        const match = filter === 'all' || p.dataset.ch === filter;
        p.hidden = !match;
        if (match) shown += 1;
      });

      if (status) {
        status.textContent = filter === 'all'
          ? `Showing all ${shown} projects`
          : `Showing ${shown} ${btn.textContent.trim()} projects`;
      }
    });
  });
})();
