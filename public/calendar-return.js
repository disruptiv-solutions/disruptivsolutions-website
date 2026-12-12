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
    const swap = () => {
      link.setAttribute('href', playground ? '/play' : gift ? '/calendar#today' : home);
      link.setAttribute('aria-label', playground ? title : title + ' — AI advent calendar');
      link.toggleAttribute('data-fresh', fresh);
      const number = playground ? '↗' : gift ? String(day) : badge;
      if (date.textContent !== number) date.textContent = number;
      if (label.textContent !== title) label.textContent = title;
    };
    if (advance && !motion.matches && label.textContent !== title) crumple(link, swap);
    else swap();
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

// A small, deterministic mesh keeps the same creases on the way in and out.
function crumple(link, swap) {
  const sheet = document.createElement('canvas');
  const ctx = sheet.getContext('2d');
  if (!ctx) { swap(); return; }
  const w = link.clientWidth, h = link.clientHeight;
  sheet.width = w * 2;
  sheet.height = h * 2;
  sheet.setAttribute('aria-hidden', 'true');
  link.append(sheet);
  let seed = 71;
  const noise = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5;
  const cols = 10, rows = 5;
  const vertices = [];
  for (let y = 0; y <= rows; y++) {
    for (let x = 0; x <= cols; x++) {
      const u = (x + (x && x < cols ? noise() * .8 : 0)) / cols - .5;
      const v = (y + (y && y < rows ? noise() * .8 : 0)) / rows - .5;
      const radius = 37 / Math.max(1, Math.hypot(u, v) * 1.85);
      vertices.push({ x: u*w, y: v*h, endX: u*radius + noise()*8,
        endY: v*radius + noise()*7, depth: noise()*12, shade: noise()*75 - v*34 });
    }
  }
  function draw(t) {
    ctx.setTransform(2, 0, 0, 2, w, h);
    ctx.clearRect(-w/2, -h/2, w, h);
    ctx.rotate(-.21*t);
    const points = vertices.map(p => [
      p.x*(1-t) + p.endX*t + p.depth*Math.sin(Math.PI*t),
      p.y*(1-t) + p.endY*t + p.depth*Math.sin(Math.PI*t)*.5
    ]);
    function facet(a,b,c,red=false) {
      const shade = Math.round(vertices[a].shade * Math.sqrt(t));
      ctx.fillStyle = ctx.strokeStyle = red ? '#e2202a' :
        'rgb(' + (239+shade) + ',' + (231+shade) + ',' + (224+shade) + ')';
      ctx.lineWidth = .75;
      ctx.beginPath();
      ctx.moveTo(...points[a]);
      ctx.lineTo(...points[b]);
      ctx.lineTo(...points[c]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    for (let i=0; i<rows*(cols+1); i++) {
      if (i%(cols+1)===cols) continue;
      const j=i+cols+1;
      facet(i,i+1,j);
      facet(j+1,j,i+1,j+1===points.length-1);
    }
    link.style.setProperty('--ink-opacity', Math.max(0, 1-t*3));
    link.style.setProperty('--ink-scale', 1-t);
  }
  link.setAttribute('data-folding','');
  const start = performance.now();
  let frame = -1;
  function tick(now) {
    const next = Math.max(0, Math.min(16, Math.floor((now-start)/50)));
    if (next >= 8 && frame < 8) swap();
    if (next === 16) {
      sheet.remove();
      link.removeAttribute('data-folding');
      link.style.removeProperty('--ink-scale');
      link.style.removeProperty('--ink-opacity');
      return;
    }
    if (next !== frame) draw(Math.sin(Math.PI*next/16) ** 2);
    frame = next;
    requestAnimationFrame(tick);
  }
  tick(start);
}
