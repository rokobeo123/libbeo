import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createGlowTexture(starPoints = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = 32;
    const cy = 32;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 244, 214, 0.85)');
    grad.addColorStop(0.65, 'rgba(255, 224, 150, 0.2)');
    grad.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    if (starPoints) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 26, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 2.2, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createStarShape(outerR = 0.24, innerR = 0.105): THREE.Shape {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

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
    let onPointerDown: (() => void) | null = null;

    const disposables: Array<{ dispose: () => void }> = [];

    try {
      const width = container.clientWidth || 420;
      const height = container.clientHeight || 420;

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
      camera.position.set(0, 0.2, 7.6);

      // Lighting for rich evergreen depth & glossy ornaments
      const ambient = new THREE.AmbientLight(0xdbeafe, 0.9);
      const hemi = new THREE.HemisphereLight(0xfef3c7, 0x0b291c, 0.95);
      const keyLight = new THREE.PointLight(0xffe4b5, 22, 18);
      keyLight.position.set(2.8, 3.4, 4.4);
      const rimLight = new THREE.PointLight(0x38bdf8, 12, 16);
      rimLight.position.set(-3.2, 1.4, -2.2);
      const warmUnder = new THREE.PointLight(0xd93829, 8, 12);
      warmUnder.position.set(0, -1.5, 2.5);
      scene.add(ambient, hemi, keyLight, rimLight, warmUnder);

      const rootGroup = new THREE.Group();
      // Scaled compactly so the full tree + star + snow mound sit comfortably inside the Hero portal
      rootGroup.scale.setScalar(0.88);
      rootGroup.position.y = -0.18;
      scene.add(rootGroup);

      const treeGroup = new THREE.Group();
      rootGroup.add(treeGroup);

      // 1. Snowy base mound
      const snowMat = new THREE.MeshStandardMaterial({
        color: 0xeaf2f8,
        roughness: 0.72,
        metalness: 0.05,
        emissive: 0x102030,
        emissiveIntensity: 0.25,
      });
      const snowGeo = new THREE.SphereGeometry(1.55, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.36);
      disposables.push(snowMat, snowGeo);
      const snowMound = new THREE.Mesh(snowGeo, snowMat);
      snowMound.scale.set(1.0, 0.28, 1.0);
      snowMound.position.y = -1.62;
      treeGroup.add(snowMound);

      // Trunk hint at base
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 });
      const trunkGeo = new THREE.CylinderGeometry(0.14, 0.2, 0.45, 12);
      disposables.push(trunkMat, trunkGeo);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = -1.28;
      treeGroup.add(trunk);

      // 2. Layered evergreen foliage boughs (10 dense tiers with subtle color variation)
      const foliageMats = [
        new THREE.MeshStandardMaterial({ color: 0x0e4429, roughness: 0.78, metalness: 0.06 }),
        new THREE.MeshStandardMaterial({ color: 0x145333, roughness: 0.74, metalness: 0.08 }),
        new THREE.MeshStandardMaterial({ color: 0x19633e, roughness: 0.72, metalness: 0.08 }),
      ];
      foliageMats.forEach((m) => disposables.push(m));

      const tiers = 10;
      for (let i = 0; i < tiers; i += 1) {
        const progress = i / (tiers - 1);
        const radius = THREE.MathUtils.lerp(1.26, 0.26, progress);
        const heightTier = THREE.MathUtils.lerp(0.76, 0.48, progress);
        const yPos = THREE.MathUtils.lerp(-0.92, 1.38, progress);
        const radialSegs = i % 2 === 0 ? 11 : 13;

        const coneGeo = new THREE.ConeGeometry(radius, heightTier, radialSegs, 1);
        // Slightly perturb vertices for organic pine needle silhouette
        const pos = coneGeo.attributes.position;
        for (let v = 0; v < pos.count; v += 1) {
          const py = pos.getY(v);
          if (py < 0) {
            const px = pos.getX(v);
            const pz = pos.getZ(v);
            const jitter = 1 + (Math.sin(v * 2.7 + i) * 0.08);
            pos.setXYZ(v, px * jitter, py + Math.cos(v * 1.9) * 0.04, pz * jitter);
          }
        }
        coneGeo.computeVertexNormals();
        disposables.push(coneGeo);

        const tierMesh = new THREE.Mesh(coneGeo, foliageMats[i % foliageMats.length]);
        tierMesh.position.y = yPos;
        tierMesh.rotation.y = i * 0.65;
        treeGroup.add(tierMesh);
      }

      // 3. Glowing helical garland ribbon (Elevate North cyan/ice-gold shimmer)
      const helixPoints: THREE.Vector3[] = [];
      const turns = 3.8;
      const steps = 110;
      for (let i = 0; i <= steps; i += 1) {
        const p = i / steps;
        const angle = p * Math.PI * 2 * turns;
        const r = THREE.MathUtils.lerp(1.28, 0.16, p) + Math.sin(p * 18) * 0.015;
        const y = THREE.MathUtils.lerp(-1.12, 1.46, p);
        helixPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      }
      const garlandCurve = new THREE.CatmullRomCurve3(helixPoints);
      const garlandGeo = new THREE.TubeGeometry(garlandCurve, 120, 0.022, 8, false);
      const garlandMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.85,
        roughness: 0.2,
        transparent: true,
        opacity: 0.92,
      });
      disposables.push(garlandGeo, garlandMat);
      const garlandMesh = new THREE.Mesh(garlandGeo, garlandMat);
      treeGroup.add(garlandMesh);

      // 4. Glossy colorful 3D baubles with gold caps
      const baubleColors = [
        0xd93829, // crimson
        0xe8b86d, // warm gold
        0x22c55e, // emerald
        0x38bdf8, // sky blue
        0xec4899, // festive pink
        0xf97316, // orange
        0xf4efe6, // pearl white
        0xa855f7, // violet
      ];
      const baubleMats = baubleColors.map(
        (color) =>
          new THREE.MeshStandardMaterial({
            color,
            metalness: 0.72,
            roughness: 0.16,
            emissive: color,
            emissiveIntensity: 0.14,
          })
      );
      const capMat = new THREE.MeshStandardMaterial({ color: 0xe8b86d, metalness: 0.85, roughness: 0.2 });
      const baubleGeo = new THREE.SphereGeometry(0.088, 16, 16);
      const capGeo = new THREE.CylinderGeometry(0.026, 0.03, 0.036, 10);
      disposables.push(...baubleMats, capMat, baubleGeo, capGeo);

      const baubleCount = 30;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < baubleCount; i += 1) {
        const p = (i + 0.5) / baubleCount;
        const y = THREE.MathUtils.lerp(-1.05, 1.25, p);
        const radius = THREE.MathUtils.lerp(1.18, 0.24, p);
        const theta = i * goldenAngle;

        const ornament = new THREE.Group();
        const ball = new THREE.Mesh(baubleGeo, baubleMats[i % baubleMats.length]);
        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.y = 0.092;
        ornament.add(ball, cap);

        const scale = THREE.MathUtils.lerp(1.08, 0.74, p);
        ornament.scale.setScalar(scale);
        ornament.position.set(Math.cos(theta) * radius, y, Math.sin(theta) * radius);
        treeGroup.add(ornament);
      }

      // 5. Glowing 3D Star topper
      const starShape = createStarShape(0.24, 0.1);
      const starGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.018,
        bevelSegments: 2,
      });
      starGeo.center();
      const starMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfbbf24,
        emissiveIntensity: 1.5,
        metalness: 0.65,
        roughness: 0.2,
      });
      disposables.push(starGeo, starMat);
      const starTopper = new THREE.Mesh(starGeo, starMat);
      starTopper.position.y = 1.78;
      treeGroup.add(starTopper);

      const starLight = new THREE.PointLight(0xfde68a, 10, 4.5);
      starLight.position.set(0, 1.82, 0.25);
      treeGroup.add(starLight);

      // 6. Twinkling fairy lights on the tree
      const lightCount = 65;
      const lightPos = new Float32Array(lightCount * 3);
      for (let i = 0; i < lightCount; i += 1) {
        const p = Math.random() * 0.92;
        const y = THREE.MathUtils.lerp(-1.12, 1.38, p);
        const r = THREE.MathUtils.lerp(1.24, 0.2, p) * (0.94 + Math.random() * 0.12);
        const angle = Math.random() * Math.PI * 2;
        lightPos[i * 3] = Math.cos(angle) * r;
        lightPos[i * 3 + 1] = y;
        lightPos[i * 3 + 2] = Math.sin(angle) * r;
      }
      const lightGeo = new THREE.BufferGeometry();
      lightGeo.setAttribute('position', new THREE.BufferAttribute(lightPos, 3));
      const starTex = createGlowTexture(true);
      const lightMat = new THREE.PointsMaterial({
        map: starTex,
        color: 0xffffff,
        size: 0.22,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      disposables.push(lightGeo, starTex, lightMat);
      const fairyLights = new THREE.Points(lightGeo, lightMat);
      treeGroup.add(fairyLights);

      // 7. Gentle falling snow inside the portal
      const snowCount = 75;
      const snowPos = new Float32Array(snowCount * 3);
      for (let i = 0; i < snowCount; i += 1) {
        snowPos[i * 3] = (Math.random() - 0.5) * 4.4;
        snowPos[i * 3 + 1] = (Math.random() - 0.5) * 4.4;
        snowPos[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
      }
      const snowPGeo = new THREE.BufferGeometry();
      snowPGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
      const softTex = createGlowTexture(false);
      const snowPMat = new THREE.PointsMaterial({
        map: softTex,
        color: 0xf8fafc,
        size: 0.12,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      disposables.push(snowPGeo, softTex, snowPMat);
      const snowField = new THREE.Points(snowPGeo, snowPMat);
      rootGroup.add(snowField);

      const targetRot = { x: 0, y: 0 };
      let spinBoost = 0;
      onPointerMove = (e: PointerEvent) => {
        targetRot.y = (e.clientX / window.innerWidth - 0.5) * 0.45;
        targetRot.x = (e.clientY / window.innerHeight - 0.5) * 0.2;
      };
      onPointerDown = () => {
        spinBoost = 2.6;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      container.addEventListener('pointerdown', onPointerDown);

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
          spinBoost *= Math.pow(0.08, dt);
          treeGroup.rotation.y += dt * (0.28 + spinBoost);
          starTopper.rotation.y = Math.sin(t * 1.1) * 0.35;
          garlandMat.emissiveIntensity = 1.55 + Math.sin(t * 2.4) * 0.35;
          lightMat.opacity = 0.78 + Math.sin(t * 3.1) * 0.16;

          const sAttr = snowPGeo.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < snowCount; i += 1) {
            let ny = sAttr.getY(i) - dt * (0.28 + (i % 5) * 0.04);
            if (ny < -2.1) ny = 2.2;
            sAttr.setY(i, ny);
          }
          sAttr.needsUpdate = true;
        }

        rootGroup.rotation.y += (targetRot.y - rootGroup.rotation.y) * 0.05;
        rootGroup.rotation.x += (targetRot.x - rootGroup.rotation.x) * 0.05;

        if (renderer) renderer.render(scene, camera);
      };

      frameId = requestAnimationFrame(animate);
    } catch {
      // Fallback CSS halo remains visible
    }

    return () => {
      cancelAnimationFrame(frameId);
      if (onPointerMove) window.removeEventListener('pointermove', onPointerMove);
      if (onPointerDown) container.removeEventListener('pointerdown', onPointerDown);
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
        <span className="text-gold">✦ 3D CHRISTMAS TREE</span>
      </div>
    </div>
  );
}
