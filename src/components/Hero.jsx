import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import VenomButton from './VenomButton';

export default function Hero() {
  const containerRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.z = 5.4;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.setAttribute('data-engine', 'three.js r169');
    renderer.domElement.className = 'w-full h-full block';
    container.appendChild(renderer.domElement);

    // Smoky red atmospheric backdrop plane
    const smokeGeo = new THREE.PlaneGeometry(14, 9);
    const smokeMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec2 uMouse;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        void main() {
          vec2 uv = vUv;
          float n1 = noise(uv * 3.5 + vec2(uTime * 0.12, -uTime * 0.08));
          float n2 = noise(uv * 6.5 - vec2(uTime * 0.1, uTime * 0.12));
          float smoke = (n1 * 0.6 + n2 * 0.4);
          float dist = distance(uv, vec2(0.68, 0.46) + (uMouse - 0.5) * 0.08);
          float glow = smoothstep(0.72, 0.05, dist);
          vec3 col = vec3(0.75, 0.07, 0.14) * glow * (0.45 + smoke * 0.75);
          gl_FragColor = vec4(col, glow * 0.55);
        }
      `,
    });
    const smokeMesh = new THREE.Mesh(smokeGeo, smokeMat);
    smokeMesh.position.z = -1.6;
    scene.add(smokeMesh);

    // Portrait texture fractured into 4 angled glass shards
    const loader = new THREE.TextureLoader();
    const shards = [];
    const shardGroup = new THREE.Group();
    shardGroup.position.x = width >= 768 ? 1.15 : 0.2;
    scene.add(shardGroup);

    const shardConfigs = [
      { w: 1.55, h: 2.35, x: -0.78, y: 0.72, z: 0.12, rz: -0.03, u: [0, 0.5], v: [0.45, 1] },
      { w: 1.65, h: 2.45, x: 0.78, y: 0.65, z: -0.1, rz: 0.025, u: [0.48, 1], v: [0.42, 1] },
      { w: 1.6, h: 2.25, x: -0.72, y: -0.82, z: -0.06, rz: 0.02, u: [0, 0.52], v: [0, 0.48] },
      { w: 1.7, h: 2.3, x: 0.82, y: -0.78, z: 0.18, rz: -0.025, u: [0.46, 1], v: [0, 0.5] },
    ];

    loader.load('/media/profile.webp', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      shardConfigs.forEach((cfg) => {
        const geo = new THREE.PlaneGeometry(cfg.w, cfg.h);
        const uvAttr = geo.attributes.uv;
        uvAttr.setXY(0, cfg.u[0], cfg.v[1]);
        uvAttr.setXY(1, cfg.u[1], cfg.v[1]);
        uvAttr.setXY(2, cfg.u[0], cfg.v[0]);
        uvAttr.setXY(3, cfg.u[1], cfg.v[0]);
        uvAttr.needsUpdate = true;

        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.92,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(cfg.x, cfg.y, cfg.z);
        mesh.rotation.z = cfg.rz;

        // Subtle crimson glass border
        const edges = new THREE.EdgesGeometry(geo);
        const line = new THREE.LineSegments(
          edges,
          new THREE.LineBasicMaterial({ color: 0xff2a3b, transparent: true, opacity: 0.28 })
        );
        mesh.add(line);

        shardGroup.add(mesh);
        shards.push({ mesh, baseX: cfg.x, baseY: cfg.y, baseZ: cfg.z });
      });
    });

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    const handleMouseMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      target.x = nx;
      target.y = ny;
      smokeMat.uniforms.uMouse.value.set(e.clientX / window.innerWidth, 1 - e.clientY / window.innerHeight);
      setTilt({
        rx: ny * 3.5,
        ry: nx * 4.5,
        tx: nx * 10,
        ty: -ny * 8,
      });
    };

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      shardGroup.position.x = w >= 768 ? 1.15 : 0.2;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      smokeMat.uniforms.uTime.value = t;

      current.x += (target.x - current.x) * 0.06;
      current.y += (target.y - current.y) * 0.06;

      shardGroup.rotation.y = current.x * 0.16;
      shardGroup.rotation.x = -current.y * 0.12;

      shards.forEach((s, idx) => {
        s.mesh.position.y = s.baseY + Math.sin(t * 0.9 + idx * 1.4) * 0.05;
        s.mesh.position.z = s.baseZ + Math.cos(t * 0.7 + idx) * 0.04;
      });

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section className="relative w-full h-[100svh] min-h-[640px] overflow-hidden flex items-center">
      {/* 3D Mosaic Portrait & Smoke Canvas */}
      <div
        ref={containerRef}
        className="absolute inset-0 z-0 transition-transform duration-200 ease-out"
        style={{
          transform: `perspective(1400px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(${tilt.tx}px, ${tilt.ty}px, 0)`,
        }}
      />

      {/* Dark readability gradients */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#07070a] via-[#07070a]/75 to-transparent z-[1] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#07070a] via-transparent to-[#07070a]/45 z-[1] pointer-events-none" />

      {/* Left-aligned Hero Copy */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 md:px-12 pt-16">
        <div className="max-w-[min(44rem,92%)]">
          <p className="text-[#ff2a3b] text-xs sm:text-sm font-bold uppercase tracking-[0.25em] mb-3 md:mb-4">
            CS ENGINEER • INDEPENDENT DEVELOPER
          </p>

          <h1 className="text-white text-4xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black tracking-tight leading-[0.88] uppercase mb-4 md:mb-5">
            ASWIN
          </h1>

          <p className="text-base sm:text-xl md:text-2xl uppercase tracking-wider font-extrabold text-white mb-3 md:mb-4">
            FULL-STACK DEVELOPER <span className="text-[#ff2a3b] mx-1">/</span> AI BUILDER
          </p>

          <p className="text-gray-300 text-sm sm:text-base md:text-lg max-w-xl mb-8 leading-relaxed">
            Building intelligent software that solves real problems.
          </p>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <VenomButton href="#projects" width={210} height={60}>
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
