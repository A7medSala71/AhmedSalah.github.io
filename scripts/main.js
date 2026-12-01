(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Project filter ---------- */
  const buttons = [...document.querySelectorAll('.ch-btn')];
  const projects = document.querySelectorAll('.proj');
  const status = document.getElementById('filter-status');

  function applyFilter(filter) {
    let shown = 0;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    projects.forEach((p) => {
      const match = filter === 'all' || p.dataset.ch === filter;
      p.hidden = !match;
      if (match) shown += 1;
    });
    if (status) {
      const btn = buttons.find((b) => b.dataset.filter === filter);
      status.textContent = filter === 'all'
        ? `Showing all ${shown} projects`
        : `Showing ${shown} ${btn ? btn.textContent.trim() : ''} projects`;
    }
  }
  buttons.forEach((btn) => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));

  // Channel keys in the hero jump to Projects with that channel selected.
  document.querySelectorAll('.chan[data-jump]').forEach((a) => {
    a.addEventListener('click', () => applyFilter(a.dataset.jump));
  });

  /* ---------- Experience: logic-analyzer view ---------- */
  const host = document.getElementById('analyzer');
  const jobs = [...document.querySelectorAll('.job[data-start]')];
  if (host && jobs.length) {
    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs = {}, text) => {
      const n = document.createElementNS(NS, tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      if (text != null) n.textContent = text;
      return n;
    };
    const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };

    const lanes = [
      { ch: 'ch1', label: 'Embedded and IoT', color: 'var(--ch1)' },
      { ch: 'ch2', label: 'Vision and ML', color: 'var(--ch2)' },
      { ch: 'ch3', label: 'LLMs and agents', color: 'var(--ch3)' },
      { ch: 'ch4', label: 'Software and data', color: 'var(--ch4)' },
    ];
    const t0 = new Date(2024, 0, 1), t1 = new Date(2027, 0, 1);
    const W = 1000, LABEL = 150, PADR = 10, BAR = 24, GAP = 5, LANE_PAD = 9, AXIS = 30;
    const x = (d) => LABEL + ((d - t0) / (t1 - t0)) * (W - LABEL - PADR);

    // Put overlapping jobs of one lane on separate rows.
    const items = jobs.map((li) => ({ li, ch: li.dataset.ch, s: toDate(li.dataset.start), e: toDate(li.dataset.end), name: li.dataset.short }));
    let y = 0;
    const laneGeo = lanes.map((lane) => {
      const rows = [];
      items.filter((it) => it.ch === lane.ch).sort((a, b) => a.s - b.s).forEach((it) => {
        let r = rows.findIndex((end) => end <= it.s);
        if (r === -1) { r = rows.length; rows.push(0); }
        rows[r] = it.e; it.row = r;
      });
      const n = Math.max(rows.length, 1);
      const h = LANE_PAD * 2 + n * BAR + (n - 1) * GAP;
      const geo = { ...lane, y, h };
      y += h + 6;
      return geo;
    });
    const H = y + AXIS;

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMinYMin meet' });

    // Year ticks
    for (let yr = 2024; yr <= 2027; yr++) {
      const tx = x(new Date(yr, 0, 1));
      svg.append(el('line', { x1: tx, x2: tx, y1: 0, y2: H - AXIS + 4, class: 'an-tick' }));
      if (yr < 2027) svg.append(el('text', { x: tx + 6, y: H - 10, class: 'an-tick-label' }, String(yr)));
    }

    laneGeo.forEach((lane) => {
      svg.append(el('rect', { x: LABEL, y: lane.y, width: W - LABEL - PADR, height: lane.h, rx: 4, class: 'an-lane-bg' }));
      svg.append(el('rect', { x: 0, y: lane.y + lane.h / 2 - 5, width: 10, height: 10, rx: 2, fill: lane.color }));
      svg.append(el('text', { x: 18, y: lane.y + lane.h / 2 + 4, class: 'an-lane-label' }, lane.label));
    });

    // "Now" marker
    const now = new Date();
    if (now > t0 && now < t1) {
      const nx = x(now);
      svg.append(el('line', { x1: nx, x2: nx, y1: -4, y2: H - AXIS + 4, class: 'an-now' }));
      svg.append(el('text', { x: nx - 6, y: H - 10, class: 'an-now-label', 'text-anchor': 'end' }, 'now'));
    }

    const pairs = [];
    items.forEach((it) => {
      const lane = laneGeo.find((l) => l.ch === it.ch);
      const bx = x(it.s), bw = Math.max(x(it.e) - bx, 6);
      const by = lane.y + LANE_PAD + it.row * (BAR + GAP);
      const g = el('g', { class: 'an-bar' });
      const r = el('rect', { x: bx, y: by, width: bw, height: BAR, rx: 3, fill: lane.color });
      if (!reduceMotion) {
        r.style.transformOrigin = `${bx}px ${by}px`;
      }
      g.append(r);
      const fits = it.name.length * 6.8 + 14 < bw;
      g.append(el('text', fits
        ? { x: bx + 7, y: by + 16 }
        : { x: bx + bw + 7, y: by + 16, class: 'outside' }, it.name));
      svg.append(g);
      pairs.push({ g, li: it.li });
    });

    host.append(svg);
    // On narrow screens the chart scrolls sideways: start at the most recent work.
    host.scrollLeft = host.scrollWidth;

    // Link bars and list items both ways.
    const focus = (pair, on) => {
      host.classList.toggle('has-focus', on);
      pairs.forEach((p) => {
        const hit = on && p === pair;
        p.g.classList.toggle('on', hit);
        p.li.classList.toggle('on', hit);
      });
    };
    pairs.forEach((p) => {
      p.g.addEventListener('mouseenter', () => focus(p, true));
      p.g.addEventListener('mouseleave', () => focus(p, false));
      p.g.addEventListener('click', () => p.li.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }));
      p.li.addEventListener('mouseenter', () => focus(p, true));
      p.li.addEventListener('mouseleave', () => focus(p, false));
    });
  }

  /* ---------- Current section in the nav ---------- */
  const navLinks = [...document.querySelectorAll('.nav-links a')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${en.target.id}`)));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => io.observe(s));
    // The hero and contact are not in the nav: entering them clears the marker.
    ['top', 'contact'].map((id) => document.getElementById(id)).filter(Boolean).forEach((s) => io.observe(s));
  }
})();
