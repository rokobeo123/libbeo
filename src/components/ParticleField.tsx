import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type Props = { density?: number };

export function ParticleField({ density = 1200 }: Props) {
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
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
      renderer.setPixelRatio(1);
      renderer.setSize(element.clientWidth, element.clientHeight);
      renderer.setClearColor(0x000000, 0);
      element.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(48, element.clientWidth / element.clientHeight, 0.1, 100);
      camera.position.z = 18;

      const positions = new Float32Array(density * 3);
      const phases = new Float32Array(density);
      const scales = new Float32Array(density);
      const warmths = new Float32Array(density);

      for (let i = 0; i < density; i += 1) {
        const isPortalRegion = Math.random() < 0.35;
        if (isPortalRegion) {
          positions[i * 3] = (Math.random() - 0.5) * 12 + 4.5;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 10 + 1.0;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
          warmths[i] = 0.7 + Math.random() * 0.3;
        } else {
          positions[i * 3] = (Math.random() - 0.5) * 32;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 22;
          warmths[i] = Math.random() * 0.35;
        }
        phases[i] = Math.random() * Math.PI * 2;
        scales[i] = 0.6 + Math.random() * 1.8;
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
            p.x += sin(uTime * 0.12 + aPhase + p.y * 0.1) * 0.45;
            p.y += cos(uTime * 0.16 + aPhase + p.x * 0.08) * 0.35;
            p.z += sin(uTime * 0.08 + aPhase) * 0.5;

            p.x += uMouse.x * (1.2 + aScale * 0.4);
            p.y += uMouse.y * (0.8 + aScale * 0.3);

            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;

            float pointSize = (aScale * 18.0) / -mv.z;
            gl_PointSize = clamp(pointSize, 1.2, 5.5);

            vAlpha = 0.2 + 0.65 * (0.5 + 0.5 * sin(uTime * 0.45 + aPhase));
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

            vec3 coolColor = vec3(0.72, 0.82, 0.88);
            vec3 warmColor = vec3(1.0, 0.62, 0.28);
            vec3 color = mix(coolColor, warmColor, vWarmth);

            gl_FragColor = vec4(color, alpha);
          }
        `,
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);

      const mouseTarget = new THREE.Vector2(0, 0);
      const mouseCurrent = new THREE.Vector2(0, 0);

      onPointerMove = (e: MouseEvent) => {
        mouseTarget.x = (e.clientX / window.innerWidth - 0.5) * 1.6;
        mouseTarget.y = -(e.clientY / window.innerHeight - 0.5) * 1.6;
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

      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let elapsed = 0;
      let previous = performance.now();

      visObserver = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; }, { threshold: 0.01 });
      visObserver.observe(element);

      const draw = (now: number) => {
        frame = requestAnimationFrame(draw);
        if (!isVisible || document.hidden) { previous = now; return; }
        const delta = Math.min((now - previous) / 1000, 0.05);
        previous = now;

        if (!motion.matches && material) {
          elapsed += delta;
          material.uniforms.uTime.value = elapsed;
          mouseCurrent.lerp(mouseTarget, 0.04);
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
