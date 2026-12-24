import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chỉnh sửa nội dung bức thư tâm tư của bạn ngay tại đây.
 */
const PERSONAL_LETTER = {
  kicker: 'Đôi lời câu ca=)))',
  date: 'Hà Nội, ngày 24 tháng 12 năm 2026',
  salutation: ' Mem of Lib Béo SS8',
  paragraphs: [
    'Hello những con ng đã rảnh tay kiên trì vcl đọc đến đây=))) Thì lời đầu tiên là chúc mọi người một mùa Giáng sinh vui vẻ, ấm áp bên ng mình thương.',
    'Vậy là đã trải qua tầm 4 tháng cùng nhau trong nhà gấu, qua 2 tsk, có những con ng t đã quen và những ng chưa từng gặp mặt, nhưng mọi ng đều đã xây lên 1/2 chặng đường đáng nhớ vcut. Tht sự cái lib bel này để lại cho thg này rất nh cái ấn tượng khó quên=))))',
    'Nhớ hồi tsk1 (fm ban trá hình của ban t), t kiểu bỡ ngỡ vl vì lần đầu t đi hoạt động với mấy e nhỏ. Cảm ơn 2 bạn làm chung lớp t (đến h t vẫn chưa bt tên..) đã giúp t vì lúc đó đầu t k có gì hết, gấp hoa cx quên cmnr=))). Các e toàn hỏi cgi bcvl=)).',
    'Tsk2 thì t thấy mượt vì chs đc vs mem nh hơn và t ấn tượng nhất chắc cảnh phanh bị hội đồng chét bánh kem nh vcd=))(hình như thế), và tại tăng 2 t bt sự tồn tại của hoàng tử Ba Đình',
    'Đỡ tốn tgian dài dòng lê thê thì t xin kết, cảm ơn core lib, mem lib, những "nhân tố bí ẩn" nào đó vì nửa cái lib vừa qua. (Xin lỗi vì t viết như đấm vào mắt ng đọc=))), t thấy trống quá nên viết thêm chứ k bt viết)',
  ],
  closing: 'Cảm ơn vì đã lắng nghe=))),',
  signature: 'Lamnd',
};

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

function createStarShape(outerR = 0.26, innerR = 0.11): THREE.Shape {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function ChristmasTreeFinale() {
  const sectionRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const letterStageRef = useRef<HTMLDivElement>(null);
  const envelopeCardRef = useRef<HTMLButtonElement>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [openTease, setOpenTease] = useState(false);

  // 3D Paper hover tilt + specular sheen on sealed envelope (desktop only)
  useLayoutEffect(() => {
    if (letterOpen) return;
    const card = envelopeCardRef.current;
    if (!card) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const mm = gsap.matchMedia();
    const floatTween = gsap.to(card, {
      y: -6,
      duration: 2.4,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
    mm.add('(min-width: 961px) and (hover: hover)', () => {
      const rxTo = gsap.quickTo(card, 'rotationX', { duration: 0.35, ease: 'power3.out' });
      const ryTo = gsap.quickTo(card, 'rotationY', { duration: 0.35, ease: 'power3.out' });

      const onMove = (e: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        rxTo(-ny * 22); // ±11deg
        ryTo(nx * 22); // ±11deg
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      };

      const onLeave = () => {
        rxTo(0);
        ryTo(0);
      };

      card.addEventListener('pointermove', onMove, { passive: true });
      card.addEventListener('pointerleave', onLeave);
      return () => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
      };
    });

    return () => {
      floatTween.kill();
      mm.revert();
    };
  }, [letterOpen]);

  useEffect(() => {
    if (!letterOpen || !letterStageRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      isAnimatingLetterRef.current = false;
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'expo.out', overwrite: 'auto' },
        onComplete: () => {
          isAnimatingLetterRef.current = false;
        },
      });
      tl.fromTo(
        '.personal-letter-sheet',
        { yPercent: 18, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.65, clearProps: 'transform,opacity,visibility' }
      )
        .fromTo(
          '.personal-letter-p',
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, stagger: 0.04, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
          '-=0.4'
        )
        .fromTo(
          '.personal-letter-sign',
          { y: 10, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power3.out', clearProps: 'transform,opacity,visibility' },
          '-=0.25'
        );
    }, letterStageRef);
    return () => ctx.revert();
  }, [letterOpen]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let assemblyTrigger: gsap.core.Tween | null = null;
    let frameId = 0;
    let resizeObs: ResizeObserver | null = null;
    let visObs: IntersectionObserver | null = null;
    let isVisible = true;
    let onCanvasMove: ((e: PointerEvent) => void) | null = null;
    let onCanvasClick: ((e: PointerEvent) => void) | null = null;

    const disposables: Array<{ dispose: () => void }> = [];

    try {
      const width = container.clientWidth || 620;
      const height = container.clientHeight || 620;

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
      camera.position.set(0, 0.25, 6.4);

      const ambient = new THREE.AmbientLight(0xdbeafe, 0.95);
      const hemi = new THREE.HemisphereLight(0xfef3c7, 0x0b291c, 1.0);
      const keyLight = new THREE.PointLight(0xffe4b5, 24, 20);
      keyLight.position.set(3.0, 3.6, 4.6);
      const rimLight = new THREE.PointLight(0x38bdf8, 13, 18);
      rimLight.position.set(-3.4, 1.6, -2.4);
      const warmUnder = new THREE.PointLight(0xd93829, 9, 14);
      warmUnder.position.set(0, -1.6, 2.8);
      scene.add(ambient, hemi, keyLight, rimLight, warmUnder);

      const rootGroup = new THREE.Group();
      rootGroup.scale.setScalar(1.04);
      rootGroup.position.y = -0.14;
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
      const snowGeo = new THREE.SphereGeometry(1.65, 40, 22, 0, Math.PI * 2, 0, Math.PI * 0.36);
      disposables.push(snowMat, snowGeo);
      const snowMound = new THREE.Mesh(snowGeo, snowMat);
      snowMound.scale.set(1.0, 0.28, 1.0);
      snowMound.position.y = -1.62;
      treeGroup.add(snowMound);

      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.9 });
      const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.48, 12);
      disposables.push(trunkMat, trunkGeo);
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = -1.28;
      treeGroup.add(trunk);

      // 2. Layered evergreen foliage boughs
      const foliageMats = [
        new THREE.MeshStandardMaterial({ color: 0x0e4429, roughness: 0.78, metalness: 0.06 }),
        new THREE.MeshStandardMaterial({ color: 0x145333, roughness: 0.74, metalness: 0.08 }),
        new THREE.MeshStandardMaterial({ color: 0x19633e, roughness: 0.72, metalness: 0.08 }),
      ];
      foliageMats.forEach((m) => disposables.push(m));

      const tiers = 11;
      const tierItems: Array<{ mesh: THREE.Mesh; baseY: number; idx: number }> = [];
      for (let i = 0; i < tiers; i += 1) {
        const progress = i / (tiers - 1);
        const radius = THREE.MathUtils.lerp(1.32, 0.24, progress);
        const heightTier = THREE.MathUtils.lerp(0.78, 0.46, progress);
        const yPos = THREE.MathUtils.lerp(-0.94, 1.4, progress);
        const radialSegs = i % 2 === 0 ? 11 : 13;

        const coneGeo = new THREE.ConeGeometry(radius, heightTier, radialSegs, 1);
        const pos = coneGeo.attributes.position;
        for (let v = 0; v < pos.count; v += 1) {
          const py = pos.getY(v);
          if (py < 0) {
            const px = pos.getX(v);
            const pz = pos.getZ(v);
            const jitter = 1 + Math.sin(v * 2.7 + i) * 0.08;
            pos.setXYZ(v, px * jitter, py + Math.cos(v * 1.9) * 0.04, pz * jitter);
          }
        }
        coneGeo.computeVertexNormals();
        disposables.push(coneGeo);

        const tierMesh = new THREE.Mesh(coneGeo, foliageMats[i % foliageMats.length]);
        tierMesh.position.y = yPos;
        tierMesh.rotation.y = i * 0.65;
        treeGroup.add(tierMesh);
        tierItems.push({ mesh: tierMesh, baseY: yPos, idx: i });
      }

      // 3. Helical glowing garland ribbon
      const helixPoints: THREE.Vector3[] = [];
      const turns = 4;
      const steps = 120;
      for (let i = 0; i <= steps; i += 1) {
        const p = i / steps;
        const angle = p * Math.PI * 2 * turns;
        const r = THREE.MathUtils.lerp(1.34, 0.16, p) + Math.sin(p * 18) * 0.015;
        const y = THREE.MathUtils.lerp(-1.12, 1.48, p);
        helixPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      }
      const garlandCurve = new THREE.CatmullRomCurve3(helixPoints);
      const garlandGeo = new THREE.TubeGeometry(garlandCurve, 130, 0.024, 8, false);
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

      // 4. Interactive 3D Baubles with dangling wish tags
      const baubleColors = [0xd93829, 0xe8b86d, 0x22c55e, 0x38bdf8, 0xec4899, 0xf4efe6];
      const capMat = new THREE.MeshStandardMaterial({ color: 0xe8b86d, metalness: 0.85, roughness: 0.2 });
      const tagMat = new THREE.MeshBasicMaterial({ color: 0xfaf5ec, side: THREE.DoubleSide });
      const baubleGeo = new THREE.SphereGeometry(0.095, 18, 18);
      const capGeo = new THREE.CylinderGeometry(0.028, 0.032, 0.038, 10);
      const tagGeo = new THREE.PlaneGeometry(0.058, 0.08);
      disposables.push(capMat, tagMat, baubleGeo, capGeo, tagGeo);

      const baubleMeshes: THREE.Mesh[] = [];
      const ornamentItems: Array<{ group: THREE.Group; baseY: number; baseScale: number; phase: number }> = [];
      const baubleCount = 34;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < baubleCount; i += 1) {
        const p = (i + 0.5) / baubleCount;
        const y = THREE.MathUtils.lerp(-1.06, 1.28, p);
        const radius = THREE.MathUtils.lerp(1.24, 0.24, p);
        const theta = i * goldenAngle;

        const colorHex = baubleColors[i % baubleColors.length];
        const mat = new THREE.MeshStandardMaterial({
          color: colorHex,
          metalness: 0.72,
          roughness: 0.16,
          emissive: colorHex,
          emissiveIntensity: 0.16,
        });
        disposables.push(mat);

        const ornament = new THREE.Group();
        const ball = new THREE.Mesh(baubleGeo, mat);
        const baseScale = THREE.MathUtils.lerp(1.1, 0.76, p);
        ball.userData = { wishIndex: i, baseScale };
        baubleMeshes.push(ball);

        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.y = 0.098;
        const tag = new THREE.Mesh(tagGeo, tagMat);
        tag.position.set(0, -0.12, 0.04);
        tag.rotation.z = Math.sin(i) * 0.14;
        ornament.add(ball, cap, tag);

        ornament.scale.setScalar(baseScale);
        ornament.position.set(Math.cos(theta) * radius, y, Math.sin(theta) * radius);
        ornament.lookAt(Math.cos(theta) * (radius + 1), y, Math.sin(theta) * (radius + 1));
        treeGroup.add(ornament);
        ornamentItems.push({ group: ornament, baseY: y, baseScale, phase: i * 0.45 });
      }

      // 5. Glowing 3D Star topper
      const starShape = createStarShape(0.26, 0.11);
      const starGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.065,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.02,
        bevelSegments: 2,
      });
      starGeo.center();
      const starMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfbbf24,
        emissiveIntensity: 1.55,
        metalness: 0.65,
        roughness: 0.2,
      });
      disposables.push(starGeo, starMat);
      const starTopper = new THREE.Mesh(starGeo, starMat);
      starTopper.position.y = 1.82;
      treeGroup.add(starTopper);

      const starLight = new THREE.PointLight(0xfde68a, 12, 5);
      starLight.position.set(0, 1.86, 0.25);
      treeGroup.add(starLight);

      // 6. Twinkling fairy lights
      const lightCount = 75;
      const lightPos = new Float32Array(lightCount * 3);
      for (let i = 0; i < lightCount; i += 1) {
        const p = Math.random() * 0.92;
        const y = THREE.MathUtils.lerp(-1.12, 1.4, p);
        const r = THREE.MathUtils.lerp(1.28, 0.2, p) * (0.94 + Math.random() * 0.12);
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
        size: 0.24,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      disposables.push(lightGeo, starTex, lightMat);
      treeGroup.add(new THREE.Points(lightGeo, lightMat));

      // 7. Gentle falling snow
      const snowCount = 95;
      const snowPos = new Float32Array(snowCount * 3);
      for (let i = 0; i < snowCount; i += 1) {
        snowPos[i * 3] = (Math.random() - 0.5) * 4.8;
        snowPos[i * 3 + 1] = (Math.random() - 0.5) * 4.6;
        snowPos[i * 3 + 2] = (Math.random() - 0.5) * 3.4;
      }
      const snowPGeo = new THREE.BufferGeometry();
      snowPGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
      const softTex = createGlowTexture(false);
      const snowPMat = new THREE.PointsMaterial({
        map: softTex,
        color: 0xf8fafc,
        size: 0.13,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      disposables.push(snowPGeo, softTex, snowPMat);
      rootGroup.add(new THREE.Points(snowPGeo, snowPMat));

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.minPolarAngle = 0.12;
      controls.maxPolarAngle = Math.PI - 0.12;
      controls.rotateSpeed = 0.85;
      controls.autoRotate = !reduced.matches;
      controls.autoRotateSpeed = 1.4;

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let hoveredBall: THREE.Mesh | null = null;
      let spinBoost = 0;

      const pickBauble = (e: PointerEvent): THREE.Mesh | null => {
        const rect = container.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(baubleMeshes, false);
        return hits.length > 0 ? (hits[0].object as THREE.Mesh) : null;
      };

      onCanvasMove = (e: PointerEvent) => {
        const hit = pickBauble(e);
        if (hoveredBall && hoveredBall !== hit && hoveredBall.parent) {
          hoveredBall.parent.scale.setScalar(hoveredBall.userData.baseScale);
        }
        hoveredBall = hit;
        if (hoveredBall && hoveredBall.parent) {
          hoveredBall.parent.scale.setScalar(hoveredBall.userData.baseScale * 1.35);
          container.style.cursor = 'pointer';
        } else {
          container.style.cursor = 'grab';
        }
      };
      onCanvasClick = () => {
        spinBoost = 2.6;
      };

      container.addEventListener('pointermove', onCanvasMove, { passive: true });
      container.addEventListener('pointerdown', onCanvasClick);

      const onResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 620;
        const h = container.clientHeight || 620;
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

      let assemblyProgress = reduced.matches ? 1 : 0;
      const assemblyProxy = { p: assemblyProgress };
      assemblyTrigger = !reduced.matches && sectionRef.current
        ? gsap.to(assemblyProxy, {
            p: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 92%',
              end: 'top 30%',
              scrub: 0.7,
            },
            onUpdate: () => {
              assemblyProgress = assemblyProxy.p;
            },
          })
        : null;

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

        const ap = assemblyProgress;
        for (const item of tierItems) {
          item.mesh.position.y = item.baseY + (1 - ap) * (0.95 + item.idx * 0.14);
          const s = THREE.MathUtils.lerp(0.68, 1, ap);
          item.mesh.scale.setScalar(s);
        }
        garlandMesh.scale.setScalar(THREE.MathUtils.lerp(0.65, 1, ap));
        garlandMesh.position.y = (1 - ap) * 0.72;
        starTopper.position.y = 1.82 + (1 - ap) * 1.65;
        starTopper.scale.setScalar(THREE.MathUtils.lerp(0.3, 1, ap));

        if (!reduced.matches) {
          t += dt;
          spinBoost *= Math.pow(0.08, dt);
          treeGroup.rotation.y += dt * (0.18 + spinBoost);
          starTopper.rotation.y = Math.sin(t * 1.1) * 0.35;
          garlandMat.emissiveIntensity = 1.55 + Math.sin(t * 2.4) * 0.35;
          lightMat.opacity = 0.78 + Math.sin(t * 3.1) * 0.16;

          for (const item of ornamentItems) {
            item.group.position.y = item.baseY + (1 - ap) * 0.45;
            item.group.rotation.z = Math.sin(t * 2.1 + item.phase) * 0.052; // ±3° gentle sway
          }

          const sAttr = snowPGeo.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < snowCount; i += 1) {
            let ny = sAttr.getY(i) - dt * (0.28 + (i % 5) * 0.04);
            if (ny < -2.2) ny = 2.3;
            sAttr.setY(i, ny);
          }
          sAttr.needsUpdate = true;
        }

        if (controls) controls.update();

        if (renderer) renderer.render(scene, camera);
      };

      frameId = requestAnimationFrame(animate);
    } catch {
      // Fallback CSS halo remains visible
    }

    return () => {
      cancelAnimationFrame(frameId);
      if (onCanvasMove) container.removeEventListener('pointermove', onCanvasMove);
      if (onCanvasClick) container.removeEventListener('pointerdown', onCanvasClick);
      if (resizeObs) resizeObs.disconnect();
      if (visObs) visObs.disconnect();
      if (controls) controls.dispose();
      disposables.forEach((d) => d.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      assemblyTrigger?.scrollTrigger?.kill();
      assemblyTrigger?.kill();
    };
  }, []);

  const isAnimatingLetterRef = useRef(false);
  const handleOpenLetter = () => {
    if (isAnimatingLetterRef.current) return;
    const card = envelopeCardRef.current;

    if (!openTease) {
      setOpenTease(true);
      if (card && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(
          card,
          { x: -7, rotation: -1.5 },
          { x: 0, rotation: 0, duration: 0.42, ease: 'elastic.out(1.4, 0.35)', clearProps: 'transform' }
        );
      }
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !card) {
      setOpenTease(false);
      setLetterOpen(true);
      return;
    }

    isAnimatingLetterRef.current = true;
    const wax = card.querySelector('.envelope-wax-button');
    const flap = card.querySelector('.envelope-flap-top');
    const tl = gsap.timeline({
      onComplete: () => {
        setOpenTease(false);
        setLetterOpen(true);
      },
    });
    if (wax) {
      tl.to(wax, { scale: 1.15, duration: 0.14, ease: 'power2.out' })
        .to(wax, { scale: 0, autoAlpha: 0, duration: 0.18, ease: 'power2.in' });
    }
    if (flap) {
      tl.to(flap, { rotationX: -180, transformOrigin: 'top center', duration: 0.34, ease: 'power2.inOut' }, '-=0.06');
    }
  };

  const handleFoldLetter = () => {
    if (isAnimatingLetterRef.current) return;
    const sheet = letterStageRef.current?.querySelector('.personal-letter-sheet');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !sheet) {
      setLetterOpen(false);
      return;
    }
    isAnimatingLetterRef.current = true;
    gsap.to(sheet, {
      yPercent: 16,
      autoAlpha: 0,
      duration: 0.28,
      ease: 'power2.in',
      overwrite: 'auto',
      onComplete: () => {
        isAnimatingLetterRef.current = false;
        setLetterOpen(false);
      },
    });
  };

  return (
    <section ref={sectionRef} id="tree-finale" className="tree-finale section-pad" aria-label="Cây thông Giáng sinh và bức thư tâm tư Libreria">
      <div className="shell tree-finale-grid">
        <div className="tree-finale-stage">
          <div className="tree-finale-halo" aria-hidden="true" />
          <div className="tree-finale-canvas" ref={hostRef} />
        </div>

        <div className="tree-finale-board" ref={letterStageRef}>
          <div className="eyebrow micro">{PERSONAL_LETTER.kicker}</div>
          <h2 className="tree-finale-title">
            Đôi lời <em> câu ca=)))</em>
          </h2>

          {!letterOpen ? (
            <div className="envelope-perspective">
              <button
                ref={envelopeCardRef}
                type="button"
                className="sealed-envelope-card"
                onClick={handleOpenLetter}
                aria-label="Mở bức thư gửi đại gia đình Lib Béo Mùa 8"
              >
              <span className="envelope-airmail-bar" aria-hidden="true" />
              <span className="envelope-flap-top" aria-hidden="true" />
              <span className="envelope-pocket-left" aria-hidden="true" />
              <span className="envelope-pocket-right" aria-hidden="true" />

              <div className="sealed-envelope-front">
                <div className="sealed-envelope-toprow">
                  <span className="micro envelope-from">TỪ: {PERSONAL_LETTER.signature}</span>
                  <span className="envelope-postmark micro" aria-hidden="true">24·12 HÀ NỘI</span>
                </div>

                <div className="sealed-envelope-center">
                  <span className="envelope-wax-button" aria-hidden="true">
                    <span>✦</span>
                  </span>
                  <span className="sealed-envelope-to">
                    {openTease ? 'Khoan! Chắc chưa đấy, chữ hơi xấu =)))' : PERSONAL_LETTER.salutation}
                  </span>
                  <span className="sealed-envelope-date micro">
                    {openTease ? 'BẤM PHÁT NỮA ĐỂ MỞ THẬT NÈ' : PERSONAL_LETTER.date}
                  </span>
                </div>
              </div>
            </button>
            </div>
          ) : (
            <div className="personal-envelope is-open">
              <div className="personal-envelope-header">
                <div className="personal-envelope-flap" aria-hidden="true" />
                <div className="personal-envelope-meta">
                  <span className="letter-wax-seal" style={{ backgroundColor: '#d93829' }} aria-hidden="true" />
                  <div>
                    <div className="micro letter-kicker">{PERSONAL_LETTER.date}</div>
                    <div className="personal-envelope-salutation">{PERSONAL_LETTER.salutation}</div>
                  </div>
                </div>
                <div className="personal-envelope-actions">
                  <span className="envelope-postmark micro" aria-hidden="true">24·12 HÀ NỘI</span>
                  <button
                    type="button"
                    className="letter-toggle-btn micro"
                    onClick={handleFoldLetter}
                    aria-expanded={letterOpen}
                  >
                    GẤP THƯ
                  </button>
                </div>
              </div>

              <article className="personal-letter-sheet" aria-live="polite">
                <div className="personal-letter-paragraphs">
                  {PERSONAL_LETTER.paragraphs.map((paragraph, idx) => (
                    <p key={idx} className="personal-letter-p">
                      {paragraph}
                    </p>
                  ))}
                </div>
                <div className="personal-letter-sign">
                  <span>{PERSONAL_LETTER.closing}</span>
                  <strong>{PERSONAL_LETTER.signature}</strong>
                </div>
              </article>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
