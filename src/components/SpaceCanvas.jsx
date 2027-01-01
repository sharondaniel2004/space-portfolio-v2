import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

export default function SpaceCanvas() {
  const mountRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0.3, 6.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const isDark = theme === 'dark';

    // Multi-depth starfield with subtle color temperature
    const starCount = 2200;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    const cSky = new THREE.Color(isDark ? 0x7dd3fc : 0x0284c7);
    const cIndigo = new THREE.Color(isDark ? 0x818cf8 : 0x3b82f6);
    const cWhite = new THREE.Color(isDark ? 0xf8fafc : 0x0f172a);

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      const radius = 5 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);

      const pick = Math.random();
      const col = pick < 0.55 ? cWhite : pick < 0.85 ? cSky : cIndigo;
      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: isDark ? 0.9 : 0.48,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Sculptural celestial group positioned slightly right on desktop
    const celestial = new THREE.Group();
    celestial.position.set(window.innerWidth > 1024 ? 1.85 : 0, 0.1, -0.5);
    scene.add(celestial);

    // Inner glowing planet core
    const planetGeo = new THREE.SphereGeometry(1.18, 48, 48);
    const planetMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x0b1933 : 0xdbeafe,
      transparent: true,
      opacity: isDark ? 0.65 : 0.45,
    });
    const planet = new THREE.Mesh(planetGeo, planetMat);
    celestial.add(planet);

    // Latitude / longitude wireframe cage
    const cageGeo = new THREE.SphereGeometry(1.22, 24, 16);
    const cageMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x38bdf8 : 0x0284c7,
      wireframe: true,
      transparent: true,
      opacity: isDark ? 0.22 : 0.14,
    });
    const cage = new THREE.Mesh(cageGeo, cageMat);
    celestial.add(cage);

    // Primary Saturn-like ring
    const ring1Geo = new THREE.RingGeometry(1.62, 1.7, 128);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x7dd3fc : 0x0369a1,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: isDark ? 0.55 : 0.28,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 2.8;
    ring1.rotation.y = 0.22;
    celestial.add(ring1);

    // Secondary tilted telemetry ring
    const ring2Geo = new THREE.TorusGeometry(2.15, 0.012, 16, 140);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x818cf8 : 0x2563eb,
      transparent: true,
      opacity: isDark ? 0.35 : 0.2,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI / 3.4;
    celestial.add(ring2);

    // Orbiting satellite beacon
    const satGeo = new THREE.OctahedronGeometry(0.11, 0);
    const satMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0xe0f2fe : 0x0284c7,
    });
    const satellite = new THREE.Mesh(satGeo, satMat);
    celestial.add(satellite);

    let targetX = 0;
    let targetY = 0;
    const handleMouseMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.9;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.6;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      celestial.position.x = window.innerWidth > 1024 ? 1.85 : 0;
    };
    window.addEventListener('resize', handleResize);

    let frameId;
    const clock = new THREE.Clock();
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      stars.rotation.y = t * 0.018 + targetX * 0.18;
      stars.rotation.x = -targetY * 0.12;

      cage.rotation.y = t * 0.12;
      ring1.rotation.z = t * 0.08;
      ring2.rotation.z = -t * 0.06;

      satellite.position.set(
        Math.cos(t * 0.7) * 1.92,
        Math.sin(t * 0.7) * 0.48,
        Math.sin(t * 0.7) * 1.15
      );

      celestial.rotation.y += (targetX * 0.45 - celestial.rotation.y) * 0.04;
      celestial.rotation.x += (-targetY * 0.35 - celestial.rotation.x) * 0.04;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      [starGeo, starMat, planetGeo, planetMat, cageGeo, cageMat, ring1Geo, ring1Mat, ring2Geo, ring2Mat, satGeo, satMat].forEach(
        (d) => d.dispose()
      );
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden"
      aria-hidden="true"
    />
  );
}
