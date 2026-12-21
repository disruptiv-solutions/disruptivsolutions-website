// Each drawing is a whole paper cel. Only its location, scale and orientation
// change in the hero. The leading bird shares the Stage film's exposure sheet.
const bound = (x: number, min = 0, max = 1) => Math.max(min, Math.min(max, x));
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const smooth = (x: number) => bound(x) ** 2 * (3 - 2 * bound(x));
const pi = Math.PI;
const lift = 286 / 24;
const release = 1.48;
type Throw = { x: number; y: number; direction: number; time: number; arc: number; speed: number };

export function paperToss(video: HTMLVideoElement, canvas: HTMLCanvasElement, launch: HTMLButtonElement) {
  const hero = canvas.parentElement!;
  const stage = video.dataset.cut === 'stage';
  const events = stage ? ['timeupdate','playing','pause','emptied','seeked'] : [];
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const art = new Image();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const queue: Throw[] = [];
  let width = 0, height = 0, left = 0, top = 0, unit = 0;
  let raf = 0, active = false, loaded = false, serial = 0;
  const resize = new ResizeObserver(measure);
  const visible = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (!active) queue.length = 0;
    wake();
  });
  function measure() {
    const box = canvas.getBoundingClientRect();
    const stage = video.getBoundingClientRect();
    width = box.width;
    height = box.height;
    left = stage.left - box.left;
    top = stage.top - box.top;
    unit = stage.width / 800;
    const ratio = Math.min(devicePixelRatio, 2, 3000 / Math.max(width, 1));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
    wake();
  }
  function cel(i: number, x: number, y: number, scale: number, direction: number, angle = 0) {
    ctx!.save();
    ctx!.translate(x, y);
    ctx!.rotate(angle);
    ctx!.scale(-direction, 1);
    ctx!.drawImage(art, (i % 4) * 320, Math.floor(i / 4) * 320, 320, 320,
      -scale / 2, -scale / 2, scale, scale);
    ctx!.restore();
  }
  function iansCrane(t: number) {
    // The source bird has just cleared Ian's hand. Continue from the exact
    // breast position in the film and let it glide through the full section.
    const p = bound((t - lift) / 2.83);
    const beat = 11 + (t - lift) * 12;
    const size = lerp(122, width < 761 ? 178 : 160, smooth(p * 1.7));
    const x = lerp(left + 324 * unit, -120 * unit, .46 * p + .54 * p * p);
    const from = top + (139 - 122 * 70 / 263) * unit;
    const air = width < 761 ? top + unit * 202 : Math.max(size * unit * .69, height * .133);
    const y = lerp(from, air, smooth(p * 2.4)) +
      Math.sin(p * pi * 2) * 26 * unit + Math.sin(beat * pi / 6) * 8 * unit * smooth(p * 6) +
      smooth((p - .72) / .28) * 86 * unit;
    cel(16 + Math.floor(beat + .001) % 12, x, y, size * unit * 320 / 263, -1);
  }
  function fly(paper: Throw, t: number) {
    const { direction: d, arc, speed } = paper;
    const x0 = paper.x * width, y0 = paper.y * height;
    const size = bound(width * .113, 88, 154);
    if (reduced.matches) {
      ctx!.globalAlpha = bound((1.1 - t) * 4);
      cel(29, x0, y0, size, d);
      ctx!.globalAlpha = 1;
      return t < 1.1;
    }
    const cx = bound(x0 + d * Math.min(width * .14, 172), size * .6, width - size * .6);
    const cy = bound(y0 - height * (.13 + arc * .065), size * .76, height * .78);
    if (t < .54) {
      // Gravity pulls the spinning ball back down just as the folds loosen.
      const u = t / .54;
      const rise = Math.min(113, height * .18, Math.min(y0, cy) * .68);
      cel(40 + Math.floor(u * 9) % 4, lerp(x0, cx, 1 - (1-u) ** 1.55),
        lerp(y0, cy, u) - 4 * rise * u * (1 - u),
        size * lerp(.53, .7, u), d, d * pi * 2 * u);
      return true;
    }
    const x1 = cx + d * size * .18, y1 = cy - size * .08;
    if (t < release) {
      const u = (t - .54) / (release - .54);
      const drawing = Math.floor(u * 16);
      cel(drawing, lerp(cx,x1,u), lerp(cy,y1,u) + size * .086 * Math.sin(u * pi),
        size * (.95 + .1 * Math.sin(pi * u)), d);
      return true;
    }
    const age = t - release;
    const u = bound(age / speed);
    const x = lerp(x1, d === 1 ? width + size : -size, u * (.28 + .72 * u));
    const lane = width < 761 ? bound(y1 - 112, 65, height * .72) : height * (.13 + .1 * arc);
    const y = lerp(y1, lane, smooth(u * 2.4)) +
      Math.sin(u * pi * 2.6) * size * .26 + Math.sin(age * 6.8) * size * .06 +
      smooth((u - .62) / .38) * height * (.12 + .13 * arc);
    const beat = (4 + Math.floor(age * (12 + arc * 3))) % 12;
    cel(28 + beat, x, Math.max(size * .45, y), size * (.94 + .15 * Math.sin(u * pi)), d,
      d * (-.13 * Math.sin(u * pi * 2) + .07));
    return u < 1;
  }
  function paint(now: number) {
    raf = 0;
    ctx!.clearRect(0, 0, width, height);
    const t = video.currentTime;
    const crossing = stage && t >= lift && t < 14.8 && video.readyState >= 2 && !reduced.matches;
    if (crossing) {
      if (!video.style.clipPath) video.style.clipPath = 'polygon(50% 0,100% 0,100% 100%,0 100%,0 75%,50% 75%)';
      iansCrane(t);
    } else if (video.style.clipPath) video.style.clipPath = '';
    for (let i = 0; i < queue.length; ) {
      if (fly(queue[i], Math.max(0, now - queue[i].time) / 1000)) i++;
      else queue.splice(i, 1);
    }
    if (queue.length || (stage && !video.paused && t > 11.35 && t < 14.85)) wake();
  }
  function wake() {
    if (loaded && active && !raf && !document.hidden) raf = requestAnimationFrame(paint);
  }
  function toss(event: MouseEvent) {
    const target = event.target;
    if (!loaded || !(target instanceof Element) || event.defaultPrevented || event.button !== 0) return;
    const direct = launch.contains(target);
    if (!direct && (target.closest('a,button,video,select,input,textarea,[role="button"]') ||
      !window.getSelection()?.isCollapsed)) return;
    const box = canvas.getBoundingClientRect();
    const button = launch.getBoundingClientRect();
    const keyboard = direct && event.detail === 0;
    const x = ((keyboard ? button.left + button.width * .5 : event.clientX) - box.left) / width;
    const y = ((keyboard ? button.top : event.clientY) - box.top) / height;
    if (queue.length >= 5) queue.shift();
    queue.push({ x, y, time: performance.now(), arc: (++serial * .618) % 1,
      direction: x > .5 ? -1 : 1, speed: bound(width / 405, 1.9, 3.25) });
    wake();
  }
  art.onload = () => {
    loaded = true;
    launch.hidden = false;
    measure();
  };
  art.src = '/brand/toss/paper-cels.webp';
  resize.observe(hero);
  resize.observe(video);
  visible.observe(hero);
  hero.addEventListener('click', toss);
  for (const name of events) video.addEventListener(name,wake);
  document.addEventListener('visibilitychange', wake);
  reduced.addEventListener('change',wake);
  return () => {
    art.onload = null;
    cancelAnimationFrame(raf);
    resize.disconnect();
    visible.disconnect();
    hero.removeEventListener('click', toss);
    for (const name of events) video.removeEventListener(name,wake);
    document.removeEventListener('visibilitychange', wake);
    reduced.removeEventListener('change',wake);
    video.style.clipPath = '';
  };
}
