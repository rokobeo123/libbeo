import { useEffect, useRef } from 'react';

type Flake = {
  element: HTMLParagraphElement;
  radius: number;
  speed: number;
  xPos: number;
  yPos: number;
  counter: number;
  sign: number;
};

function getPosition(offset: number, size: number) {
  return Math.round(-1 * offset + Math.random() * (size + 2 * offset));
}

export function GlobalSnowfall() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const numberOfSnowflakes = 20;
    const snowflakes: Flake[] = [];
    let browserWidth = document.documentElement.clientWidth;
    let browserHeight = document.documentElement.clientHeight;
    let resetPosition = false;

    for (let i = 0; i < numberOfSnowflakes; i += 1) {
      const el = document.createElement('p');
      el.className = 'snowflake';
      el.textContent = '❄';
      el.style.opacity = String(0.5 + Math.random());
      el.style.fontSize = `${4 + Math.random() * 20}px`;
      container.appendChild(el);

      snowflakes.push({
        element: el,
        radius: 4 + Math.random() * 10,
        speed: 5 + Math.random() * 40,
        xPos: getPosition(50, browserWidth),
        yPos: getPosition(50, browserHeight),
        counter: 0,
        sign: Math.random() < 0.5 ? 1 : -1,
      });
    }

    const setResetFlag = () => {
      resetPosition = true;
    };
    window.addEventListener('resize', setResetFlag, false);

    let rafId = 0;
    const moveSnowflakes = () => {
      rafId = requestAnimationFrame(moveSnowflakes);
      if (document.hidden) return;

      for (let i = 0; i < snowflakes.length; i += 1) {
        const f = snowflakes[i];
        f.counter += f.speed / 5000;
        f.xPos += (f.sign * f.speed * Math.cos(f.counter)) / 40;
        f.yPos += Math.sin(f.counter) / 40 + f.speed / 30;
        f.element.style.transform = `translate3d(${Math.round(f.xPos)}px, ${Math.round(f.yPos)}px, 0)`;
        if (f.yPos > browserHeight) {
          f.yPos = -50;
        }
      }

      if (resetPosition) {
        browserWidth = document.documentElement.clientWidth;
        browserHeight = document.documentElement.clientHeight;
        for (let i = 0; i < snowflakes.length; i += 1) {
          snowflakes[i].xPos = getPosition(50, browserWidth);
          snowflakes[i].yPos = getPosition(50, browserHeight);
        }
        resetPosition = false;
      }
    };

    rafId = requestAnimationFrame(moveSnowflakes);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setResetFlag);
      container.innerHTML = '';
    };
  }, []);

  return (
    <>
      <img id="e_nguyencongnam_left" src="/images/noel/topleft.png" alt="" aria-hidden="true" />
      <img id="e_nguyencongnam_right" src="/images/noel/topright.png" alt="" aria-hidden="true" />
      <div id="e_nguyencongnam_footer" aria-hidden="true" />
      <img id="e_nguyencongnam_bottom_left" src="/images/noel/bottomleft.png" alt="" aria-hidden="true" />
      <div id="snowflakeContainer" ref={containerRef} aria-hidden="true" />
    </>
  );
}
