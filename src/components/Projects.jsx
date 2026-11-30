import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, X, ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';

const RAIL_POINTS = [
  new THREE.Vector3(0, 3, -60),
  new THREE.Vector3(-10, 2, -34),
  new THREE.Vector3(-12, 0.5, -14),
  new THREE.Vector3(-7, -0.4, -1),
  new THREE.Vector3(0, -0.8, 3.2),
  new THREE.Vector3(7, -0.4, -1),
  new THREE.Vector3(12, 0.6, -12),
  new THREE.Vector3(9, 1.6, -26),
  new THREE.Vector3(2, 2.2, -34),
];

const SPACING = 0.13;
const RAIL_SPAN = 1.7;
const FLY_SPAN = 0.35;
const HOLD = 0.12;
const ASPECT = 16 / 9;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function Projects() {
  const sectionRef = useRef(null);
  const canvasHostRef = useRef(null);
  const headerRef = useRef(null);

  const [selectedIndex, setSelectedIndex] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, project: null });

  // Heading blur-slide reveal
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const targets = el.querySelectorAll('[data-proj-reveal]');
    gsap.set(targets, { opacity: 0, y: 20, filter: 'blur(12px)' });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            targets.forEach((node, idx) => {
              gsap.to(node, {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                duration: 0.8,
                delay: idx * 0.055,
                ease: 'power3.out',
                overwrite: true,
              });
            });
          } else {
            targets.forEach((node) => {
              gsap.to(node, {
                opacity: 0,
                y: 20,
                filter: 'blur(12px)',
                duration: 0.65,
                ease: 'power3.out',
                overwrite: true,
              });
            });
          }
        });
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Three.js S-curve rail -> Quadratic Bezier fly-to-grid 3x3 finale
  useEffect(() => {
    const section = sectionRef.current;
    const host = canvasHostRef.current;
    if (!section || !host) return;

    let width = host.clientWidth || window.innerWidth;
    let height = host.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    camera.position.set(0, 0, 9);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.setAttribute('data-engine', 'three.js r169');
    renderer.domElement.setAttribute('aria-label', 'Featured projects');
    renderer.domElement.setAttribute('role', 'region');
    renderer.domElement.className = 'w-full h-full block cursor-pointer';
    host.appendChild(renderer.domElement);

    const curve = new THREE.CatmullRomCurve3(RAIL_POINTS, false, 'centripetal');
    const curveEndPos = curve.getPointAt(1);
    const loader = new THREE.TextureLoader();

    const cards = PROJECTS.map((proj, idx) => {
      const textures = proj.images.map((src) => {
        const tex = loader.load(src);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
      });

      const geo = new THREE.PlaneGeometry(ASPECT, 1, 24, 14);
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          uMap: { value: textures[0] },
          uOpacity: { value: 1 },
          uHover: { value: 0 },
          uAspect: { value: ASPECT },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uOpacity;
          uniform float uHover;
          uniform float uAspect;
          varying vec2 vUv;

          float sdRoundedBox(vec2 p, vec2 b, float r) {
            vec2 q = abs(p) - b + r;
            return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
          }

          void main() {
            vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
            vec2 b = vec2(uAspect * 0.5, 0.5);
            float d = sdRoundedBox(p, b, 0.07);
            float alpha = 1.0 - smoothstep(-0.008, 0.004, d);
            if (alpha <= 0.01) discard;

            vec4 tex = texture2D(uMap, vUv);
            // Soft top-left glass reflection
            float sheen = smoothstep(0.9, 0.1, vUv.x + (1.0 - vUv.y)) * 0.14;
            // Bottom crimson hover glow
            float redGlow = smoothstep(0.65, 0.0, vUv.y) * uHover * 0.25;
            vec3 col = tex.rgb + vec3(sheen) + vec3(0.95, 0.12, 0.22) * redGlow;

            // Liquid glass rim
            float rim = smoothstep(-0.024, -0.004, d) * (1.0 - smoothstep(-0.004, 0.004, d));
            vec3 rimCol = mix(vec3(0.75, 0.75, 0.8), vec3(1.0, 0.3, 0.38), uHover);
            col = mix(col, rimCol, rim * (0.45 + uHover * 0.45));

            gl_FragColor = vec4(col, alpha * uOpacity);
          }
        `,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { projectIndex: idx, textures, currentTex: 0 };
      scene.add(mesh);

      return { mesh, mat, idx, hover: 0 };
    });

    // Cycle card thumbnails every 2.4s
    const texTimer = setInterval(() => {
      cards.forEach((c) => {
        const next = (c.mesh.userData.currentTex + 1) % c.mesh.userData.textures.length;
        c.mesh.userData.currentTex = next;
        c.mat.uniforms.uMap.value = c.mesh.userData.textures[next];
      });
    }, 2400);

    // Compute 3x3 (or 2-col on narrow screens) grid layout in world space at z=0
    const getGridLayout = (w, h) => {
      const aspect = w / h;
      const viewH = 2 * Math.tan(THREE.MathUtils.degToRad(42 / 2)) * 9;
      const viewW = viewH * aspect;
      const cols = aspect < 0.8 ? 2 : 3;
      const rows = Math.ceil(PROJECTS.length / cols);
      const gap = Math.min(viewW, viewH) * 0.025;
      const topOffset = viewH * 0.24;
      const availW = viewW * 0.78;
      const availH = viewH * 0.62;
      const cellWByW = (availW - gap * (cols - 1)) / cols;
      const cellHByH = (availH - gap * (rows - 1)) / rows;
      const cellH = Math.min(cellWByW / ASPECT, cellHByH);
      const cellW = cellH * ASPECT;

      const totalW = cols * cellW + (cols - 1) * gap;
      const totalH = rows * cellH + (rows - 1) * gap;
      const startX = -totalW / 2 + cellW / 2;
      const startY = totalH / 2 - cellH / 2 - topOffset * 0.45;

      return { viewW, viewH, cols, cellW, cellH, gap, startX, startY };
    };

    let layout = getGridLayout(width, height);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let hoveredCardIdx = -1;
    let targetScroll = 0;
    let smoothScroll = 0;

    const handleScroll = () => {
      const rect = section.getBoundingClientRect();
      const total = Math.max(1, section.offsetHeight - window.innerHeight);
      targetScroll = THREE.MathUtils.clamp(-rect.top / total, 0, 1);
    };

    const handlePointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        cards.map((c) => c.mesh),
        false
      );
      if (hits.length > 0) {
        const idx = hits[0].object.userData.projectIndex;
        hoveredCardIdx = idx;
        setTooltip({
          visible: true,
          x: e.clientX + 18,
          y: e.clientY + 18,
          project: PROJECTS[idx],
        });
      } else {
        hoveredCardIdx = -1;
        setTooltip((t) => (t.visible ? { ...t, visible: false } : t));
      }
    };

    const handleClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        cards.map((c) => c.mesh),
        false
      );
      if (hits.length > 0) {
        const idx = hits[0].object.userData.projectIndex;
        setActiveSlide(0);
        setSelectedIndex(idx);
      }
    };

    const handleResize = () => {
      width = host.clientWidth || window.innerWidth;
      height = host.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      layout = getGridLayout(width, height);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', () => {
      hoveredCardIdx = -1;
      setTooltip((t) => ({ ...t, visible: false }));
    });
    renderer.domElement.addEventListener('click', handleClick);
    handleScroll();

    const totalSpan = (PROJECTS.length - 1) * SPACING + RAIL_SPAN + FLY_SPAN + HOLD;
    const up = new THREE.Vector3(0, 1, 0);
    const tangentXZ = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const rotMat = new THREE.Matrix4();
    const railQuat = new THREE.Quaternion();
    const flatQuat = new THREE.Quaternion();
    const rollQuat = new THREE.Quaternion();
    const zAxis = new THREE.Vector3(0, 0, 1);

    let animId = 0;
    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      smoothScroll += (targetScroll - smoothScroll) * (1 - Math.exp(-7 * dt));
      const hoverLerp = 1 - Math.exp(-9 * dt);

      const railScaleBase = 3.4 / ASPECT;

      cards.forEach((card, e) => {
        const i = smoothScroll * totalSpan - e * SPACING;
        const isHovered = e === hoveredCardIdx;
        card.hover += ((isHovered ? 1 : 0) - card.hover) * hoverLerp;

        const col = e % layout.cols;
        const row = Math.floor(e / layout.cols);
        const cellX = layout.startX + col * (layout.cellW + layout.gap);
        const cellY = layout.startY - row * (layout.cellH + layout.gap);

        let opacity = 1;

        if (i <= 0) {
          opacity = 0;
          card.mesh.position.copy(RAIL_POINTS[0]);
        } else if (i < RAIL_SPAN) {
          const u = THREE.MathUtils.clamp(i / RAIL_SPAN, 0, 1);
          opacity = Math.min(1, i / 0.12);
          const pos = curve.getPointAt(u);
          const tan = curve.getTangentAt(u);
          tangentXZ.set(tan.x, 0, tan.z).normalize();
          normal.crossVectors(tangentXZ, up).normalize();
          if (normal.z < 0) normal.negate();

          const right = new THREE.Vector3().crossVectors(up, normal).normalize();
          const correctedUp = new THREE.Vector3().crossVectors(normal, right).normalize();
          rotMat.makeBasis(right, correctedUp, normal);
          railQuat.setFromRotationMatrix(rotMat);

          card.mesh.position.copy(pos);
          card.mesh.quaternion.copy(railQuat);
          card.mesh.scale.setScalar(railScaleBase * (1 + card.hover * 0.05));
        } else {
          // Quadratic Bezier fly-to-grid finale
          const rawFly = THREE.MathUtils.clamp((i - RAIL_SPAN) / FLY_SPAN, 0, 1);
          const fly = easeInOutCubic(rawFly);

          const side = col === 0 ? -1 : 1;
          const vert = row === 0 ? 1 : -1;
          const p0 = curveEndPos;
          const p1 = new THREE.Vector3(
            cellX + side * 0.9 * layout.cellW,
            cellY + vert * 1.6 * layout.cellH,
            1.2
          );
          const p2 = new THREE.Vector3(cellX, cellY, 0);

          const oneMinus = 1 - fly;
          card.mesh.position.set(
            oneMinus * oneMinus * p0.x + 2 * oneMinus * fly * p1.x + fly * fly * p2.x,
            oneMinus * oneMinus * p0.y + 2 * oneMinus * fly * p1.y + fly * fly * p2.y,
            oneMinus * oneMinus * p0.z + 2 * oneMinus * fly * p1.z + fly * fly * p2.z
          );

          const tanEnd = curve.getTangentAt(1);
          tangentXZ.set(tanEnd.x, 0, tanEnd.z).normalize();
          normal.crossVectors(tangentXZ, up).normalize();
          if (normal.z < 0) normal.negate();
          const right = new THREE.Vector3().crossVectors(up, normal).normalize();
          const correctedUp = new THREE.Vector3().crossVectors(normal, right).normalize();
          rotMat.makeBasis(right, correctedUp, normal);
          railQuat.setFromRotationMatrix(rotMat);

          card.mesh.quaternion.slerpQuaternions(railQuat, flatQuat, fly);
          rollQuat.setFromAxisAngle(zAxis, Math.sin(Math.PI * fly) * 0.18);
          card.mesh.quaternion.multiply(rollQuat);

          const s = THREE.MathUtils.lerp(railScaleBase, layout.cellH, fly);
          card.mesh.scale.setScalar(s * (1 + card.hover * 0.05));
        }

        card.mat.uniforms.uOpacity.value = opacity;
        card.mat.uniforms.uHover.value = card.hover;
      });

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      clearInterval(texTimer);
      cancelAnimationFrame(animId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', handleClick);
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const selectedProject = selectedIndex !== null ? PROJECTS[selectedIndex] : null;

  const handlePrev = () => {
    setActiveSlide(0);
    setSelectedIndex((i) => (i === 0 ? PROJECTS.length - 1 : i - 1));
  };

  const handleNext = () => {
    setActiveSlide(0);
    setSelectedIndex((i) => (i === PROJECTS.length - 1 ? 0 : i + 1));
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      style={{ height: '420vh' }}
      className="relative z-10 w-full min-h-[2800px] border-t border-white/5"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between py-20 px-6 md:px-12 lg:px-20">
        {/* Sticky Header */}
        <div ref={headerRef} className="max-w-7xl w-full mx-auto pointer-events-none z-10">
          <p
            data-proj-reveal
            className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em] mb-2"
          >
            FEATURED WORKS
          </p>
          <h2
            data-proj-reveal
            className="text-3xl sm:text-5xl md:text-6xl font-black text-white uppercase tracking-tight"
          >
            PROJECTS.
          </h2>
          <div data-proj-reveal className="w-20 h-1.5 bg-[#a31515] rounded-full mt-4" />
        </div>

        {/* 3D WebGL Gallery */}
        <div ref={canvasHostRef} className="absolute inset-0 z-[5]" />

        {/* Floating Hover Tooltip */}
        <div
          className={`fixed z-30 pointer-events-none glass rounded-2xl px-4 py-3 max-w-[16rem] transition-opacity duration-200 ${
            tooltip.visible && tooltip.project ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.project && (
            <>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#ff2a3b] block">
                {tooltip.project.id} · {tooltip.project.category}
              </span>
              <p className="text-xs font-bold text-white leading-snug mt-0.5">
                {tooltip.project.title}
              </p>
            </>
          )}
        </div>

        {/* Bottom quick-select bar */}
        <div className="relative z-10 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
          <p className="text-xs font-mono uppercase tracking-widest text-gray-400">
            Scroll to fly cards into grid · Click any card for details
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PROJECTS.map((p, idx) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => {
                  setActiveSlide(0);
                  setSelectedIndex(idx);
                }}
                className="glass-chip px-2.5 py-1 rounded-full text-[11px] font-mono"
              >
                {p.id}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          className="modal-backdrop-enter fixed inset-0 z-[120] bg-black/55 backdrop-blur-2xl flex items-center justify-center p-4 md:p-8"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="modal-dialog-enter glass glass-strong max-w-3xl w-full rounded-3xl p-5 md:p-8 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <span className="glass-chip-red inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider mb-2">
                  {selectedProject.category}
                </span>
                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">
                  {selectedProject.id} — {selectedProject.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Previous project"
                  onClick={handlePrev}
                  className="glass-chip w-9 h-9 rounded-full flex items-center justify-center"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Next project"
                  onClick={handleNext}
                  className="glass-chip w-9 h-9 rounded-full flex items-center justify-center"
                >
                  <ChevronRight size={18} />
                </button>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setSelectedIndex(null)}
                  className="glass-chip w-9 h-9 rounded-full flex items-center justify-center hover:!border-[#ff334b]"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Preview Image */}
            <div className="relative rounded-2xl overflow-hidden border border-white/10 mb-5 bg-black">
              <img
                src={selectedProject.images[activeSlide]}
                alt={selectedProject.title}
                className="w-full aspect-video object-cover"
              />
              <div className="flex items-center justify-center gap-2 py-2.5 bg-black/60">
                {selectedProject.images.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    aria-label={`Preview ${i + 1}`}
                    onClick={() => setActiveSlide(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      activeSlide === i ? 'w-6 bg-[#ff2a3b]' : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-5">
              {selectedProject.description}
            </p>

            <div className="flex flex-wrap gap-2 mb-6">
              {selectedProject.tags.map((tag) => (
                <span key={tag} className="glass-chip px-3 py-1.5 rounded-full text-xs font-medium">
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex justify-end">
              <a
                href="#contact"
                onClick={() => setSelectedIndex(null)}
                className="glass-red px-6 py-2.5 rounded-full text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
              >
                DISCUSS PROJECT
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
