// Exposure numbers in the corresponding 24 fps films.
export type FoldEdition = 'fold' | 'fold-v3' | 'fold-v2';
// Presentation ticks from work/fold-ink/pace.cjs. The last 95 drawing
// ticks now take 107 ticks so the wingbeats stay with the camera.
export const inkTiming = { invite: 322, touch: 394, poster: 459, release: 501, flightRate: 95 / 107 };
const inkPivots = [
  [187, 247], [182, 271], [180, 287],
  [187, 263], [182, 263], [180, 264],
  [187, 235], [182, 235], [180, 235],
];
export const foldTiming = { invite: 209, touch: 262, poster: 293, release: 315 };
// Register each hand-drawn wing pose at the crease beneath the neck.
const pivots = [
  [196, 209], [193, 223], [190, 232],
  [196, 206], [193, 205], [190, 205],
  [196, 182], [193, 182], [189, 182],
];
// New atlas. Register on the neck/body fold, independently of the wing tips.
const paperPivots = [
  [201, 206], [195, 223], [192, 231],
  [201, 209], [195, 209], [192, 209],
  [201, 184], [195, 184], [192, 184],
];
// Continue the downstroke, gather height, then stretch out the glide.
// Times are in film frames. Only the drawing changes on these beats.
const strokes = [
  [0, 6], [2, 8], [4, 8], [12, 0], [14, 0], [20, 8],
  [22, 8], [31, 0], [33, 0], [39, 7], [46, 4],
  [54, 3], [60, 1], [67, 7], [76, 3],
];
// A quick push off the palms, another stroke to climb, then longer
// glides. The folded paper carries its weight through the turns.
const foldStrokes = [
  [0, 6], [2, 8], [3, 8], [10, 0], [12, 0], [17, 8], [19, 8],
  [28, 0], [30, 0], [36, 7], [42, 4], [49, 4], [57, 1],
  [59, 1], [66, 7], [72, 4], [78, 4], [85, 2],
];
// The final filmed Fold pose is already partway through the downstroke.
// Carry it into the full-width layer without opening the wings again.
const inkStrokes = [[0, 7], ...foldStrokes.slice(1)];
// Start on the same frontal poses as the release in the film. If the
// second sheet hasn't arrived, finish on this view for the whole pass.
const phoneStrokes = [
  [0, 7], [2, 8], [5, 6], [10, 1], [12, 0], [14, 1], [20, 8],
  [23, 7], [31, 1], [33, 0], [35, 1], [42, 8], [45, 7],
  [54, 2], [57, 1], [60, 2], [66, 6], [73, 4], [81, 3], [86, 2],
];
// The first 10 cels turn the breast, neck and tail into profile.
// Cels 10–18 are the profile stroke, from raised to fully folded down.
const phoneTurn = [
  [38, 0], [42, 2], [46, 5], [50, 8], [52, 9], [54, 15],
  [56, 13], [59, 10], [60, 10], [64, 15], [67, 18], [69, 18],
  [74, 15], [79, 14], [86, 13],
];
// On the wide path, turn on the second recovery as Ian looks up.
// Be in profile before the text, then use a deeper beat to clear it.
const desktopTurn = [
  [25, 0], [29, 2], [34, 6], [38, 9], [41, 15],
  [45, 12], [48, 10], [50, 10], [56, 16], [59, 18],
  [61, 18], [67, 15], [73, 15], [80, 13], [86, 12],
];
const turnPivot = [109 * 420 / 256, 150 * 420 / 256];
function wingAt(frame: number, beats: number[][]) {
  const i = beats.findIndex(([at]) => at > frame);
  if (i < 1) return 3;
  const [start, from] = beats[i - 1], [end, to] = beats[i];
  return Math.round(mix(from, to, (frame - start) / (end - start)));
}
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
function ease(p: number) {
  const u = Math.min(1, Math.max(0, p));
  return u * u * (3 - 2 * u);
}

export function hybridFlight(video: HTMLVideoElement, bird: HTMLCanvasElement, interactive = false, edition?: FoldEdition) {
  const polished = Boolean(edition);
  const ink = edition === 'fold';
  const redrawn = edition === 'fold-v3';
  const release = (ink ? inkTiming.release : polished ? foldTiming.release : 299) / 24;
  const duration = polished ? 85 / 24 : 3.16;
  const hero = bird.parentElement!;
  const tag = hero.querySelector('p');
  const headline = ink ? hero.querySelector('h1') : null;
  const ctx = bird.getContext('2d');
  if (!ctx) return;
  const sheet = new Image();
  const turnSheet = new Image();
  let turnReady = false, frontalOnly = false;
  let width = 0, left = 0, top = 0, unit = 0, clearance = 0, tagRight = 0;
  let titleTop = 0, titleHeight = 0, titleCenter = 0;
  let raf = 0, previous = -1, cue = 0;
  let released = false;

  function measure() {
    const box = hero.getBoundingClientRect();
    const scene = video.getBoundingClientRect();
    width = box.width;
    left = scene.left - box.left;
    top = scene.top - box.top;
    // The phone camera at release maps cel coordinates to (128 + .97x, .97y - 6).
    const wideFilm = ink && window.matchMedia('(max-width: 760px)').matches;
    if (ink && width && !turnSheet.src) {
      turnSheet.onload = () => { turnReady = true; };
      turnSheet.src = wideFilm ? '/brand/ink/phone-bank.webp' : '/brand/ink/desktop-bank.webp';
    }
    if (wideFilm) {
      left += 128 * scene.width / 1024;
      top -= 6 * scene.width / 1024;
    }
    unit = scene.width * (wideFilm ? .97 / 1024 : 1 / 800);
    const label = tag?.getBoundingClientRect();
    clearance = (label?.top ?? box.top + box.height * .15) - box.top;
    tagRight = (label?.right ?? box.left + box.width * .31) - box.left;
    const title = headline?.getBoundingClientRect();
    if (title) {
      titleTop = title.top - box.top;
      titleHeight = title.height;
      titleCenter = title.left - box.left + title.width * .5;
    }
    sync();
  }

  function draw(elapsed: number) {
    const phone = width <= 760;
    // Leave a beat for Ian's reaction after the shorter phone crossing.
    const p = elapsed / duration * (phone && ink ? 1.12 : 1);
    if (p >= 1) {
      bird.hidden = true;
      return;
    }
    const frame = p * duration * 24;
    const turn = phone ? phoneTurn : desktopTurn;
    const pastTurn = ink && frame >= turn[0][0];
    if (pastTurn && !turnReady) frontalOnly = true;
    const turning = pastTurn && !frontalOnly;
    const poses = turning ? turn : ink && phone ? phoneStrokes : ink ? inkStrokes : polished ? foldStrokes : strokes;
    const index = wingAt(frame, poses);
    const cel = turning ? index + 9 : index;
    if (previous !== cel) {
      const columns = turning ? 5 : 3;
      const tile = turning ? turnSheet.naturalWidth / columns : 420;
      ctx!.clearRect(0, 0, 420, 420);
      ctx!.drawImage(turning ? turnSheet : sheet, index % columns * tile,
        Math.floor(index / columns) * tile, tile, tile, 0, 0, 420, 420);
      previous = cel;
    }

    const [pivotX, pivotY] = turning ? turnPivot : (ink ? inkPivots : redrawn ? paperPivots : pivots)[index];
    // Match the chest on the last launch cel. It is already moving up.
    const startX = left + (ink ? 171 : redrawn ? 232 : polished ? 235 : 245) * unit;
    const startY = top + (ink ? 261 : redrawn ? 249 : polished ? 290 : 279) * unit;
    const launchSize = ink ? 301 : 341;
    const lift = Math.min(1, elapsed / (phone ? 1.32 : 1.42));
    const rise = 1 - (1 - lift) ** 2;
    const coast = ease((elapsed - 1.4) / 1.72);
    const swell = Math.sin(Math.PI * coast);
    const beat = Math.sin(elapsed * Math.PI * 2 / .82) * 6 * unit * (1 - lift);
    let x, y, size, angle;
    if (polished) {
      const climb = Math.min(1, elapsed / (phone ? 1.34 : 1.63));
      const progress = 1 - (1 - climb) ** 2;
      const glide = ease((p - .38) / .62);
      const pulse = unit * (6 * Math.sin(2 * Math.PI * elapsed / .74) * (1 - climb)
        + 9 * Math.sin(2 * Math.PI * glide));
      if (phone && ink && titleHeight) {
        // Continue the filmed leftward drift, rise through the middle,
        // then coast away over the first line. Keep the neck upright.
        const drift = p * Math.exp(-13 * p);
        const bank = Math.max(0, (p - .46) / .54);
        const retreat = ease((p - .065) / .63);
        const span = Math.min(width * .218, 114);
        x = mix(startX, width * .545, ease((p - .055) / .43))
          - width * .65 * drift - (width * .545 + span * .78) * bank * bank * (1.55 - .55 * bank);
        // Each downstroke adds lift just after the wings pass level.
        // The last beat levels out into a bank without a stop at the top.
        const height = startY - (titleTop + titleHeight * .24);
        const climb = 1 - (1 - p) ** 1.74;
        const push = .48 * ease((frame - 14) / 12) + .37 * ease((frame - 35) / 13)
          + .15 * ease((frame - 59) / 13);
        y = startY - height * (.82 * climb + .18 * push) + titleHeight * .15 * ease((p - .8) / .2);
        size = mix(launchSize * unit, span, retreat)
          + unit * 15 * Math.sin(Math.PI * ease(p / .24));
        angle = -.17 * Math.sin(Math.PI * ease(p / .47))
          + .31 * Math.sin(Math.PI * ease((p - .38) / .52));
      } else if (phone) {
        // The phone layout stacks the CTAs over the scene. Bank in the
        // pocket between the cap and the edge before sweeping out.
        const progressX = .12 * p + .88 * p ** 3.35;
        x = startX - (startX + 181 * unit) * progressX;
        y = mix(startY, top + 143 * unit, progress) + pulse
          + unit * (54 * Math.sin(Math.PI * glide) - 39 * glide);
        size = unit * (mix(launchSize, 250, ease(climb)) + 72 * glide);
        angle = .18 * Math.sin(Math.PI * climb) - .19 * Math.sin(2 * Math.PI * glide);
      } else if (ink && titleHeight) {
        // Rise out of the hands, skim the first line, then bank up to exit.
        // Anchor the dip to the type so it follows the desktop layout.
        const span = Math.min(236 * unit, 258);
        const travel = p < .4 ? p * p / .64 : (p - .2) / .8;
        x = mix(startX, -span * .7, travel);
        const pass = Math.max(-1, Math.min(1, (titleCenter - x) / (width * .24)));
        const dip = .5 + .5 * Math.cos(Math.PI * pass);
        const crest = Math.max(span * .57, titleTop - titleHeight * .26);
        const ascent = Math.min(1, p / .34);
        size = mix(launchSize * unit, span, ease(ascent)) + span * .08 * dip;
        y = mix(startY, crest, 1 - (1 - ascent) ** 2)
          + (titleTop + titleHeight * .42 - crest) * dip + pulse;
        angle = .22 * Math.sin(Math.PI * ascent) + .22 * Math.sin(Math.PI * pass);
      } else {
        // Bank above the headline and fit the full wingbeat between tag and header.
        const lane = Math.min(clearance, 252);
        const far = Math.min(246 * unit, lane * (ink ? .78 : 1.07));
        const travel = p < .4 ? p * p / .64 : (p - .2) / .8;
        x = mix(startX, -far * .68, travel);
        const bank = ease((x - tagRight - far * (ink ? .44 : .36)) / (width * .27));
        const room = (ink ? Math.min(84 * unit, 325 * unit - far) : Math.min(68 * unit, 342 * unit - far)) * bank;
        size = mix(launchSize * unit, far + room, ease(elapsed / 1.84));
        // The ink crane pivots below its wings. Keep its body lower through
        // the crest so the tips have as much clearance as the tail.
        const arc = .035 * Math.cos(Math.PI * 2 * glide);
        const arch = ink
          ? lane * (.59 + arc) + (size - far) * .5 + 16 * unit * bank
          : lane * (.52 - arc - .1 * ease((glide - .28) / .37) * (1 - ease((glide - .76) / .24))) + (size - far) * .52;
        y = mix(startY, arch, progress) + pulse * Math.min(1, lane / ((ink ? 260 : 220) * unit));
        angle = .23 * Math.sin(Math.PI * climb) - .12 * Math.sin(2 * Math.PI * glide);
      }
    } else if (phone) {
      // Stay in the open space beside Ian, below the links. Keep the beak
      // facing left all the way out rather than mirroring mid-flight.
      size = unit * (341 - 130 * rise + 34 * swell);
      x = startX - (startX + 130 * unit) * (p * .09 + p ** 2.85 * .91);
      y = mix(startY, top + 127 * unit, rise) + (56 * swell - 24 * coast) * unit + beat;
      angle = .21 * Math.sin(lift * Math.PI) - .16 * Math.sin(2 * Math.PI * coast);
    } else {
      // Accelerate through the climb, then carry the same speed across
      // the measured gap above the red tag, even on shallow laptop screens.
      const lane = Math.min(clearance, interactive ? 244 : 214);
      const distant = Math.min(unit * 232, lane * .94);
      const ramp = .42;
      const travel = (p < ramp ? p * p / (2 * ramp) : p - ramp / 2) / (1 - ramp / 2);
      x = mix(startX, -distant * .61, travel);
      size = mix(341 * unit, distant, ease(elapsed / 1.88));
      // While the crane is close, allow room above it for a raised wing.
      const crest = clearance * .49 + (size - distant) * .46;
      y = mix(startY, crest, rise) + beat + lane * (.05 * swell - .05 * coast);
      angle = .24 * Math.sin(lift * Math.PI) - .13 * Math.sin(2 * Math.PI * coast);
    }
    bird.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}rad) scale(${size / 420}) translate(${-pivotX}px,${-pivotY}px)`;
    bird.hidden = false;
  }

  // WebM rounds to milliseconds. Switch on the displayed frame
  // instead of waiting for currentTime to advance past that timestamp.
  function onFrame(_: number, { mediaTime }: VideoFrameCallbackMetadata) {
    cue = 0;
    if (mediaTime < release - .001) {
      cue = video.requestVideoFrameCallback(onFrame);
      return;
    }
    released = true;
    sync();
  }

  function sync() {
    cancelAnimationFrame(raf);
    const elapsed = (video.currentTime - release) * (ink ? inkTiming.flightRate : 1);
    if (elapsed < 0) frontalOnly = false;
    const running = !video.paused && elapsed > -.65 && elapsed < duration;
    if (!running || video.seeking || elapsed < -.1) released = false;
    if (cue && (!running || video.seeking || elapsed > .06)) {
      video.cancelVideoFrameCallback(cue);
      cue = 0;
    }
    if (running && !video.seeking && !released && !cue && elapsed < 0 && video.requestVideoFrameCallback) {
      cue = video.requestVideoFrameCallback(onFrame);
    }
    if (unit && sheet.naturalWidth && video.readyState >= 2 && (released || (!cue && elapsed >= -.001)) && elapsed < duration) {
      draw(Math.max(0, elapsed));
    } else bird.hidden = true;
    if (running) raf = requestAnimationFrame(sync);
  }
  const events = ['timeupdate', 'playing', 'pause', 'seeked', 'emptied'];
  const observer = new ResizeObserver(measure);
  observer.observe(video);
  observer.observe(hero);
  if (tag) observer.observe(tag);
  if (headline) observer.observe(headline);
  for (const event of events) video.addEventListener(event, sync);
  sheet.onload = measure;
  sheet.src = ink ? '/brand/ink/wings.webp' : redrawn ? '/brand/redrawn/wings.webp' : '/brand/hybrid/wings.webp';
  return () => {
    sheet.onload = null;
    turnSheet.onload = null;
    observer.disconnect();
    if (cue) video.cancelVideoFrameCallback(cue);
    cancelAnimationFrame(raf);
    for (const event of events) video.removeEventListener(event, sync);
    bird.hidden = true;
  };
}
