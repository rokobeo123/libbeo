import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function HeroThreeScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;
    let resizeObs: ResizeObserver | null = null;
    let visObs: IntersectionObserver | null = null;
    let isVisible = true;
    let onPointerMove: ((e: PointerEvent) => void) | null = null;

    const disposables: Array<{ dispose: () => void }> = [];

    try {
      const width = container.clientWidth || 420;
      const height = container.clientHeight || 420;

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
      camera.position.set(0, 0.15, 7.2);

      // Warm Christmas key + rim lighting
      const ambient = new THREE.AmbientLight(0xfff1dc, 1.1);
      const keyLight = new THREE.PointLight(0xe8b86d, 18, 20);
      keyLight.position.set(3.2, 3.0, 4.5);
      const rimLight = new THREE.PointLight(0xd93829, 14, 20);
      rimLight.position.set(-3.5, -2.0, 3.0);
      scene.add(ambient, keyLight, rimLight);

      const rootGroup = new THREE.Group();
      scene.add(rootGroup);

      // 1. Concentric ThreeUI-style orbital rings
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xe8b86d,
        metalness: 0.72,
        roughness: 0.25,
        emissive: 0x3b2609,
        emissiveIntensity: 0.45,
      });
      const crimsonMat = new THREE.MeshStandardMaterial({
        color: 0xd93829,
        metalness: 0.55,
        roughness: 0.32,
        emissive: 0x380805,
        emissiveIntensity: 0.5,
      });
      const ivoryMat = new THREE.MeshStandardMaterial({
        color: 0xf4efe6,
        metalness: 0.25,
        roughness: 0.55,
      });
      disposables.push(goldMat, crimsonMat, ivoryMat);

      const outerGeo = new THREE.TorusGeometry(2.15, 0.022, 16, 96);
      const midGeo = new THREE.TorusGeometry(1.72, 0.018, 16, 84);
      const innerGeo = new THREE.TorusGeometry(1.32, 0.014, 16, 72);
      disposables.push(outerGeo, midGeo, innerGeo);

      const outerRing = new THREE.Mesh(outerGeo, goldMat);
      outerRing.rotation.set(0.45, 0.2, 0);

      const midRing = new THREE.Mesh(midGeo, crimsonMat);
      midRing.rotation.set(-0.6, 0.4, 0.3);

      const innerRing = new THREE.Mesh(innerGeo, ivoryMat);
      innerRing.rotation.set(0.25, -0.55, 0.2);

      rootGroup.add(outerRing, midRing, innerRing);

      // 2. Floating stylized 3D Book + Golden Star centerpiece
      const centerGroup = new THREE.Group();
      rootGroup.add(centerGroup);

      const coverGeo = new THREE.BoxGeometry(1.12, 1.48, 0.08);
      const pagesGeo = new THREE.BoxGeometry(1.02, 1.38, 0.16);
      const spineGeo = new THREE.CylinderGeometry(0.09, 0.09, 1.48, 16);
      disposables.push(coverGeo, pagesGeo, spineGeo);

      const bookGroup = new THREE.Group();
      const frontCover = new THREE.Mesh(coverGeo, crimsonMat);
      frontCover.position.z = 0.08;
      const backCover = new THREE.Mesh(coverGeo, crimsonMat);
      backCover.position.z = -0.08;
      const pages = new THREE.Mesh(pagesGeo, ivoryMat);
      pages.position.x = 0.02;
      const spine = new THREE.Mesh(spineGeo, goldMat);
      spine.position.x = -0.54;
      bookGroup.add(backCover, pages, frontCover, spine);
      bookGroup.rotation.set(0.18, -0.35, 0.08);
      bookGroup.position.y = -0.1;

      const starGeo = new THREE.OctahedronGeometry(0.28, 0);
      disposables.push(starGeo);
      const star = new THREE.Mesh(starGeo, goldMat);
      star.position.set(0.55, 0.85, 0.35);

      centerGroup.add(bookGroup, star);

      // 3. Orbiting golden dust particles
      const count = 72;
      const pPos = new Float32Array(count * 3);
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2;
        const radius = 1.45 + Math.random() * 1.1;
        pPos[i * 3] = Math.cos(angle) * radius;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 2.2;
        pPos[i * 3 + 2] = Math.sin(angle) * radius;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0xf4c97a,
        size: 0.055,
        transparent: true,
        opacity: 0.85,
      });
      disposables.push(pGeo, pMat);
      const orbitPoints = new THREE.Points(pGeo, pMat);
      rootGroup.add(orbitPoints);

      const targetRot = { x: 0, y: 0 };
      onPointerMove = (e: PointerEvent) => {
        targetRot.y = (e.clientX / window.innerWidth - 0.5) * 0.48;
        targetRot.x = (e.clientY / window.innerHeight - 0.5) * 0.32;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const onResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 420;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      resizeObs = new ResizeObserver(onResize);
      resizeObs.observe(container);

      visObs = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { threshold: 0.01 }
      );
      visObs.observe(container);

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      let t = 0;
      let prev = performance.now();

      const animate = (now: number) => {
        frameId = requestAnimationFrame(animate);
        if (!isVisible || document.hidden) {
          prev = now;
          return;
        }
        const dt = Math.min((now - prev) / 1000, 0.05);
        prev = now;

        if (!reduced.matches) {
          t += dt;
          outerRing.rotation.z += dt * 0.16;
          midRing.rotation.x += dt * 0.22;
          innerRing.rotation.y += dt * 0.28;
          orbitPoints.rotation.y += dt * 0.12;
          centerGroup.position.y = Math.sin(t * 1.4) * 0.12;
          bookGroup.rotation.y = -0.35 + Math.sin(t * 0.8) * 0.18;
          star.rotation.y += dt * 0.9;
          star.rotation.z += dt * 0.45;
        }

        rootGroup.rotation.y += (targetRot.y - rootGroup.rotation.y) * 0.05;
        rootGroup.rotation.x += (targetRot.x - rootGroup.rotation.x) * 0.05;

        if (renderer) renderer.render(scene, camera);
      };

      frameId = requestAnimationFrame(animate);
    } catch {
      // Fallback CSS rings remain visible
    }

    return () => {
      cancelAnimationFrame(frameId);
      if (onPointerMove) window.removeEventListener('pointermove', onPointerMove);
      if (resizeObs) resizeObs.disconnect();
      if (visObs) visObs.disconnect();
      disposables.forEach((d) => d.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, []);

  return (
    <div className="hero-three-stage" aria-hidden="true">
      <div className="hero-three-halo" />
      <div className="hero-three-canvas" ref={hostRef} />
      <div className="hero-three-caption micro">
        <span>LIBRERIA · MÙA 8</span>
        <span className="text-gold">✦ 3D WINTER PORTAL</span>
      </div>
    </div>
  );
}
