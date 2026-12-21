'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import s from './HeroFilm.module.css';
import { paperToss } from './paperToss';
import { foldTiming, inkTiming, hybridFlight, type FoldEdition } from './hybridFlight';

const phoneQuery = '(max-width: 760px)';

const descriptions = {
  hybrid: 'What if… Ian opens a crumpled note, folds it into a red paper crane and shows you how to shape one wing. You unfold the other wing. The crane lifts off from your palms as Ian beams.',
  duet: 'Ian unfolds a crumpled note, makes a red crane and gestures for you to try. A second, creased crane with a little star flies up from your side. Ian grins as the two fly off together.',
  across: 'What if… You crumple a drawing of a light bulb. Sitting across from you, Ian helps unfold the page. He demonstrates one wing of a paper crane, then you finish the other. The crane takes flight. Ian catches your eye and smiles.',
  stage: 'A crumpled page rolls to Ian’s feet. He unfolds the notes, folds a red crane and offers it on his palm. The crane flutters toward you. Ian follows it with his eyes and smiles.',
  spark: 'You crumple a page of ideas and hand it to Ian. He studies it, smiles and shows you a fold. You repeat it. A red crane flutters in your palm and takes off with the page’s little star on its wing.',
  mirror: 'What if… You crumple a page of handwritten ideas. You and Ian smooth it out together. Ian folds one wing and you fold the other. The red crane stirs in your palms. Ian nods and the crane takes flight.',
  again: 'You crumple a page of ideas and pass it to Ian. He smiles. What if… He smooths it out, demonstrates one fold and hands it back. You repeat the fold and a red crane takes flight. Ian nods as a fresh page comes into view.',
  lesson: 'What if… Ian folds a handwritten page into a red diamond. He pulls one point out, pauses, folds it back and passes you the paper. You repeat the fold and a crane opens its wings in your hands. It flies back to Ian and unfolds into the original page.',
  relay: "What if there's more you can do with what you already have? Ian folds a red daisy sketch into a website plan. You take the paper from him, finish the crane and let it fly. It reveals the finished florist website with the same flower and an Order flowers button.",
  whatif: "What if there’s more you can do with what you already have? Ian studies a page of handwritten ideas, folds it and hands it to you. Your hands finish the red crane. Ian smiles at you as it takes flight and unfolds into the original page.",
  seed: 'What if there’s more you can do with what you already have? Ian folds a florist’s daisy sketch into a plan for a website. He hands you the folded paper. You finish the crane, which flies up to reveal the same red daisy on a florist website with an Order flowers button.',
  solo: 'So much to do. Paper Ian picks a red sheet from scattered paperwork. What if we could? As he folds, notes become a website, a checklist, an email and a calendar booking. Now you’ve got this. Ian hands you the paper. Your hands finish the crane and let it fly. Ian watches more paper creations take flight.',
  florist: 'So much to do. A florist photographs a bouquet. Let’s build something. Ian shows her how to turn the photo into a post, an email and a shop listing. Now you’ve got this. She approves them and a customer asks to order one. Ian teaches the same process at a workshop.',
  crane: 'So much to do. A woman sorts through piles of notes. What if we could? Ian helps her turn the notes into a checklist and demonstrates a paper fold. Now you’ve got this. She finishes a red origami crane herself. It flies into Ian’s workshop where each participant has made something different. The crane unfolds into a single sheet of paper.'
};

// Only steer during the portion of each cut where the birds are clear
// of Ian, the title and the edges of the image.
function steerCrane(video: HTMLVideoElement, layer: HTMLCanvasElement) {
  const [start, end] = video.dataset.cut === 'duet' ? [11.5, 12.75] : [11.84, 13.28];
  const area = video.parentElement;
  if (!area || !window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches ||
      !video.requestVideoFrameCallback) return;
  const ctx = layer.getContext('2d');
  if (!ctx) return;
  let targetX = 0, targetY = 0, x = 0, y = 0, frame = 0;
  function aim(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    const box = video.getBoundingClientRect();
    targetX = Math.tanh(((event.clientX - box.left) / box.width - .29) * 4) * 24;
    targetY = Math.tanh(((event.clientY - box.top) / box.height - .3) * 4) * 34;
  }
  function leave() { targetX = targetY = 0; }
  function restore() {
    if (layer.hidden) return;
    video.style.clipPath = '';
    layer.hidden = true;
  }
  function draw(_: number, { mediaTime: t }: VideoFrameCallbackMetadata) {
    frame = video.requestVideoFrameCallback(draw);
    x += (targetX - x) * .23;
    y += (targetY - y) * .23;
    if (t <= start || t >= end || Math.abs(x) + Math.abs(y) < .25) return restore();
    const strength = Math.sin(Math.PI * (t - start) / (end - start));
    ctx!.clearRect(0, 0, layer.width, layer.height);
    ctx!.drawImage(video, 0, 0, video.videoWidth / 2, video.videoHeight * .75,
      x * strength * 2, y * strength * 2, 800, 960);
    video.style.clipPath = 'polygon(50% 0,100% 0,100% 100%,0 100%,0 75%,50% 75%)';
    layer.hidden = false;
  }
  area.addEventListener('pointermove', aim);
  area.addEventListener('pointerleave', leave);
  video.addEventListener('emptied', restore);
  frame = video.requestVideoFrameCallback(draw);
  return () => {
    video.cancelVideoFrameCallback(frame);
    video.removeEventListener('emptied', restore);
    area.removeEventListener('pointermove', aim);
    area.removeEventListener('pointerleave', leave);
    restore();
  };
}

// Give the visitor time to act during Ian's nod. The film always advances,
// even if nobody touches the wing. Use the same clock for pause and looping.
function inviteFold(video: HTMLVideoElement, cue: HTMLButtonElement, resume: () => void, edition?: FoldEdition) {
  const timing = edition === 'fold' ? inkTiming : foldTiming;
  const handoff = (edition ? timing.invite : 227) / 24;
  const unfold = (edition ? timing.touch : 248) / 24;
  let frame = 0;
  function sync() {
    cancelAnimationFrame(frame);
    const t = video.currentTime;
    const open = video.readyState >= 2 && t >= handoff && t < unfold;
    cue.hidden = !open;
    // The current film has a three-second invitation in the edit. Only
    // older versions need a playback speed change while the cue is visible.
    const rate = open && edition !== 'fold' ? (edition ? .7 : .3) : 1;
    if (video.playbackRate !== rate) video.playbackRate = rate;
    if (!video.paused && t > handoff - .55 && t < unfold) frame = requestAnimationFrame(sync);
  }
  function finish() {
    cue.hidden = true;
    video.playbackRate = 1;
    video.currentTime = unfold + .001;
    if (video.paused) resume();
  }
  const events = ['timeupdate', 'playing', 'pause', 'seeked', 'emptied'];
  for (const event of events) video.addEventListener(event, sync);
  cue.addEventListener('click', finish);
  return () => {
    cancelAnimationFrame(frame);
    for (const event of events) video.removeEventListener(event, sync);
    cue.removeEventListener('click', finish);
    video.playbackRate = 1;
  };
}

export default function HeroFilm({ cut, interactive = false, edition }: { cut: keyof typeof descriptions; interactive?: boolean; edition?: FoldEdition }) {
  const polished = Boolean(edition);
  const filmName = edition === 'fold' ? 'ink' : edition === 'fold-v3' ? 'redrawn' : cut;
  const base = edition === 'fold-v2' ? '/brand/fold/' : cut === 'florist' ? '/brand/bloom/' : '/brand/' + filmName + '/';
  const version = edition === 'fold' ? '?v=11' : ['mirror', 'stage', 'hybrid'].includes(cut) ? '?v=3' : ['crane', 'whatif', 'spark'].includes(cut) ? '?v=2' : '';
  const description = descriptions[cut];
  const opening = interactive && cut === 'hybrid' ? base + 'fold-opening.webp' : null;
  const posterTime = (edition === 'fold' ? inkTiming.poster : polished ? foldTiming.poster : 278) / 24;
  const film = useRef<HTMLVideoElement>(null);
  const flight = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const bird = useRef<HTMLCanvasElement>(null);
  const fold = useRef<HTMLButtonElement>(null);
  const throwButton = useRef<HTMLButtonElement>(null);
  const toggle = useRef(() => {});
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const video = film.current;
    if (!video) return;
    const stopFlight = bird.current ? hybridFlight(video, bird.current, interactive, edition) : undefined;
    const stopToss = surface.current && throwButton.current ?
      paperToss(video, surface.current, throwButton.current) : undefined;
    const stopFold = fold.current ? inviteFold(video, fold.current, () => toggle.current(), edition) : undefined;
    return () => {
      stopFlight?.();
      stopToss?.();
      stopFold?.();
    };
  }, [interactive, cut, edition]);

  useEffect(() => {
    if (!film.current) return;
    const video = film.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // WebKit can accept VP9 while rendering its transparent areas black.
    const matte = !video.canPlayType('video/webm; codecs="vp9"') ||
      /Apple/.test(navigator.vendor) || /iPhone|iPad|iPod/.test(navigator.userAgent);
    const phone = filmName === 'ink' ? window.matchMedia(phoneQuery) : null;
    const highlights = video.closest('section')?.parentElement?.querySelector('dialog');
    const stopSteering = !matte && flight.current ? steerCrane(video, flight.current) : undefined;
    let visible = false;
    let enabled = !motion.matches;
    let disposed = false;
    let fallback = matte;
    let failed = false;
    const reviewTitle = process.env.NODE_ENV === 'development' && filmName === 'ink' &&
      new URLSearchParams(location.search).get('cue') === 'title';
    let resumeTime = reviewTitle && enabled ? 3.3 : posterTime;

    function startAtPoster() {
      // Seek on initial load only, then loop the full film.
      if (opening && video.duration > resumeTime) video.currentTime = resumeTime;
      resumeTime = posterTime;
    }
    function reveal() {
      if (opening && !video.seeking) video.setAttribute('data-started', '');
    }
    function sync() {
      if (!enabled || !visible || document.hidden || failed || (phone?.matches && highlights?.open)) {
        video.pause();
        return;
      }
      if (!video.hasAttribute('src')) {
        video.toggleAttribute('data-matte', fallback);
        const source = phone?.matches ? 'phone'
          : !phone && !fallback && window.innerWidth <= 760 ? 'compact' : filmName;
        video.src = base + source + (fallback ? '.mp4' : '.webm') + version;
      }
      video.muted = true;
      void video.play().catch(error => {
        if (!disposed && error.name === 'NotAllowedError') enabled = false;
      });
    }
    function reset() {
      video.pause();
      video.removeAttribute('data-started');
      video.removeAttribute('src');
      video.load();
      setPlaying(false);
    }
    function handleError() {
      if (disposed || !video.hasAttribute('src')) return;
      stopSteering?.();
      failed = fallback;
      if (failed) setReady(false);
      fallback = true;
      reset();
      sync();
    }
    function preference() {
      enabled = !motion.matches;
      if (!enabled) reset();
      sync();
    }
    function reframe() {
      if (!video.hasAttribute('src')) return;
      if (video.readyState >= 2) resumeTime = video.currentTime;
      reset();
      sync();
    }
    toggle.current = () => {
      enabled = video.paused;
      sync();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      setReady(visible && !failed);
      sync();
    });
    observer.observe(video);
    // Closing the speaker reel must respect the visitor's own pause choice.
    const reelObserver = new MutationObserver(sync);
    if (highlights && phone) reelObserver.observe(highlights, { attributes: true, attributeFilter: ['open'] });
    video.addEventListener('loadedmetadata', startAtPoster);
    video.addEventListener('playing', reveal);
    video.addEventListener('error', handleError);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', preference);
    phone?.addEventListener('change', reframe);
    return () => {
      disposed = true;
      stopSteering?.();
      observer.disconnect();
      reelObserver.disconnect();
      video.removeEventListener('loadedmetadata', startAtPoster);
      video.removeEventListener('playing', reveal);
      video.removeEventListener('error', handleError);
      motion.removeEventListener('change', preference);
      phone?.removeEventListener('change', reframe);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [base, cut, filmName, version, opening, posterTime]);

  const player = <video key={base + version} ref={film} muted loop playsInline disablePictureInPicture data-cut={cut}
    aria-hidden="true" poster={opening ? undefined : base + 'poster.webp' + version} width={1600} height={1280}
    onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />;
  const crane = cut === 'hybrid' && <canvas hidden className={s.crane} aria-hidden="true" ref={bird} width={420} height={420} />;
  if (interactive) return <>
    <figure className={s.scene} data-edition={edition} aria-label={description}>
      <div className={s.stage}>
        {player}
        {opening && <picture className={s.opening}>
          {edition === 'fold' && <source media={phoneQuery} srcSet={base + 'phone-opening.webp'} />}
          <Image src={opening} alt="" width={1080} height={864} loading="eager" fetchPriority="high" unoptimized />
        </picture>}
        {cut === 'hybrid' && <button hidden type="button" ref={fold} className={s.fold}>
          {polished ? <span><b className={s.click}>Click</b><b className={s.tap}>Tap</b> to fold</span> : <span>Finish the fold</span>}
          <svg viewBox="0 0 74 50" fill="none" stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 4 Q10 38 65 41 M53 30 L66 41 52 47" />
          </svg>
        </button>}
      </div>
      <div className={s.tossControls} data-cut={cut}>
        {cut === 'stage' && <button type="button" ref={throwButton} hidden className={s.throwButton}>Toss a paper ball</button>}
        <button type="button" className={s.transport} disabled={!ready} onClick={() => toggle.current()}
          aria-label={playing ? 'Pause Paper Ian animation' : 'Play Paper Ian animation'}>
          <svg viewBox="0 0 20 20" width="15" height="15" fill="currentColor" aria-hidden="true">
            <path d={playing ? 'M5 3h3v14H5zm7 0h3v14h-3z' : 'M5 2l12 8-12 8z'} />
          </svg>
        </button>
      </div>
    </figure>
    {crane}
    {cut === 'stage' && <canvas className={s.airspace} aria-hidden="true" ref={surface} />}
  </>;
  return <>
    <figure className={s.scene} aria-label={description}>
      <button className={s.stage} type="button" disabled={!ready} onClick={() => toggle.current()}
        aria-label={playing ? 'Pause Paper Ian animation' : 'Play Paper Ian animation'}>
        {player}
        {(cut === 'stage' || cut === 'duet') && <canvas hidden ref={flight} aria-hidden="true" width={800} height={960} />}
      </button>
    </figure>
    {crane}
  </>;
}
