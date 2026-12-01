import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ParticleField() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.z = 12;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.domElement.setAttribute('data-engine', 'three.js r169');
    renderer.domElement.className = 'w-full h-full block';
    host.appendChild(renderer.domElement);

    // Soft radial sprite texture for embers & bokeh clouds
    const makeGlowTexture = (inner, mid) => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, inner);
      g.addColorStop(0.35, mid);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      const tex = new THREE.CanvasTexture(c);
      return tex;
    };

    const emberTex = makeGlowTexture('rgba(255,110,120,1)', 'rgba(255,30,56,0.55)');
    const bokehTex = makeGlowTexture('rgba(200,15,35,0.22)', 'rgba(140,10,24,0.08)');

    // Crimson embers
    const emberCount = 110;
    const emberPos = new Float32Array(emberCount * 3);
    const emberVel = [];
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (Math.random() - 0.5) * 26;
      emberPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      emberPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
      emberVel.push({
        vx: (Math.random() - 0.5) * 0.008,
        vy: 0.006 + Math.random() * 0.014,
      });
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    const emberMat = new THREE.PointsMaterial({
      size: 0.34,
      map: emberTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.85,
    });
    scene.add(new THREE.Points(emberGeo, emberMat));

    // Soft red atmospheric bokeh clouds
    const bokehCount = 16;
    const bokehPos = new Float32Array(bokehCount * 3);
    for (let i = 0; i < bokehCount; i++) {
      bokehPos[i * 3] = (Math.random() - 0.5) * 24;
      bokehPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      bokehPos[i * 3 + 2] = -3 - Math.random() * 6;
    }
    const bokehGeo = new THREE.BufferGeometry();
    bokehGeo.setAttribute('position', new THREE.BufferAttribute(bokehPos, 3));
    const bokehMat = new THREE.PointsMaterial({
      size: 4.5,
      map: bokehTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.65,
    });
    scene.add(new THREE.Points(bokehGeo, bokehMat));

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const animate = () => {
      const posArr = emberGeo.attributes.position.array;
      for (let i = 0; i < emberCount; i++) {
        posArr[i * 3] += emberVel[i].vx;
        posArr[i * 3 + 1] += emberVel[i].vy;
        if (posArr[i * 3 + 1] > 9) {
          posArr[i * 3 + 1] = -9;
          posArr[i * 3] = (Math.random() - 0.5) * 26;
        }
      }
      emberGeo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-[#050507]/60"
    />
  );
}
