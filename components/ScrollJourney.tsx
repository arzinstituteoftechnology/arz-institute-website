"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Scroll journey hero:
 * deep space -> fly toward Earth -> through the clouds -> website revealed.
 * Scroll progress drives the camera; scroll velocity drives a WebAudio
 * wind/whoosh sound (starts after first user interaction, mutable).
 */

function _makeEarthTextureUnused(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const ocean = ctx.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, "#1d4ed8");
  ocean.addColorStop(0.5, "#0b66ff");
  ocean.addColorStop(1, "#1e3a8a");
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 1024, 512);
  // continents: clusters of blobs
  const land = ["#22c55e", "#16a34a", "#a3a380", "#84cc16"];
  for (let i = 0; i < 46; i++) {
    const cx = Math.random() * 1024;
    const cy = 70 + Math.random() * 372;
    const blobs = 14 + Math.floor(Math.random() * 22);
    for (let b = 0; b < blobs; b++) {
      ctx.fillStyle = land[Math.floor(Math.random() * land.length)];
      ctx.globalAlpha = 0.75 + Math.random() * 0.25;
      ctx.beginPath();
      ctx.ellipse(
        cx + (Math.random() - 0.5) * 130,
        cy + (Math.random() - 0.5) * 70,
        8 + Math.random() * 30,
        6 + Math.random() * 20,
        Math.random() * Math.PI,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // ice caps
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.fillRect(0, 0, 1024, 26);
  ctx.fillRect(0, 486, 1024, 26);
  // cloud swirls
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 260; i++) {
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * 1024,
      Math.random() * 512,
      20 + Math.random() * 70,
      4 + Math.random() * 10,
      (Math.random() - 0.5) * 0.6,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCloudTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  for (let i = 0; i < 42; i++) {
    const x = 128 + (Math.random() - 0.5) * 150;
    const y = 140 + (Math.random() - 0.5) * 80;
    const r = 26 + Math.random() * 58;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.85)");
    g.addColorStop(0.6, "rgba(240,248,255,0.45)");
    g.addColorStop(1, "rgba(240,248,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


function bandTexture(colors: string[], spot = false): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const ctx = c.getContext("2d")!;
  let y = 0;
  let i = 0;
  while (y < 512) {
    const h = 18 + Math.random() * 46;
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(0, y, 1024, h + 2);
    // wavy edge
    ctx.beginPath();
    for (let x = 0; x <= 1024; x += 16) {
      const yy = y + h + Math.sin(x / 90 + i) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.lineTo(1024, y + h + 14); ctx.lineTo(0, y + h + 14); ctx.closePath();
    ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
    y += h; i++;
  }
  if (spot) {
    const g = ctx.createRadialGradient(680, 320, 4, 680, 320, 62);
    g.addColorStop(0, "#e0653a"); g.addColorStop(0.7, "#c94f2e"); g.addColorStop(1, "rgba(201,79,46,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(680, 320, 78, 44, 0, 0, Math.PI * 2); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function rockyTexture(base: string, dark: string, light: string): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base; ctx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? dark : light;
    ctx.globalAlpha = 0.12 + Math.random() * 0.3;
    ctx.beginPath();
    ctx.ellipse(Math.random() * 1024, Math.random() * 512, 6 + Math.random() * 60, 4 + Math.random() * 30, Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fillRect(0, 0, 1024, 18); ctx.fillRect(0, 494, 1024, 18);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowSpriteTexture(inner: string, outer: string): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, inner);
  g.addColorStop(0.25, outer);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);

export default function ScrollJourney() {
  const sectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const soundRef = useRef({ on: true, ctx: null as AudioContext | null, gain: null as GainNode | null, filter: null as BiquadFilterNode | null });

  const welcomedRef = useRef(false);

  // Female voice welcome when the scroll journey completes
  useEffect(() => {
    if (progress < 0.92) {
      if (progress < 0.4) welcomedRef.current = false;
      return;
    }
    if (welcomedRef.current || !soundOn) return;
    welcomedRef.current = true;
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      const speak = () => {
        const utter = new SpeechSynthesisUtterance(
          "Welcome... to A R Z Institute of Technology!",
        );
        const voices = synth.getVoices();
        const female =
          voices.find((v) => /zira|aria|jenny|samantha|female|google uk english female|microsoft aria/i.test(v.name)) ||
          voices.find((v) => v.lang.startsWith("en") && /female/i.test(v.name)) ||
          voices.find((v) => v.lang === "en-US") ||
          voices[0];
        if (female) utter.voice = female;
        utter.lang = "en-US";
        utter.volume = 1; // loudest
        utter.rate = 0.82; // slow, sweet flow
        utter.pitch = 1.25; // soft female tone
        synth.cancel();
        synth.speak(utter);
      };
      if (synth.getVoices().length === 0) {
        synth.onvoiceschanged = () => speak();
      } else {
        speak();
      }
    } catch {
      /* voice not available */
    }
  }, [progress, soundOn]);

  useEffect(() => {
    soundRef.current.on = soundOn;
    if (!soundOn && soundRef.current.gain && soundRef.current.ctx) {
      soundRef.current.gain.gain.setTargetAtTime(0, soundRef.current.ctx.currentTime, 0.1);
    }
  }, [soundOn]);

  useEffect(() => {
    const section = sectionRef.current;
    const mount = mountRef.current;
    if (!section || !mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020617);
    const camera = new THREE.PerspectiveCamera(60, mount.clientWidth / mount.clientHeight, 0.1, 300);
    camera.position.set(0, 0, 26);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    // Stars (points that streak as camera accelerates)
    const starCount = 2200;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 90;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 55;
      starPos[i * 3 + 2] = -Math.random() * 120 + 20;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starCanvas = document.createElement("canvas");
    starCanvas.width = starCanvas.height = 64;
    const sctx = starCanvas.getContext("2d")!;
    const sg = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    sg.addColorStop(0, "rgba(255,255,255,1)");
    sg.addColorStop(0.4, "rgba(219,234,254,0.8)");
    sg.addColorStop(1, "rgba(219,234,254,0)");
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 64, 64);
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        color: 0xdbeafe,
        size: 0.22,
        map: new THREE.CanvasTexture(starCanvas),
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    scene.add(stars);

    // Earth — real NASA Blue Marble texture
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin("anonymous");
    const earthMap = texLoader.load(
      "https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg",
    );
    earthMap.colorSpace = THREE.SRGBColorSpace;
    const earthBump = texLoader.load(
      "https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png",
    );
    const earthSpec = texLoader.load(
      "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_specular_2048.jpg",
    );
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(6, 96, 64),
      new THREE.MeshPhongMaterial({
        map: earthMap,
        bumpMap: earthBump,
        bumpScale: 0.35,
        specularMap: earthSpec,
        specular: new THREE.Color(0x333333),
        shininess: 18,
      }),
    );
    earth.position.set(4.5, -1.5, -34);
    scene.add(earth);

    // Real cloud layer drifting over Earth
    const cloudMap = texLoader.load(
      "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png",
    );
    const earthClouds = new THREE.Mesh(
      new THREE.SphereGeometry(6.06, 64, 48),
      new THREE.MeshPhongMaterial({
        map: cloudMap,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    earthClouds.position.copy(earth.position);
    scene.add(earthClouds);


    // Moon with real texture
    const moonMap = texLoader.load(
      "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/moon_1024.jpg",
    );
    moonMap.colorSpace = THREE.SRGBColorSpace;
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 48, 32),
      new THREE.MeshStandardMaterial({ map: moonMap, roughness: 1 }),
    );
    moon.position.set(-13, 5.5, -42);
    scene.add(moon);

    // Nebula clouds (soft colored sprites far away)
    const nebulaTex = makeCloudTexture();
    const nebulaColors = [0x1d4ed8, 0x7c3aed, 0x0ea5e9, 0x312e81];
    const nebulas: THREE.Sprite[] = [];
    for (let i = 0; i < 14; i++) {
      const neb = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: nebulaTex,
          color: nebulaColors[i % nebulaColors.length],
          transparent: true,
          opacity: 0.09,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      neb.position.set((Math.random() - 0.5) * 110, (Math.random() - 0.5) * 60, -85 - Math.random() * 40);
      const ns = 42 + Math.random() * 55;
      neb.scale.set(ns, ns * 0.6, 1);
      nebulas.push(neb);
      scene.add(neb);
    }


    // Orbiting satellite (body + solar panels) around Earth
    const satellite = new THREE.Group();
    const satBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.16, 0.3),
      new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.3 }),
    );
    satellite.add(satBody);
    const panelGeo = new THREE.BoxGeometry(0.85, 0.02, 0.3);
    const panelMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.7, roughness: 0.25 });
    const panelL = new THREE.Mesh(panelGeo, panelMat);
    panelL.position.x = -0.55;
    const panelR = new THREE.Mesh(panelGeo, panelMat);
    panelR.position.x = 0.55;
    satellite.add(panelL, panelR);
    scene.add(satellite);

    // Shooting stars
    const meteors: { line: THREE.Line; life: number; speed: number }[] = [];
    for (let i = 0; i < 5; i++) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-2.4, 1.1, 0),
      ]);
      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }),
      );
      line.position.set((Math.random() - 0.5) * 50, 8 + Math.random() * 14, -55);
      meteors.push({ line, life: Math.random() * 6, speed: 14 + Math.random() * 10 });
      scene.add(line);
    }


    // --- Other planets + sun + galaxy (creative space scene) ---
    const planets: { mesh: THREE.Mesh; spin: number; baseY: number; phase: number }[] = [];
    const addPlanet = (
      tex: THREE.Texture, radius: number, pos: [number, number, number], spin: number,
    ) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 64, 48),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }),
      );
      m.position.set(...pos);
      scene.add(m);
      planets.push({ mesh: m, spin, baseY: pos[1], phase: Math.random() * Math.PI * 2 });
      return m;
    };
    // Jupiter (left, big)
    addPlanet(
      bandTexture(["#d8b48f", "#b98a5e", "#e8d3ae", "#a9764f", "#e3c298", "#c49a6c"], true),
      3.6, [-21, 3.5, -56], 0.05,
    );
    // Saturn with rings (right)
    const saturn = addPlanet(
      bandTexture(["#e6d3a3", "#d9bd85", "#f0e2ba", "#cdb07c"]),
      2.4, [22, 8, -60], 0.04,
    );
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(3.1, 5.2, 96),
      new THREE.MeshBasicMaterial({
        color: 0xd9c49a, side: THREE.DoubleSide, transparent: true, opacity: 0.75,
      }),
    );
    ring.rotation.x = Math.PI / 2.35;
    ring.position.copy(saturn.position);
    scene.add(ring);
    // Mars (small, upper left-center)
    addPlanet(rockyTexture("#b5533c", "#7c3524", "#d98a68"), 1.05, [-11, 11, -52], 0.06);
    // Neptune (blue, lower right)
    addPlanet(
      bandTexture(["#2f5fd0", "#2450b8", "#4a7de0", "#1d439e"]),
      1.8, [19, -9.5, -54], 0.05,
    );
    // Venus-like golden planet (far left low)
    addPlanet(
      bandTexture(["#e8c88a", "#dcb26e", "#f2ddae", "#d1a55c"]),
      1.3, [-23, -8, -58], 0.03,
    );

    // Sun with corona (upper right, proper radial glow)
    const sunCore = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowSpriteTexture("rgba(255,255,240,1)", "rgba(255,190,80,0.55)"),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    sunCore.position.set(24, 14, -85);
    sunCore.scale.set(17, 17, 1);
    scene.add(sunCore);
    const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowSpriteTexture("rgba(255,210,120,0.5)", "rgba(255,140,40,0.12)"),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    sunHalo.position.copy(sunCore.position);
    sunHalo.scale.set(46, 46, 1);
    scene.add(sunHalo);



    // Orbit rings around Earth with travelling dots
    const orbitRings: THREE.Line[] = [];
    const orbitDots: { mesh: THREE.Mesh; radius: number; speed: number; tilt: number; phase: number }[] = [];
    [[8.6, 0.42], [10.4, -0.3]].forEach(([radius, tilt], ri) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius * Math.sin(tilt), Math.sin(a) * radius * Math.cos(tilt)));
      }
      const ringLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 }),
      );
      ringLine.position.copy(earth.position);
      scene.add(ringLine);
      orbitRings.push(ringLine);
      for (let d = 0; d < 3; d++) {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 12, 12),
          new THREE.MeshBasicMaterial({ color: ri === 0 ? 0x7dd3fc : 0xfbbf24 }),
        );
        scene.add(dot);
        orbitDots.push({ mesh: dot, radius, speed: 0.25 + ri * 0.12, tilt, phase: d * 2.1 });
      }
    });

    // Comet with glowing tail crossing the sky
    const comet = new THREE.Group();
    const cometHead = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowSpriteTexture("rgba(255,255,255,1)", "rgba(125,211,252,0.6)"),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    cometHead.scale.set(2.6, 2.6, 1);
    comet.add(cometHead);
    const tailPts: THREE.Vector3[] = [];
    for (let i = 0; i < 40; i++) tailPts.push(new THREE.Vector3(-i * 0.28, i * 0.13, 0));
    const cometTail = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(tailPts),
      new THREE.LineBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.65 }),
    );
    comet.add(cometTail);
    comet.position.set(-34, 16, -70);
    scene.add(comet);

    // Asteroid belt (small rocks drifting)
    const beltCount = 420;
    const beltPos = new Float32Array(beltCount * 3);
    for (let i = 0; i < beltCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 19 + Math.random() * 7;
      beltPos[i * 3] = Math.cos(a) * r;
      beltPos[i * 3 + 1] = -9 + (Math.random() - 0.5) * 2.4;
      beltPos[i * 3 + 2] = -58 + Math.sin(a) * r * 0.35;
    }
    const beltGeo = new THREE.BufferGeometry();
    beltGeo.setAttribute("position", new THREE.BufferAttribute(beltPos, 3));
    const belt = new THREE.Points(beltGeo, new THREE.PointsMaterial({
      color: 0xcbb59a, size: 0.16, transparent: true, opacity: 0.8, depthWrite: false,
    }));
    scene.add(belt);

    // Clouds (sprites rushing past near the end)
    const cloudTex = makeCloudTexture();
    const clouds: THREE.Sprite[] = [];
    for (let i = 0; i < 90; i++) {
      const mat = new THREE.SpriteMaterial({
        map: cloudTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const s = new THREE.Sprite(mat);
      const angle = Math.random() * Math.PI * 2;
      const radius = 2.5 + Math.random() * 13;
      s.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.7,
        -6 - Math.random() * 46,
      );
      const scale = 7 + Math.random() * 15;
      s.scale.set(scale, scale * 0.62, 1);
      clouds.push(s);
      scene.add(s);
    }

    scene.add(new THREE.AmbientLight(0xffffff, 1.15));
    const sun = new THREE.DirectionalLight(0xffffff, 2.8);
    sun.position.set(6, 4, 30);
    scene.add(sun);

    // ---- Sound: filtered noise = wind/whoosh, tied to scroll ----
    const ensureAudio = () => {
      const s = soundRef.current;
      if (s.ctx) {
        if (s.ctx.state === "suspended") void s.ctx.resume();
        return;
      }
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AC();
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < data.length; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.02 * white) / 1.02; // brown-ish noise
          data[i] = last * 3.2;
        }
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 420;
        filter.Q.value = 0.55;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        src.connect(filter).connect(gain).connect(ctx.destination);
        src.start();
        s.ctx = ctx;
        s.gain = gain;
        s.filter = filter;
      } catch {
        /* audio unavailable */
      }
    };
    const onFirstInteract = () => ensureAudio();
    window.addEventListener("pointerdown", onFirstInteract, { passive: true });
    window.addEventListener("wheel", onFirstInteract, { passive: true });
    window.addEventListener("touchstart", onFirstInteract, { passive: true });
    window.addEventListener("keydown", onFirstInteract);

    let target = 0;
    let current = 0;
    let lastScrollY = window.scrollY;
    let velocity = 0;

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      target = clamp01(-rect.top / Math.max(total, 1));
      velocity = Math.min(60, Math.abs(window.scrollY - lastScrollY));
      lastScrollY = window.scrollY;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let raf = 0;
    let lastReported = -1;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      current += (target - current) * 0.065;
      const p = current;
      if (Math.abs(p - lastReported) > 0.004) {
        lastReported = p;
        setProgress(p);
      }

      // Phase 1 (0-.45): fly toward Earth
      const fly = ease(seg(p, 0, 0.58));
      // Phase 2 (.45-.75): enter atmosphere, clouds rush
      const enter = ease(seg(p, 0.58, 0.84));
      // Phase 3 (.72-1): clouds part, sky brightens, reveal
      const reveal = ease(seg(p, 0.8, 1));

      camera.position.z = 26 - fly * 44 - enter * 15;
      camera.position.x = 4.5 * fly * (1 - reveal * 0.4) + Math.sin(t * 0.22) * 0.35 * (1 - p);
      camera.position.y = -1.5 * fly + reveal * 1.2 + Math.cos(t * 0.18) * 0.22 * (1 - p);
      camera.lookAt(earth.position.x * (1 - reveal), earth.position.y, earth.position.z);

      const earthFade = 1 - seg(p, 0.68, 0.82);
      earth.rotation.y = -1.9 + t * 0.02 + p * 1.6;
      moon.rotation.y = t * 0.01;
      const spaceFade = 1 - seg(p, 0.58, 0.8);
      planets.forEach((pl) => {
        pl.mesh.rotation.y = t * pl.spin;
        pl.mesh.position.y = pl.baseY + Math.sin(t * 0.35 + pl.phase) * 0.55;
        pl.mesh.visible = p < 0.68;
      });
      // ambient life: twinkling stars, drifting nebula, slow galaxy/belt
      (stars.material as THREE.PointsMaterial).opacity =
        (0.78 + Math.sin(t * 1.7) * 0.17) * (1 - enter);
      stars.rotation.y = t * 0.0045;
      stars.rotation.x = Math.sin(t * 0.05) * 0.012;
      nebulas.forEach((neb, i) => {
        neb.position.x += Math.sin(t * 0.07 + i * 1.9) * 0.006;
        neb.position.y += Math.cos(t * 0.05 + i * 2.4) * 0.004;
        (neb.material as THREE.SpriteMaterial).opacity =
          (0.075 + Math.sin(t * 0.4 + i) * 0.03) * spaceFade;
      });
      moon.position.y = 5.5 + Math.sin(t * 0.28) * 0.4;
      ring.visible = p < 0.68;
      belt.rotation.y = t * 0.012;
      orbitDots.forEach((d) => {
        const a = t * d.speed + d.phase;
        d.mesh.position.set(
          earth.position.x + Math.cos(a) * d.radius,
          earth.position.y + Math.sin(a) * d.radius * Math.sin(d.tilt),
          earth.position.z + Math.sin(a) * d.radius * Math.cos(d.tilt),
        );
        d.mesh.visible = earthFade > 0.05;
      });
      orbitRings.forEach((r) => {
        r.visible = earthFade > 0.05;
        (r.material as THREE.LineBasicMaterial).opacity = 0.28 * earthFade;
      });
      const cometCycle = (t % 16) / 16;
      comet.position.x = -36 + cometCycle * 78;
      comet.position.y = 17 - cometCycle * 13;
      comet.visible = p < 0.6 && cometCycle < 0.92;
      (belt.material as THREE.PointsMaterial).opacity = 0.8 * spaceFade;
      (sunCore.material as THREE.SpriteMaterial).opacity = spaceFade;
      (sunHalo.material as THREE.SpriteMaterial).opacity = spaceFade;
      moon.visible = earthFade > 0.02;
      const satAngle = t * 0.35;
      satellite.position.set(
        earth.position.x + Math.cos(satAngle) * 8.4,
        earth.position.y + Math.sin(satAngle * 1.3) * 2.6,
        earth.position.z + Math.sin(satAngle) * 8.4,
      );
      satellite.rotation.y = -satAngle;
      satellite.visible = earthFade > 0.05 && p < 0.62;
      meteors.forEach((m) => {
        m.life += 0.016;
        const cycle = m.life % 7;
        if (cycle < 1.1 && p < 0.55) {
          m.line.position.x += m.speed * 0.016;
          m.line.position.y -= m.speed * 0.45 * 0.016;
          (m.line.material as THREE.LineBasicMaterial).opacity =
            Math.sin((cycle / 1.1) * Math.PI) * 0.9;
        } else {
          (m.line.material as THREE.LineBasicMaterial).opacity = 0;
          if (cycle >= 6.9) {
            m.line.position.set(-26 + Math.random() * 12, 9 + Math.random() * 13, -55);
          }
        }
      });
      (earth.material as THREE.MeshPhongMaterial).transparent = earthFade < 1;
      (earth.material as THREE.MeshPhongMaterial).opacity = earthFade;
      earthClouds.rotation.y = earth.rotation.y + t * 0.006;
      (earthClouds.material as THREE.MeshPhongMaterial).opacity = 0.55 * earthFade;
      earthClouds.visible = earthFade > 0.02;
      earth.visible = earthFade > 0.02;

      // star streak feel: stretch + fade as we enter
      stars.position.z = fly * 46;
      (stars.material as THREE.PointsMaterial).opacity = 0.95 * (1 - enter);
      (stars.material as THREE.PointsMaterial).size = 0.22 + fly * 0.45;

      // clouds
      const cloudIn = seg(p, 0.62, 0.8);
      clouds.forEach((s, i) => {
        const mat = s.material as THREE.SpriteMaterial;
        mat.opacity = cloudIn * (0.30 + (i % 5) * 0.06) * (1 - reveal * 0.92);
        s.position.z += 0; // positions fixed; camera moves through them
      });

      // sky color: space -> atmosphere blue -> bright sky
      const space = new THREE.Color(0x020617);
      const atmo = new THREE.Color(0x1e40af);
      const sky = new THREE.Color(0x155e9e);
      const col = space.clone().lerp(atmo, enter).lerp(sky, reveal);
      scene.background = col;

      // sound follows scroll velocity + phase
      const s = soundRef.current;
      if (s.ctx && s.gain && s.filter) {
        velocity *= 0.92;
        const inJourney = target > 0.001 && target < 0.999;
        const vol = s.on && inJourney ? Math.min(0.95, velocity / 38 + enter * 0.3 + fly * 0.08) : 0;
        s.gain.gain.setTargetAtTime(vol, s.ctx.currentTime, 0.12);
        s.filter.frequency.setTargetAtTime(260 + fly * 950 + velocity * 22, s.ctx.currentTime, 0.1);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", onFirstInteract);
      window.removeEventListener("wheel", onFirstInteract);
      window.removeEventListener("touchstart", onFirstInteract);
      window.removeEventListener("keydown", onFirstInteract);
      if (soundRef.current.ctx) void soundRef.current.ctx.close();
      soundRef.current.ctx = null;
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Sprite) {
          if ("geometry" in obj && obj.geometry) obj.geometry.dispose();
          const mat = obj.material as THREE.Material | THREE.Material[];
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else if (mat) mat.dispose();
        }
      });
      mount.removeChild(renderer.domElement);
    };
  }, []);

  const introOpacity = 1 - seg(progress, 0.08, 0.3);
  const midOpacity = seg(progress, 0.6, 0.7) * (1 - seg(progress, 0.78, 0.88));
  const heroOpacity = seg(progress, 0.86, 0.99);
  const flash = seg(progress, 0.82, 0.92) * (1 - seg(progress, 0.92, 1));

  return (
    <section ref={sectionRef} className="journey" id="home" aria-label="ARZ Institute of Technology">
      <div className="journey-sticky">
        <div ref={mountRef} className="journey-canvas" aria-hidden="true" />
        <div className="journey-flash" style={{ opacity: flash * 0.45 }} aria-hidden="true" />

        <div className="journey-overlay" style={{ opacity: introOpacity, pointerEvents: introOpacity > 0.5 ? "auto" : "none" }}>
          <p className="eyebrow light">ARZ Institute of Technology — Zafarwal · Narowal</p>
          <h1 className="journey-title">
            Your journey
            <br />
            begins here
          </h1>
          <p className="journey-scroll-hint">
            Scroll to explore <span className="journey-arrow">↓</span>
          </p>
        </div>

        <div className="journey-overlay journey-mid" style={{ opacity: midOpacity }} aria-hidden="true">
          <p className="journey-mid-text">Entering your world…</p>
        </div>

        <div
          className={"journey-overlay journey-hero" + (heroOpacity > 0.55 ? " hero-in" : "")}
          style={{
            opacity: heroOpacity,
            transform: `translateY(${(1 - heroOpacity) * 36}px)`,
            pointerEvents: heroOpacity > 0.6 ? "auto" : "none",
          }}
        >
          <p className="eyebrow light">Zafarwal · Narowal · Punjab — Open 24 Hours</p>
          <h2 className="journey-hero-title">
            Websites, Software &amp; Apps
            <span className="grad"> that grow your business</span>
          </h2>
          <p className="hero-sub">
            ARZ Institute of Technology builds full stack websites, e-commerce
            stores, custom software and mobile apps — plus social media
            marketing, content creation and ads that bring customers to your door.
          </p>
          <div className="hero-cta">
            <a
              className="btn btn-primary btn-lg"
              href="https://wa.me/923085366339?text=Assalam-o-Alaikum!%20Mujhe%20website%2Fsoftware%20banwana%20hai."
              target="_blank"
              rel="noopener"
            >
              Chat on WhatsApp
            </a>
            <a className="btn btn-glass btn-lg" href="#services">
              See Our Services
            </a>
          </div>
        </div>

        <button
          className="sound-toggle"
          onClick={() => setSoundOn(!soundOn)}
          aria-label={soundOn ? "Sound band karein" : "Sound chalayein"}
          title={soundOn ? "Sound: ON" : "Sound: OFF"}
        >
          {soundOn ? "🔊" : "🔇"}
        </button>
        <div className="journey-progress" aria-hidden="true">
          <div style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      </div>
    </section>
  );
}
