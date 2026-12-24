import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Props = { density?: number };

export function ParticleField({ density = 240 }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let frame = 0;
    let observer: ResizeObserver | null = null;
    let visObserver: IntersectionObserver | null = null;
    let isVisible = true;
    let onPointerMove: ((e: MouseEvent) => void) | null = null;
    let geometry: THREE.BufferGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;

    try {
      const initW = element.clientWidth || window.innerWidth || 1280;
      const initH = element.clientHeight || window.innerHeight || 800;
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(1);
      renderer.setSize(initW, initH);
      renderer.setClearColor(0x000000, 0);
      element.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(48, initW / Math.max(1, initH), 0.1, 100);
      camera.position.z = 18;

      const positions = new Float32Array(density * 3);
      const phases = new Float32Array(density);
      const scales = new Float32Array(density);
      const warmths = new Float32Array(density);

      for (let i = 0; i < density; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 32;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
        // Mix crisp winter snow (0.0-0.25) with warm Christmas candlelight gold (0.68-1.0)
        warmths[i] = Math.random() < 0.45 ? 0.68 + Math.random() * 0.32 : Math.random() * 0.25;
        phases[i] = Math.random() * Math.PI * 2;
        scales[i] = 0.9 + Math.random() * 2.6;
      }

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
      geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
      geometry.setAttribute('aWarmth', new THREE.BufferAttribute(warmths, 1));

      material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(0, 0) },
        },
        vertexShader: `
          attribute float aPhase;
          attribute float aScale;
          attribute float aWarmth;
          uniform float uTime;
          uniform vec2 uMouse;
          varying float vAlpha;
          varying float vWarmth;

          void main() {
            vec3 p = position;
            // Gentle winter snowfall + subtle horizontal sway
            float fallSpeed = 0.55 + aScale * 0.18;
            p.y = mod(p.y - uTime * fallSpeed + 10.0, 20.0) - 10.0;
            p.x += sin(uTime * 0.45 + aPhase + p.y * 0.25) * 0.42;

            p.x += uMouse.x * (0.9 + aScale * 0.25);
            p.y += uMouse.y * (0.6 + aScale * 0.2);

            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;

            float pointSize = (aScale * 28.0) / -mv.z;
            gl_PointSize = clamp(pointSize, 2.2, 13.5);

            float edgeFade = smoothstep(10.0, 7.2, abs(p.y));
            vAlpha = edgeFade * (0.38 + 0.58 * (0.5 + 0.5 * sin(uTime * 0.75 + aPhase)));
            vWarmth = aWarmth;
          }
        `,
        fragmentShader: `
          varying float vAlpha;
          varying float vWarmth;

          void main() {
            vec2 coord = gl_PointCoord - vec2(0.5);
            float dist = length(coord);
            if (dist > 0.5) discard;

            float core = smoothstep(0.5, 0.0, dist);
            float alpha = core * core * vAlpha;

            vec3 snowColor = vec3(0.92, 0.96, 1.0);
            vec3 goldColor = vec3(0.98, 0.76, 0.42);
            vec3 color = mix(snowColor, goldColor, vWarmth);

            gl_FragColor = vec4(color, alpha);
          }
        `,
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);

      const mouseTarget = new THREE.Vector2(0, 0);
      const mouseCurrent = new THREE.Vector2(0, 0);

      onPointerMove = (e: MouseEvent) => {
        mouseTarget.x = (e.clientX / window.innerWidth - 0.5) * 1.4;
        mouseTarget.y = -(e.clientY / window.innerHeight - 0.5) * 1.4;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const resize = () => {
        if (!element || !renderer) return;
        camera.aspect = element.clientWidth / element.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(element.clientWidth, element.clientHeight);
      };
      observer = new ResizeObserver(resize);
      observer.observe(element);

      visObserver = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { threshold: 0.01 }
      );
      visObserver.observe(element);

      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let elapsed = 0;
      let previous = performance.now();

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        if (!isVisible || document.hidden) {
          previous = now;
          return;
        }
        const delta = Math.min((now - previous) / 1000, 0.05);
        previous = now;

        if (!motion.matches && material) {
          elapsed += delta;
          material.uniforms.uTime.value = elapsed;
          mouseCurrent.lerp(mouseTarget, 0.05);
          material.uniforms.uMouse.value.copy(mouseCurrent);
        }

        if (renderer) renderer.render(scene, camera);
      };
      frame = requestAnimationFrame(draw);
    } catch (err) {
      console.warn('WebGL ParticleField unavailable, using CSS atmosphere fallback:', err);
    }

    return () => {
      cancelAnimationFrame(frame);
      if (onPointerMove) window.removeEventListener('pointermove', onPointerMove);
      if (observer) observer.disconnect();
      if (visObserver) visObserver.disconnect();
      if (geometry) geometry.dispose();
      if (material) material.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, [density]);

  return <div aria-hidden="true" className="particle-field" ref={host} />;
}
