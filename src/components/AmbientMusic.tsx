import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export function AmbientMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const userPausedRef = useRef(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;

    const events = ['pointerdown', 'mousedown', 'click', 'touchstart', 'keydown', 'wheel', 'scroll'] as const;
    const hasIntro =
      import.meta.env.VITE_DISABLE_MOTION !== '1' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let introDone = !hasIntro;

    const cleanup = () => {
      events.forEach((evt) => window.removeEventListener(evt, unlock, true));
    };

    const tryPlay = () => {
      if (userPausedRef.current || !introDone) return;
      audio.muted = false;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            cleanup();
          })
          .catch(() => {
            setIsPlaying(false);
          });
      }
    };

    const unlock = () => {
      if (userPausedRef.current) return;
      if (!introDone) {
        // Silently unlock audio element inside user gesture without playing audibly yet
        audio.muted = true;
        const p = audio.play();
        if (p !== undefined) {
          p.then(() => {
            if (!introDone) {
              audio.pause();
              audio.currentTime = 0;
            }
          }).catch(() => {});
        }
        return;
      }
      if (audio.paused) {
        tryPlay();
      }
    };

    const onIntroReveal = () => {
      introDone = true;
      tryPlay();
    };

    const onPauseMusic = () => {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    };

    window.addEventListener('lib:start-music', onIntroReveal);
    window.addEventListener('lib:pause-music', onPauseMusic);
    if (introDone) {
      tryPlay();
    } else if (!audio.paused) {
      audio.pause();
      audio.currentTime = 0;
    }
    events.forEach((evt) => window.addEventListener(evt, unlock, { capture: true, passive: true }));

    return () => {
      window.removeEventListener('lib:start-music', onIntroReveal);
      window.removeEventListener('lib:pause-music', onPauseMusic);
      cleanup();
    };
  }, []);

  useEffect(() => {
    const pill = pillRef.current;
    if (!pill) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const bars = pill.querySelectorAll<HTMLElement>('.music-bars i');
      if (isPlaying) {
        gsap.to(bars, {
          scaleY: 2.6,
          transformOrigin: 'bottom center',
          duration: 0.42,
          ease: 'sine.inOut',
          stagger: { each: 0.14, repeat: -1, yoyo: true },
          overwrite: 'auto',
        });
      } else {
        gsap.to(bars, {
          scaleY: 1,
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    }, pillRef);

    return () => ctx.revert();
  }, [isPlaying]);

  const handleHover = (entering: boolean) => {
    if (!pillRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.to(pillRef.current, {
      scale: entering ? 1.03 : 1,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      userPausedRef.current = false;
      audio.muted = false;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    } else {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    }
  };

  return (
    <>
      <audio ref={audioRef} src="/audio/cgn.mp3" loop preload="auto" />
      <button
        ref={pillRef}
        type="button"
        className={`music-pill micro ${isPlaying ? 'is-playing' : ''}`}
        onClick={togglePlay}
        onPointerEnter={() => handleHover(true)}
        onPointerLeave={() => handleHover(false)}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
      >
        <span className="music-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{isPlaying ? 'ĐANG PHÁT · CẦN GÌ NÓI DRILL' : 'BẬT NHẠC ♪'}</span>
      </button>
    </>
  );
}
