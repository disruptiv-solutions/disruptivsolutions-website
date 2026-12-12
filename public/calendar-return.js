const central = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', year: 'numeric', month: 'numeric', day: 'numeric',
});

export function decemberDay(date) {
  const [month, day, year] = central.format(date).split('/').map(Number);
  return year > 2026 ? 26 : year === 2026 && month === 12 ? Math.min(day, 26) : 0;
}

export function attachCalendar(link) {
  const date = link.querySelector('.calendar-date');
  const label = link.querySelector('.calendar-label');
  const home = link.getAttribute('href');
  const badge = date.textContent;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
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
    const playground = archived && home !== '/calendar';
    const titles = archived ? [playground ? 'Explore more apps' : '2026 calendar'] :
      ['25 Days of AI', 'Discover more apps', fresh ? 'Open today’s gift' : 'Explore the calendar'];
    if (motion.matches) index = 0;
    else if (advance && !link.matches(':hover, :focus') && link.getClientRects().length)
      index = (index + 1) % titles.length;

    const gift = fresh && index === 2;
    const title = titles[index];
    link.setAttribute('href', playground ? '/play' : gift ? '/calendar#today' : home);
    link.setAttribute('aria-label', playground ? title : title + ' — AI advent calendar');
    link.toggleAttribute('data-fresh', fresh);
    const number = playground ? '↗' : gift ? String(day) : badge;
    if (date.textContent !== number) date.textContent = number;
    if (label.textContent === title) return;
    label.textContent = title;
    if (!motion.matches && advance) {
      date.animate([{ transform: 'perspective(80px) rotateX(-85deg)' }, { transform: 'rotateX(0)' }],
        { duration: 460, easing: 'ease-out' });
      label.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }],
        { duration: 360, easing: 'ease-out' });
    }
  }

  const refresh = () => render();
  refresh();
  const timer = setInterval(() => { if (!document.hidden) render(true); }, 5000);
  const controller = new AbortController();
  const options = { signal: controller.signal };
  for (const event of ['storage', 'pageshow', 'focus']) window.addEventListener(event, refresh, options);
  motion.addEventListener('change', refresh, options);
  return () => { clearInterval(timer); controller.abort(); };
}
