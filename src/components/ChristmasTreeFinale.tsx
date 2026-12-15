import { FormEvent, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { WISH_COLORS, type TreeWish } from '../data/wishes';

type Props = {
  wishes: TreeWish[];
  activeWish: TreeWish | null;
  onSelectWish: (wish: TreeWish) => void;
  onAddWish: (wish: Omit<TreeWish, 'id' | 'createdAt'>) => Promise<void>;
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
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function ChristmasTreeFinale({ wishes, activeWish, onSelectWish, onAddWish }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const wishesRef = useRef<TreeWish[]>(wishes);
  const onSelectRef = useRef(onSelectWish);
  wishesRef.current = wishes;
  onSelectRef.current = onSelectWish;

  const [boardTab, setBoardTab] = useState<'write' | 'read'>('write');
  const [recipient, setRecipient] = useState('');
  const [name, setName] = useState('');
  const [group, setGroup] = useState('Bạn đọc & Khách tham dự');
  const [message, setMessage] = useState('');
  const [color, setColor] = useState<string>(WISH_COLORS[0].hex);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;
    let resizeObs: ResizeObserver | null = null;
    let visObs: IntersectionObserver | null = null;
    let isVisible = true;
    let onPointerMove: ((e: PointerEvent) => void) | null = null;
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
      treeGroup.add(new THREE.Mesh(garlandGeo, garlandMat));

      // 4. Interactive 3D Baubles with dangling wish tags
      const baubleColors = [0xd93829, 0xe8b86d, 0x22c55e, 0x38bdf8, 0xec4899, 0xf4efe6];
      const capMat = new THREE.MeshStandardMaterial({ color: 0xe8b86d, metalness: 0.85, roughness: 0.2 });
      const tagMat = new THREE.MeshBasicMaterial({ color: 0xfaf5ec, side: THREE.DoubleSide });
      const baubleGeo = new THREE.SphereGeometry(0.095, 18, 18);
      const capGeo = new THREE.CylinderGeometry(0.028, 0.032, 0.038, 10);
      const tagGeo = new THREE.PlaneGeometry(0.058, 0.08);
      disposables.push(capMat, tagMat, baubleGeo, capGeo, tagGeo);

      const baubleMeshes: THREE.Mesh[] = [];
      const baubleCount = 34;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < baubleCount; i += 1) {
        const p = (i + 0.5) / baubleCount;
        const y = THREE.MathUtils.lerp(-1.06, 1.28, p);
        const radius = THREE.MathUtils.lerp(1.24, 0.24, p);
        const theta = i * goldenAngle;

        const colorHex = wishesRef.current[i]?.color || baubleColors[i % baubleColors.length];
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
        ball.userData = { wishIndex: i, baseScale: THREE.MathUtils.lerp(1.1, 0.76, p) };
        baubleMeshes.push(ball);

        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.y = 0.098;
        const tag = new THREE.Mesh(tagGeo, tagMat);
        tag.position.set(0, -0.12, 0.04);
        tag.rotation.z = Math.sin(i) * 0.14;
        ornament.add(ball, cap, tag);

        ornament.scale.setScalar(ball.userData.baseScale);
        ornament.position.set(Math.cos(theta) * radius, y, Math.sin(theta) * radius);
        ornament.lookAt(Math.cos(theta) * (radius + 1), y, Math.sin(theta) * (radius + 1));
        treeGroup.add(ornament);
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

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let hoveredBall: THREE.Mesh | null = null;
      const targetRot = { x: 0, y: 0 };
      let spinBoost = 0;

      const pickBauble = (e: PointerEvent): THREE.Mesh | null => {
        const rect = container.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(baubleMeshes, false);
        return hits.length > 0 ? (hits[0].object as THREE.Mesh) : null;
      };

      onPointerMove = (e: PointerEvent) => {
        targetRot.y = (e.clientX / window.innerWidth - 0.5) * 0.42;
        targetRot.x = (e.clientY / window.innerHeight - 0.5) * 0.18;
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
      onCanvasClick = (e: PointerEvent) => {
        const hit = pickBauble(e);
        const list = wishesRef.current;
        if (hit && list.length > 0) {
          const wish = list[hit.userData.wishIndex % list.length];
          onSelectRef.current(wish);
          setBoardTab('read');
          spinBoost = 1.4;
        } else {
          spinBoost = 2.6;
        }
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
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
          treeGroup.rotation.y += dt * (0.26 + spinBoost);
          starTopper.rotation.y = Math.sin(t * 1.1) * 0.35;
          garlandMat.emissiveIntensity = 1.55 + Math.sin(t * 2.4) * 0.35;
          lightMat.opacity = 0.78 + Math.sin(t * 3.1) * 0.16;

          const sAttr = snowPGeo.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < snowCount; i += 1) {
            let ny = sAttr.getY(i) - dt * (0.28 + (i % 5) * 0.04);
            if (ny < -2.2) ny = 2.3;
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
      if (onCanvasMove) container.removeEventListener('pointermove', onCanvasMove);
      if (onCanvasClick) container.removeEventListener('pointerdown', onCanvasClick);
      if (resizeObs) resizeObs.disconnect();
      if (visObs) visObs.disconnect();
      disposables.forEach((d) => d.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, [wishes.length]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim() || saving) return;
    setSaving(true);
    setStatus('');
    try {
      const roleLabel = group.trim() || 'Bạn đọc';
      const formattedGroup = recipient.trim()
        ? `Gửi ${recipient.trim()} · ${roleLabel}`
        : roleLabel;
      await onAddWish({
        name: name.trim(),
        group: formattedGroup,
        message: message.trim(),
        color,
      });
      setRecipient('');
      setName('');
      setMessage('');
      setStatus('Đã niêm phong & treo bức thư lên cây thông Mùa 8!');
      setBoardTab('read');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="tree-finale" className="tree-finale section-pad" aria-label="Cây thông lời chúc Giáng sinh Libreria">
      <div className="shell tree-finale-grid">
        <div className="tree-finale-stage">
          <div className="tree-finale-halo" aria-hidden="true" />
          <div className="tree-finale-canvas" ref={hostRef} />
          {activeWish && (
            <div className="tree-wish-bubble tree-finale-bubble" role="status" aria-live="polite">
              <span className="wish-dot" style={{ backgroundColor: activeWish.color }} aria-hidden="true" />
              <div className="wish-bubble-copy">
                <div className="micro wish-author">
                  {activeWish.name} · {activeWish.group}
                </div>
                <p>“{activeWish.message}”</p>
              </div>
            </div>
          )}
          <p className="tree-finale-hint micro">CHẠM VÀO QUẢ CHÂU TRÊN CÂY ĐỂ MỞ TÂM THƯ</p>
        </div>

        <div className="tree-finale-board">
          <div className="eyebrow micro">TÂM THƯ GIÁNG SINH · LIBRERIA MÙA 8</div>
          <h2 className="tree-finale-title">
            Gửi tâm thư <em>lên cây.</em>
          </h2>
          <p className="tree-finale-lead">
            Viết một bức thư tâm sự, lời cảm ơn gửi đồng đội, hoặc điều ước mùa đông để niêm phong thành quả châu trên cây thông Libreria.
          </p>

          <div className="letterbox-tabs" role="tablist" aria-label="Chế độ hộp thư cây thông">
            <button
              type="button"
              role="tab"
              aria-selected={boardTab === 'write'}
              className={`letterbox-tab micro ${boardTab === 'write' ? 'is-active' : ''}`}
              onClick={() => setBoardTab('write')}
            >
              ✍ Viết thư tâm sự
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={boardTab === 'read'}
              className={`letterbox-tab micro ${boardTab === 'read' ? 'is-active' : ''}`}
              onClick={() => setBoardTab('read')}
            >
              ✉ Đọc thư trên cây ({wishes.length})
            </button>
          </div>

          {boardTab === 'write' ? (
            <form className="wish-form letterbox-form" onSubmit={handleSubmit}>
              <label>
                <span className="micro">GỬI TỚI (NGƯỜI NHẬN)</span>
                <input
                  type="text"
                  maxLength={60}
                  placeholder="Ví dụ: Đại gia đình Libreria, một người bạn, hoặc chính mình năm sau..."
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                />
              </label>

              <label>
                <div className="letter-label-row">
                  <span className="micro">BỨC THƯ TÂM SỰ CỦA BẠN</span>
                  <span className="micro letter-char-count">{message.length} / 1000</span>
                </div>
                <textarea
                  className="letter-textarea"
                  rows={6}
                  maxLength={1000}
                  required
                  placeholder="Thân gửi... Mùa đông năm nay bạn có điều gì muốn kể, lời cảm ơn nào chưa kịp nói, hay một kỷ niệm đẹp cùng nhà Gấu không?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </label>

              <div className="wish-form-row">
                <label>
                  <span className="micro">KÝ TÊN (NGƯỜI GỬI)</span>
                  <input
                    type="text"
                    maxLength={48}
                    required
                    placeholder="Ví dụ: Minh Anh"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <label>
                  <span className="micro">VAI TRÒ / KỶ NIỆM</span>
                  <input
                    type="text"
                    maxLength={48}
                    placeholder="BTC / Khách Jingle Bear / TNV..."
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                  />
                </label>
              </div>

              <div className="wish-color-row">
                <span className="micro">MÀU SÁP NIÊM PHONG (QUẢ CHÂU)</span>
                <div className="wish-color-swatches">
                  {WISH_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`wish-swatch ${color === c.hex ? 'is-selected' : ''}`}
                      style={{ backgroundColor: c.hex }}
                      onClick={() => setColor(c.hex)}
                      aria-label={c.label}
                      aria-pressed={color === c.hex}
                    />
                  ))}
                </div>
              </div>

              <div className="wish-submit-row">
                <button type="submit" className="tree-action-btn is-primary micro" disabled={saving}>
                  {saving ? 'ĐANG NIÊM PHONG...' : `✦ NIÊM PHONG & TREO THƯ (${wishes.length})`}
                </button>
                {status && <span className="wish-status">{status}</span>}
              </div>
            </form>
          ) : (
            <div className="letterbox-reader">
              {activeWish && (
                <article className="letter-sheet" aria-live="polite">
                  <div className="letter-sheet-head">
                    <span className="letter-wax-seal" style={{ backgroundColor: activeWish.color }} aria-hidden="true" />
                    <div>
                      <div className="micro letter-kicker">TÂM THƯ ĐANG MỞ · {activeWish.createdAt}</div>
                      <div className="letter-recipient">{activeWish.group}</div>
                    </div>
                  </div>
                  <p className="letter-body">{activeWish.message}</p>
                  <div className="letter-signature">
                    <span>Thân mến,</span>
                    <strong>{activeWish.name}</strong>
                  </div>
                </article>
              )}

              <div className="wish-list-wrap">
                <div className="micro wish-list-title">HỘP THƯ ĐANG TREO TRÊN CÂY ({wishes.length})</div>
                <div className="wish-list wish-list-compact">
                  {wishes.map((item) => (
                    <button
                      type="button"
                      className={`wish-list-item wish-list-btn ${activeWish?.id === item.id ? 'is-active' : ''}`}
                      key={item.id}
                      onClick={() => {
                        onSelectWish(item);
                        setBoardTab('read');
                      }}
                    >
                      <span className="wish-dot" style={{ backgroundColor: item.color }} aria-hidden="true" />
                      <div>
                        <div className="micro wish-author">
                          {item.name} · {item.group}
                        </div>
                        <p>{item.message}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
