"use client";

import { useRef, useState } from "react";
import styles from "./Speaking.module.css";

export default function SpeakingHero() {
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  function watch() {
    const player = video.current;
    if (!player) return;
    player.focus({ preventScroll: true });
    player.scrollIntoView({ block: "nearest" });
    void player.play().catch(() => player.focus());
  }

  return <section id="fit" className={styles.hero}>
    <div className={styles.intro}>
      <p className="paper-tag">Speaking &amp; training</p>
      <h1>Give your audience that <em>“Wait, I can <span>do that?”</span></em> moment.</h1>
      <p>I build with AI every day. I bring what I learn into your room through live demonstrations, real business problems and hands-on training your audience can put to work tomorrow.</p>
      <div className={styles.actions}>
        <a className={styles.button} href="#book">Bring Ian to your event <span aria-hidden="true">↓</span></a>
        <button type="button" className={styles.textLink} onClick={watch} aria-controls="speaker-video"><span aria-hidden="true">▶</span> Watch Ian in action</button>
      </div>
    </div>
    <figure className={styles.reel} id="proof">
      <div>
        <video ref={video} id="speaker-video" controls playsInline preload="none" tabIndex={started ? 0 : -1}
          onPlay={() => setStarted(true)} onEnded={() => setStarted(false)}
          poster="/speaking/ian-speaker-orlando-2025.png"
          aria-label="Ian McDonald speaking at AI for Business Live in Orlando, 3 minutes 19 seconds"
          src="/speaking/orlando-2025-speaker-reel.mp4" />
        {!started && <button type="button" aria-label="Watch Ian in action" onClick={watch}>
          <span aria-hidden="true">▶ <b>Watch Ian in action</b></span>
        </button>}
      </div>
      <figcaption>AI for Business Live · Orlando <span>3:19</span></figcaption>
    </figure>
  </section>;
}
