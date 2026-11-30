import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronLeft, ChevronRight, X, ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';

export default function Projects() {
  const sectionRef = useRef(null);
  const canvasHostRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const host = canvasHostRef.current;
    if (!section || !host) return;

    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.setAttribute('data-engine', 'three.js r169');
    renderer.domElement.setAttribute('aria-label', 'Featured projects');
    renderer.domElement.setAttribute('role', 'region');
    renderer.domElement.className = 'w-full h-full block cursor-pointer';
    host.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();
    const cardMeshes = [];
    const cardGroup = new THREE.Group();
    scene.add(cardGroup);

    const cardWidth = 3.2;
    const cardHeight = 2.05;

    PROJECTS.forEach((proj, idx) => {
      const textures = proj.images.map((src) => {
        const tex = loader.load(src);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
      });

      const geo = new THREE.PlaneGeometry(cardWidth, cardHeight);
      const mat = new THREE.MeshBasicMaterial({
        map: textures[0],
        transparent: true,
        opacity: 0.96,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { projectIndex: idx, textures, currentTex: 0 };

      // Crimson glass frame border
      const edges = new THREE.EdgesGeometry(geo);
      const border = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: 0xff2a3b, transparent: true, opacity: 0.42 })
      );
      mesh.add(border);

      cardGroup.add(mesh);
      cardMeshes.push(mesh);
    });

    // Cycle card thumbnails every 2.8s
    const texTimer = setInterval(() => {
      cardMeshes.forEach((m) => {
        const next = (m.userData.currentTex + 1) % m.userData.textures.length;
        m.userData.currentTex = next;
        m.material.map = m.userData.textures[next];
        m.material.needsUpdate = true;
      });
    }, 2800);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let scrollProgress = 0;

    const handleScroll = () => {
      const rect = section.getBoundingClientRect();
      const total = Math.max(1, section.offsetHeight - window.innerHeight);
      scrollProgress = Math.min(1, Math.max(0, -rect.top / total));
    };

    const handleClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(cardMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.projectIndex;
        setActiveSlide(0);
        setSelectedIndex(idx);
      }
    };

    const handleResize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('click', handleClick);
    handleScroll();

    let animId = 0;
    let smoothScroll = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      smoothScroll += (scrollProgress - smoothScroll) * 0.08;

      const totalCards = cardMeshes.length;
      const focusIdx = smoothScroll * (totalCards - 1);

      cardMeshes.forEach((mesh, i) => {
        const offset = i - focusIdx;
        const x = offset * 3.55;
        const z = -Math.abs(offset) * 1.45 + 1.2;
        const y = Math.sin(offset * 0.65) * 0.35 + Math.sin(t * 0.9 + i) * 0.06;
        const rotY = -offset * 0.22;
        const scale = Math.max(0.68, 1 - Math.abs(offset) * 0.12);

        mesh.position.set(x, y, z);
        mesh.rotation.y = rotY;
        mesh.scale.setScalar(scale);
        mesh.material.opacity = Math.max(0.28, 1 - Math.abs(offset) * 0.24);
      });

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };
    animate();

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
      className="relative z-10 w-full h-[350vh] min-h-[2600px] border-t border-white/5"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between py-20 px-6 md:px-12 lg:px-20">
        {/* Sticky Header */}
        <div className="max-w-7xl w-full mx-auto pointer-events-none z-10">
          <p className="text-[#a31515] text-xs sm:text-sm font-bold uppercase tracking-[0.22em] mb-2">
            FEATURED WORKS
          </p>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white uppercase tracking-tight">
            PROJECTS.
          </h2>
          <div className="w-20 h-1.5 bg-[#a31515] rounded-full mt-4" />
        </div>

        {/* 3D WebGL Gallery */}
        <div ref={canvasHostRef} className="absolute inset-0 z-[5]" />

        {/* Quick-select fallback & hint bar at bottom */}
        <div className="relative z-10 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
          <p className="text-xs font-mono uppercase tracking-widest text-gray-400">
            Scroll to explore · Click any 3D card for details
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
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="glass max-w-3xl w-full rounded-3xl p-5 md:p-8 !bg-[#0d0d11]/95 max-h-[90vh] overflow-y-auto"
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
