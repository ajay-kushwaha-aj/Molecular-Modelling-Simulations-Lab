import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../../context/ThemeContext';

export const AmbientMolecularBackdrop: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 640;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.z = 16;

    const particleCount = 68;
    const spreadX = 24;
    const spreadY = 13;
    const spreadZ = 8;

    const positions = new Float32Array(particleCount * 3);
    const basePositions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const idx = i * 3;
      const x = (Math.random() - 0.5) * spreadX;
      const y = (Math.random() - 0.5) * spreadY;
      const z = (Math.random() - 0.5) * spreadZ;
      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;
      basePositions[idx] = x;
      basePositions[idx + 1] = y;
      basePositions[idx + 2] = z;
      velocities[idx] = (Math.random() - 0.5) * 0.004;
      velocities[idx + 1] = (Math.random() - 0.5) * 0.004;
      velocities[idx + 2] = (Math.random() - 0.5) * 0.003;
    }

    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const isDark = theme === 'dark';
    const particleColor = isDark ? 0x38bdf8 : 0x0369a1;
    const lineColor = isDark ? 0x2dd4bf : 0x0f766e;

    const pointsMaterial = new THREE.PointsMaterial({
      color: particleColor,
      size: isDark ? 0.16 : 0.14,
      transparent: true,
      opacity: isDark ? 0.55 : 0.38,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(pointsGeometry, pointsMaterial);
    scene.add(points);

    // Pre-allocate line segments for nearby molecular nodes
    const maxSegments = (particleCount * (particleCount - 1)) / 2;
    const linePositions = new Float32Array(maxSegments * 6);
    const lineGeometry = new THREE.BufferGeometry();
    lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    lineGeometry.setDrawRange(0, 0);

    const lineMaterial = new THREE.LineBasicMaterial({
      color: lineColor,
      transparent: true,
      opacity: isDark ? 0.14 : 0.1,
    });

    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.targetX = nx * 0.85;
      pointer.targetY = ny * 0.55;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || 640;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const updateBonds = () => {
      let vertexIndex = 0;
      const thresholdSq = 3.6 * 3.6;

      for (let i = 0; i < particleCount; i++) {
        const ix = i * 3;
        for (let j = i + 1; j < particleCount; j++) {
          const jx = j * 3;
          const dx = positions[ix] - positions[jx];
          const dy = positions[ix + 1] - positions[jx + 1];
          const dz = positions[ix + 2] - positions[jx + 2];
          const distSq = dx * dx + dy * dy + dz * dz;

          if (distSq < thresholdSq) {
            linePositions[vertexIndex++] = positions[ix];
            linePositions[vertexIndex++] = positions[ix + 1];
            linePositions[vertexIndex++] = positions[ix + 2];
            linePositions[vertexIndex++] = positions[jx];
            linePositions[vertexIndex++] = positions[jx + 1];
            linePositions[vertexIndex++] = positions[jx + 2];
          }
        }
      }

      lineGeometry.setDrawRange(0, vertexIndex / 3);
      lineGeometry.attributes.position.needsUpdate = true;
    };

    updateBonds();
    renderer.render(scene, camera);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const scrollRatio = Math.min(window.scrollY / 900, 1);

      for (let i = 0; i < particleCount; i++) {
        const idx = i * 3;
        positions[idx] = basePositions[idx] + Math.sin(elapsed * 0.35 + i) * 0.35;
        positions[idx + 1] = basePositions[idx + 1] + Math.cos(elapsed * 0.3 + i * 0.7) * 0.3;
        positions[idx + 2] = basePositions[idx + 2] + Math.sin(elapsed * 0.25 + i * 1.3) * 0.25;
      }
      pointsGeometry.attributes.position.needsUpdate = true;
      updateBonds();

      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      camera.position.x = pointer.x;
      camera.position.y = pointer.y - scrollRatio * 1.4;
      camera.lookAt(0, -scrollRatio * 0.6, 0);

      points.rotation.y = elapsed * 0.018 + scrollRatio * 0.25;
      lines.rotation.y = points.rotation.y;

      renderer.render(scene, camera);
    };

    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-90"
    />
  );
};
