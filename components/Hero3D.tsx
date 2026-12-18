"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Interactive 3D hero scene (Three.js):
 * a rotating wireframe globe of points with glowing nodes, orbiting rings
 * and floating geometric shapes. Follows the mouse with smooth parallax.
 */
export default function Hero3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0, 9);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // --- Globe: points on a sphere ---
    const R = 2.6;
    const count = 1600;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      positions[i * 3] = R * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = R * Math.cos(phi);
      positions[i * 3 + 2] = R * Math.sin(phi) * Math.sin(theta);
    }
    const globeGeo = new THREE.BufferGeometry();
    globeGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const globe = new THREE.Points(
      globeGeo,
      new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.045,
        transparent: true,
        opacity: 0.9,
      }),
    );
    group.add(globe);

    // Inner wireframe sphere for structure
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(R * 0.99, 28, 20),
      new THREE.MeshBasicMaterial({
        color: 0x0b66ff,
        wireframe: true,
        transparent: true,
        opacity: 0.14,
      }),
    );
    group.add(wire);

    // --- Orbit rings ---
    const rings: THREE.Mesh[] = [];
    const ringDefs = [
      { radius: 3.7, tube: 0.012, color: 0x0b66ff, tilt: 1.25 },
      { radius: 4.15, tube: 0.01, color: 0x38bdf8, tilt: 1.45 },
      { radius: 3.35, tube: 0.008, color: 0x7dd3fc, tilt: 1.05 },
    ];
    for (const def of ringDefs) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(def.radius, def.tube, 8, 180),
        new THREE.MeshBasicMaterial({
          color: def.color,
          transparent: true,
          opacity: 0.55,
        }),
      );
      ring.rotation.x = def.tilt;
      rings.push(ring);
      group.add(ring);
    }

    // --- Orbiting node spheres on the rings ---
    const nodes: { mesh: THREE.Mesh; ring: number; angle: number; speed: number }[] = [];
    for (let i = 0; i < 9; i++) {
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 16, 16),
        new THREE.MeshBasicMaterial({ color: i % 2 ? 0x38bdf8 : 0xffffff }),
      );
      nodes.push({
        mesh: node,
        ring: i % ringDefs.length,
        angle: (i / 9) * Math.PI * 2,
        speed: 0.25 + (i % 3) * 0.12,
      });
      group.add(node);
    }

    // --- Floating shapes ---
    const shapes: THREE.Mesh[] = [];
    const shapeGeos = [
      new THREE.IcosahedronGeometry(0.32, 0),
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.TorusGeometry(0.26, 0.09, 10, 28),
      new THREE.IcosahedronGeometry(0.22, 0),
      new THREE.OctahedronGeometry(0.2, 0),
    ];
    const shapePos: [number, number, number][] = [
      [-4.4, 1.9, -1],
      [4.5, 2.1, -1.4],
      [4.7, -2.0, -0.6],
      [-4.7, -1.8, -0.8],
      [0.4, 3.3, -2],
    ];
    shapeGeos.forEach((geo, i) => {
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
          color: i % 2 ? 0x38bdf8 : 0x0b66ff,
          roughness: 0.25,
          metalness: 0.55,
          flatShading: true,
        }),
      );
      mesh.position.set(...shapePos[i]);
      shapes.push(mesh);
      scene.add(mesh);
    });

    // --- Starfield background ---
    const starCount = 700;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 30;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      starPos[i * 3 + 2] = -6 - Math.random() * 10;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        color: 0x93c5fd,
        size: 0.035,
        transparent: true,
        opacity: 0.7,
      }),
    );
    scene.add(stars);

    // --- Lights ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const key = new THREE.PointLight(0x38bdf8, 60, 40);
    key.position.set(6, 4, 6);
    scene.add(key);
    const fill = new THREE.PointLight(0x0b66ff, 40, 40);
    fill.position.set(-6, -3, 5);
    scene.add(fill);

    // --- Mouse parallax ---
    let targetX = 0;
    let targetY = 0;
    const onMouse = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouse);

    const onResize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", onResize);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clock = new THREE.Clock();
    let raf = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const speed = reduced ? 0.15 : 1;

      globe.rotation.y = t * 0.12 * speed;
      wire.rotation.y = t * 0.12 * speed;
      rings.forEach((ring, i) => {
        ring.rotation.z = t * (0.05 + i * 0.03) * speed;
      });
      nodes.forEach((n) => {
        const def = ringDefs[n.ring];
        const a = n.angle + t * n.speed * speed;
        const x = Math.cos(a) * def.radius;
        const y0 = Math.sin(a) * def.radius;
        // rotate point around X axis by ring tilt
        const y = y0 * Math.cos(def.tilt);
        const z = y0 * Math.sin(def.tilt);
        n.mesh.position.set(x, y, z);
      });
      shapes.forEach((shape, i) => {
        shape.rotation.x = t * (0.3 + i * 0.07) * speed;
        shape.rotation.y = t * (0.4 + i * 0.05) * speed;
        shape.position.y =
          shapePos[i][1] + Math.sin(t * 0.9 + i * 1.7) * 0.22 * speed;
      });
      stars.rotation.y = t * 0.008 * speed;

      group.rotation.y += (targetX * 0.35 - group.rotation.y) * 0.04;
      group.rotation.x += (targetY * 0.22 - group.rotation.x) * 0.04;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          const mat = obj.material as THREE.Material | THREE.Material[];
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat.dispose();
        }
      });
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="hero3d" aria-hidden="true" />;
}
