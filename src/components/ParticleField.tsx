import { useEffect, useRef } from 'react';
import { useLenis } from '../lib/useLenis';
import * as THREE from 'three';

type Props = { density?: number; warm?: boolean };

export function ParticleField({ density = 850, warm = false }: Props) {
  useLenis();
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(element.clientWidth, element.clientHeight);
    renderer.setClearColor(0x000000, 0);
    element.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, element.clientWidth / element.clientHeight, 0.1, 100);
    camera.position.z = 16;
    const positions = new Float32Array(density * 3);
    const phases = new Float32Array(density);
    for (let i = 0; i < density; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 23;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
      phases[i] = Math.random() * Math.PI * 2;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uWarm: { value: warm ? 1 : 0 } },
      vertexShader: `attribute float aPhase; uniform float uTime; varying float vAlpha; void main(){ vec3 p=position; p.y += sin(uTime*.19 + aPhase + p.x*.08)*.24; p.x += cos(uTime*.14 + aPhase)*.16; vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(1.6 + 14.0/(-mv.z), 1.2, 4.2); vAlpha=.25 + .45*(.5+.5*sin(uTime*.35+aPhase)); }`,
      fragmentShader: `uniform float uWarm; varying float vAlpha; void main(){ vec2 p=gl_PointCoord-.5; float d=length(p); float a=(1.-smoothstep(.12,.5,d))*vAlpha; vec3 c=mix(vec3(.74,.82,.78),vec3(.91,.69,.37),uWarm); gl_FragColor=vec4(c,a); }`,
    });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const resize = () => {
      if (!element) return;
      camera.aspect = element.clientWidth / element.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(element.clientWidth, element.clientHeight);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let elapsed = 0;
    let previous = performance.now();
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!motion.matches) elapsed += Math.min((now - previous) / 1000, 0.05);
      previous = now;
      material.uniforms.uTime.value = elapsed;
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [density, warm]);

  return <div aria-hidden="true" className="particle-field" ref={host} />;
}
