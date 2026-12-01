import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import VenomButton from './VenomButton';

const SHARD_POLYS_DESKTOP = [
  [
    [0, 0],
    [0.22, 0],
    [0.48, 0.62],
    [0.385, 0.72],
    [0.34, 1],
    [0, 1],
  ],
  [
    [0.22, 0],
    [0.515, 0],
    [0.716, 0.49],
    [0.48, 0.62],
  ],
  [
    [0.515, 0],
    [0.84, 0],
    [0.716, 0.49],
  ],
  [
    [0.84, 0],
    [1, 0],
    [1, 1],
    [0.865, 1],
    [0.716, 0.49],
  ],
  [
    [0.385, 0.72],
    [0.48, 0.62],
    [0.716, 0.49],
    [0.865, 1],
    [0.34, 1],
  ],
];

function buildRoundedShape(pts, W, H, inset, radius) {
  // Convert normalized [0..1] to centered world coords [-W/2..W/2, -H/2..H/2]
  const world = pts.map(([nx, ny]) => [
    (nx - 0.5) * W,
    (0.5 - ny) * H,
  ]);

  // Compute centroid for slight inset gap
  let cx = 0;
  let cy = 0;
  for (const [x, y] of world) {
    cx += x;
    cy += y;
  }
  cx /= world.length;
  cy /= world.length;

  const insetPts = world.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const len = Math.hypot(dx, dy) || 1;
    const shrink = Math.min(inset, len * 0.15);
    return [x - (dx / len) * shrink, y - (dy / len) * shrink];
  });

  const shape = new THREE.Shape();
  const n = insetPts.length;
  for (let i = 0; i < n; i++) {
    const prev = insetPts[(i - 1 + n) % n];
    const curr = insetPts[i];
    const next = insetPts[(i + 1) % n];

    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const l1 = Math.hypot(v1x, v1y) || 1;

    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const l2 = Math.hypot(v2x, v2y) || 1;

    const r = Math.min(radius, l1 * 0.35, l2 * 0.35);
    const p1x = curr[0] + (v1x / l1) * r;
    const p1y = curr[1] + (v1y / l1) * r;
    const p2x = curr[0] + (v2x / l2) * r;
    const p2y = curr[1] + (v2y / l2) * r;

    if (i === 0) shape.moveTo(p1x, p1y);
    else shape.lineTo(p1x, p1y);
    shape.quadraticCurveTo(curr[0], curr[1], p2x, p2y);
  }
  shape.closePath();
  return { shape, cx, cy };
}

export default function Hero({ ready = true }) {
  const sectionRef = useRef(null);
  const canvasHostRef = useRef(null);
  const copyRef = useRef(null);

  // GSAP Blur-Slide Reveal on Hero Copy
  useEffect(() => {
    const copyEl = copyRef.current;
    if (!copyEl) return;
    const targets = copyEl.querySelectorAll('[data-hero-reveal]');
    gsap.set(targets, { opacity: 0, y: 20, filter: 'blur(12px)' });

    if (!ready) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            targets.forEach((el, idx) => {
              el.setAttribute('data-reveal-visible', 'true');
              gsap.to(el, {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                duration: 0.8,
                delay: Math.min((idx % 5) * 0.055, 0.22),
                ease: 'power3.out',
                overwrite: true,
              });
            });
          } else {
            targets.forEach((el) => {
              el.setAttribute('data-reveal-visible', 'false');
              gsap.to(el, {
                opacity: 0,
                y: 20,
                filter: 'blur(12px)',
                duration: 0.65,
                delay: 0,
                ease: 'power3.out',
                overwrite: true,
              });
            });
          }
        });
      },
      { threshold: 0, rootMargin: '-4% 0px -4% 0px' }
    );

    observer.observe(copyEl);
    return () => observer.disconnect();
  }, [ready]);

  // Three.js 5-Shard Extruded Glass Fracture + Drag + Scroll Explosion
  useEffect(() => {
    const section = sectionRef.current;
    const host = canvasHostRef.current;
    if (!section || !host) return;

    let width = host.clientWidth || window.innerWidth;
    let height = host.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.setAttribute('data-engine', 'three.js r169');
    renderer.domElement.className = 'w-full h-full block';
    host.appendChild(renderer.domElement);

    // Lighting with strong specular rim & crimson edge glow
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.45);
    dirLight.position.set(2.5, 5, 8);
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0xff2a3b, 1.35);
    rimLight.position.set(-4, -2, 4);
    scene.add(rimLight);

    const cursorLight = new THREE.PointLight(0xff2a3b, 0, 8);
    cursorLight.position.set(0, 0, 2.5);
    scene.add(cursorLight);

    const shardGroup = new THREE.Group();
    scene.add(shardGroup);

    const texLoader = new THREE.TextureLoader();
    const redBgTex = texLoader.load('/assets/hero-red-bg.jpg');
    redBgTex.colorSpace = THREE.SRGBColorSpace;
    let profileAspect = 0.75;
    const profileTex = texLoader.load('/media/profile.jpg', (tex) => {
      if (tex.image && tex.image.width && tex.image.height) {
        profileAspect = tex.image.width / tex.image.height;
        buildShards();
      }
    });
    profileTex.colorSpace = THREE.SRGBColorSpace;

    // World dimensions visible at z=0 for FOV 35, camZ=10
    const getWorldSize = (w, h) => {
      const vH = 2 * Math.tan(THREE.MathUtils.degToRad(35 / 2)) * 10;
      const vW = vH * (w / h);
      return { W: vW * 0.9, H: vH * 0.84 };
    };

    let { W, H } = getWorldSize(width, height);

    const shards = [];
    const buildShards = () => {
      // Clear previous
      while (shardGroup.children.length > 0) {
        const c = shardGroup.children[0];
        shardGroup.remove(c);
      }
      shards.length = 0;

      const isMobile = width < 768;
      const polys = isMobile
        ? SHARD_POLYS_DESKTOP.map((p) => p.map(([x, y]) => [y, x]))
        : SHARD_POLYS_DESKTOP;

      const minDim = Math.min(W, H);
      const inset = minDim * 0.006;
      const radius = minDim * 0.022;
      const depth = minDim * 0.04;

      // Aspect-preserving object-cover UV mapping (zero edge-clamping) showing head, neck, and upper shirt
      const frameAspect = W / H;
      const uScale = frameAspect > profileAspect ? 1 : frameAspect / profileAspect;
      const vScale = frameAspect > profileAspect ? profileAspect / frameAspect : 1;
      const uCenter = 0.5;
      const vCenter = 0.5;

      const applyCoverUVs = (geo) => {
        const pos = geo.attributes.position;
        const uv = geo.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          const px = pos.getX(i);
          const py = pos.getY(i);
          const u = THREE.MathUtils.clamp((px / W) * uScale + uCenter, 0, 1);
          const v = THREE.MathUtils.clamp((py / H) * vScale + vCenter, 0, 1);
          uv.setXY(i, u, v);
        }
        uv.needsUpdate = true;
      };

      // Subtle backing plane behind shards so rounded bevel junctions never show a black hole
      const backGeo = new THREE.PlaneGeometry(W, H);
      applyCoverUVs(backGeo);
      const backMat = new THREE.MeshBasicMaterial({
        map: profileTex,
        transparent: true,
        opacity: 0.85,
      });
      const backMesh = new THREE.Mesh(backGeo, backMat);
      backMesh.position.z = -0.25;
      backMesh.userData.isBacking = true;
      shardGroup.add(backMesh);

      polys.forEach((poly, idx) => {
        const { shape, cx, cy } = buildRoundedShape(poly, W, H, inset, radius);
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: true,
          bevelThickness: depth * 0.35,
          bevelSize: depth * 0.3,
          bevelSegments: 3,
        });

        applyCoverUVs(geo);

        const mat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#ffffff'),
          map: profileTex,
          roughness: 0.34,
          metalness: 0.08,
          clearcoat: 0.75,
          clearcoatRoughness: 0.12,
          iridescence: 0.55,
          iridescenceIOR: 1.6,
          emissive: new THREE.Color('#ffffff'),
          emissiveMap: profileTex,
          emissiveIntensity: 0.82,
        });

        const mesh = new THREE.Mesh(geo, mat);
        const edges = new THREE.EdgesGeometry(geo, 25);
        const line = new THREE.LineSegments(
          edges,
          new THREE.LineBasicMaterial({ color: 0xff5a6a, transparent: true, opacity: 0.35 })
        );
        mesh.add(line);

        const dirLen = Math.hypot(cx, cy) || 1;
        const dir = new THREE.Vector3(cx / dirLen, cy / dirLen, 0.25 + idx * 0.08);
        const spin = new THREE.Vector3(
          (idx % 2 === 0 ? 1 : -1) * 0.45,
          (idx % 3 === 0 ? -1 : 1) * 0.6,
          (idx % 2 === 0 ? -1 : 1) * 0.35
        );

        shardGroup.add(mesh);
        shards.push({
          mesh,
          mat,
          idx,
          dir,
          spin,
          lift: 0,
          dragOffset: new THREE.Vector2(0, 0),
          dragVel: new THREE.Vector2(0, 0),
        });
      });
    };

    buildShards();

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(0, 0);
    const groupRotTarget = { x: 0, y: 0 };
    const groupRot = { x: 0, y: 0 };
    let hoveredIdx = -1;
    let draggedShard = null;
    const dragStartWorld = new THREE.Vector3();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPoint = new THREE.Vector3();

    const updateNDC = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e) => {
      updateNDC(e.clientX, e.clientY);
      groupRotTarget.x = -pointerNDC.y * 5.5;
      groupRotTarget.y = pointerNDC.x * 7;

      raycaster.setFromCamera(pointerNDC, camera);
      if (draggedShard) {
        if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
          const maxOff = Math.min(W, H) * 0.12;
          const dx = THREE.MathUtils.clamp(hitPoint.x - dragStartWorld.x, -maxOff, maxOff);
          const dy = THREE.MathUtils.clamp(hitPoint.y - dragStartWorld.y, -maxOff, maxOff);
          draggedShard.dragOffset.set(dx, dy);
        }
        return;
      }

      const hits = raycaster.intersectObjects(
        shards.map((s) => s.mesh),
        false
      );
      if (hits.length > 0) {
        hoveredIdx = shards.findIndex((s) => s.mesh === hits[0].object);
        cursorLight.position.set(hits[0].point.x, hits[0].point.y, 2.2);
      } else {
        hoveredIdx = -1;
      }
    };

    const onPointerDown = (e) => {
      updateNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(
        shards.map((s) => s.mesh),
        false
      );
      if (hits.length > 0) {
        const idx = shards.findIndex((s) => s.mesh === hits[0].object);
        if (idx !== -1) {
          draggedShard = shards[idx];
          document.body.classList.add('shard-dragging');
          if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
            dragStartWorld.copy(hitPoint).sub(
              new THREE.Vector3(draggedShard.dragOffset.x, draggedShard.dragOffset.y, 0)
            );
          }
        }
      }
    };

    const onPointerUp = () => {
      if (draggedShard) {
        draggedShard = null;
        document.body.classList.remove('shard-dragging');
      }
    };

    const onResize = () => {
      width = host.clientWidth || window.innerWidth;
      height = host.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      const sz = getWorldSize(width, height);
      W = sz.W;
      H = sz.H;
      buildShards();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    let animId = 0;
    let lastTime = performance.now();
    const clock = new THREE.Clock();

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = clock.getElapsedTime();

      // Scroll exit explosion progress
      const rect = section.getBoundingClientRect();
      const rawScroll = THREE.MathUtils.clamp(-rect.top / (rect.height * 0.8), 0, 1);
      const ae = rawScroll * rawScroll * (3 - 2 * rawScroll);

      // Smooth group tilt
      const tiltLerp = 1 - Math.exp(-5 * dt);
      groupRot.x += (groupRotTarget.x - groupRot.x) * tiltLerp;
      groupRot.y += (groupRotTarget.y - groupRot.y) * tiltLerp;

      shardGroup.rotation.x = THREE.MathUtils.degToRad(groupRot.x);
      shardGroup.rotation.y = THREE.MathUtils.degToRad(groupRot.y);

      // Matching 3D perspective tilt + scroll exit on copy overlay
      if (copyRef.current) {
        copyRef.current.style.transform = `perspective(1400px) rotateX(${-groupRot.x}deg) rotateY(${groupRot.y}deg) translate3d(${-ae * 140}px, ${-ae * 60}px, ${ae * 80}px)`;
        copyRef.current.style.opacity = `${Math.max(0, 1 - ae * 1.2)}`;
      }

      // Cursor point light intensity
      const targetLight = hoveredIdx !== -1 ? 1.4 : 0;
      cursorLight.intensity += (targetLight - cursorLight.intensity) * (1 - Math.exp(-8 * dt));

      const maxSpan = Math.max(W, H);
      const liftLerp = 1 - Math.exp(-7 * dt);

      shardGroup.children.forEach((child) => {
        if (child.userData?.isBacking && child.material) {
          child.material.opacity = Math.max(0, 0.85 * (1 - ae * 1.6));
        }
      });

      shards.forEach((s) => {
        const isHovered = s.idx === hoveredIdx;
        s.lift += ((isHovered ? 1 : 0) - s.lift) * liftLerp;

        // Spring back drag offset when not dragging
        if (draggedShard !== s) {
          const ax = -85 * s.dragOffset.x - 14 * s.dragVel.x;
          const ay = -85 * s.dragOffset.y - 14 * s.dragVel.y;
          s.dragVel.x += ax * dt;
          s.dragVel.y += ay * dt;
          s.dragOffset.x += s.dragVel.x * dt;
          s.dragOffset.y += s.dragVel.y * dt;
        }

        const floatZ = Math.sin(t * 0.8 + s.idx * 1.37) * 0.03;
        const explode = ae * maxSpan * 0.9;

        s.mesh.position.set(
          s.dragOffset.x + s.dir.x * explode,
          s.dragOffset.y + s.dir.y * explode,
          floatZ + s.lift * 0.35 + s.dir.z * explode
        );

        s.mesh.rotation.set(
          s.spin.x * ae - s.dragOffset.y * 0.08,
          s.spin.y * ae + s.dragOffset.x * 0.08,
          s.spin.z * ae
        );

        s.mat.emissiveIntensity = (0.82 + s.lift * 0.14) * (1 - ae * 0.5);
      });

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      document.body.classList.remove('shard-dragging');
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative w-full h-[100svh] min-h-[640px] overflow-hidden flex items-center"
    >
      {/* 5-Shard Extruded WebGL Canvas */}
      <div ref={canvasHostRef} className="absolute inset-0 z-0" />

      {/* Mobile-only bottom readability gradient */}
      <div className="md:hidden absolute inset-0 bg-gradient-to-t from-[#07070a]/90 via-transparent to-transparent z-[1] pointer-events-none" />

      {/* Left-aligned Hero Copy */}
      <div className="relative z-10 w-full max-w-7xl mx-auto pt-16 pointer-events-none">
        <div
          ref={copyRef}
          data-hero-copy
          className="pl-[6%] max-w-[min(44rem,92%)] pointer-events-auto will-change-transform"
        >
          <span
            data-hero-reveal
            className="block text-[#ff2a3b] text-xs sm:text-sm font-bold uppercase tracking-[0.25em] mb-3 md:mb-4"
          >
            CS ENGINEER • INDEPENDENT DEVELOPER
          </span>

          <h1
            data-hero-reveal
            className="text-white text-4xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black tracking-tight leading-[0.88] uppercase mb-4 md:mb-5"
          >
            <span className="text-red-600 drop-shadow-[0_0_16px_rgba(220,38,38,0.65)]">G</span>OKUL
          </h1>

          <p
            data-hero-reveal
            className="text-base sm:text-xl md:text-2xl uppercase tracking-wider font-extrabold text-white mb-3 md:mb-4"
          >
            FULL-STACK DEVELOPER <span className="text-[#ff2a3b] mx-1">/</span> AI BUILDER
          </p>

          <p
            data-hero-reveal
            className="text-gray-300 text-sm sm:text-base md:text-lg max-w-xl mb-8 leading-relaxed"
          >
            Building intelligent software that solves real problems.
          </p>

          <div data-hero-reveal className="flex flex-wrap items-center gap-4 sm:gap-5">
            <VenomButton href="#projects" width={210} height={56}>
              Explore My Work
            </VenomButton>

            <a
              href="#contact"
              className="glass glass-hover rounded-full px-5 py-3 sm:px-7 sm:py-3.5 text-xs sm:text-sm uppercase font-bold tracking-wider text-white inline-flex items-center justify-center"
            >
              Get In Touch
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
