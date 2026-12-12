const central = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', year: 'numeric', month: 'numeric', day: 'numeric',
});

export function decemberDay(date) {
  const [month, day, year] = central.format(date).split('/').map(Number);
  return year > 2026 ? 32 : year === 2026 && month === 12 ? day : 0;
}

export function attachCalendar(link) {
  const date = link.querySelector('.calendar-date');
  const label = link.querySelector('.calendar-label');
  const fromApp = link.getAttribute('href') !== '/calendar' || link.hasAttribute('data-calendar-app');
  const badge = date.textContent;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const paper = new Image();
  if (!motion.matches && decemberDay(new Date()) <= 25) paper.src = "/calendar-paper.webp";
  let index = 0;
  let lastDay;
  let opened = false;

  function render(advance = false) {
    const day = decemberDay(new Date());
    if (day !== lastDay) {
      index = 0;
      lastDay = day;
    }

    try {
      const saved = JSON.parse(localStorage.advent2026 || '[]');
      opened = Array.isArray(saved) && saved.includes(day);
    } catch { opened = true; }

    const archived = day > 25;
    const fresh = day > 0 && !archived && !opened;
    const playground = archived && fromApp;
    const titles = archived ? [playground ? 'Explore more apps' : '2026 calendar'] :
      ['25 Days of AI', 'Discover more apps', fresh ? 'See today’s door' : 'Explore the calendar'];
    if (motion.matches) index = 0;
    else if (advance && !link.matches(':hover, :focus') && link.getClientRects().length)
      index = (index + 1) % titles.length;

    const gift = fresh && index === 2;
    const title = titles[index];
    const swap = () => {
      link.setAttribute('href', playground ? '/play' : '/calendar');
      link.setAttribute('aria-label', playground ? title : title + ' — AI advent calendar');
      link.toggleAttribute('data-fresh', fresh);
      const number = playground ? '↗' : gift ? String(day) : badge;
      if (date.textContent !== number) date.textContent = number;
      if (label.textContent !== title) label.textContent = title;
    };
    if (advance && !motion.matches && paper.naturalWidth && label.textContent !== title) crumple(link, paper, swap);
    else swap();
  }

  const refresh = () => render();
  refresh();
  const timer = setInterval(() => { if (!document.hidden) render(true); }, link.closest('.ocean-header') && matchMedia('(max-width:749px)').matches ? 6500 : 5000);
  const controller = new AbortController();
  const options = { signal: controller.signal };
  for (const event of ['storage', 'pageshow', 'focus']) window.addEventListener(event, refresh, options);
  motion.addEventListener('change', refresh, options);
  return () => { clearInterval(timer); controller.abort(); };
}

// Eight illustrated stops, played forward and backward with a hold at the ball.
function crumple(link, paper, swap) {
  const sheet = document.createElement('canvas');
  const ctx = sheet.getContext('2d');
  if (!ctx) { swap(); return; }
  const width = sheet.width = link.clientWidth * 2;
  sheet.height = 112;
  sheet.setAttribute('aria-hidden', 'true');
  link.append(sheet);
  link.setAttribute('data-folding','');
  const start = performance.now();
  let frame = -1;
  function tick(now) {
    const step = Math.max(0, Math.floor((now - start) / 60));
    if (step >= 8 && frame < 8) swap();
    if (step >= 17) {
      sheet.remove();
      link.removeAttribute('data-folding');
      link.style.removeProperty('--ink-opacity');
      link.style.removeProperty('--ink-scale');
      return;
    }
    if (step !== frame) {
      const pose = Math.min(step, 7, 16-step);
      // Fit the flat ticket to the link, preserving the round silhouette at the end.
      const size = width + (360 - width) * (pose / 7) ** 2;
      ctx.clearRect(0, 0, width, 112);
      ctx.drawImage(paper, 0, pose * 112, 360, 112, (width-size)/2, 0, size, 112);
      link.style.setProperty('--ink-opacity', Math.max(0, 1-pose/3));
      link.style.setProperty('--ink-scale', 1-pose*.05);
      frame = step;
    }
    requestAnimationFrame(tick);
  }
  tick(start);
}
