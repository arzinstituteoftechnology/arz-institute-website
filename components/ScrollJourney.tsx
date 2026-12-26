"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { WELCOME_AUDIO } from "@/lib/welcomeAudio";
import { installVoiceUnlock, playVoice } from "@/lib/voice";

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



function makeNebulaTexture(): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  // soft blobs kept well inside the canvas so nothing clips at the edges
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * Math.PI * 2;
    const dist = Math.pow(Math.random(), 1.6) * 130;
    const x = 256 + Math.cos(a) * dist;
    const y = 256 + Math.sin(a) * dist * 0.75;
    const r = 40 + Math.random() * 90;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.55)");
    g.addColorStop(0.55, "rgba(255,255,255,0.22)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // radial alpha mask: guarantees alpha reaches 0 before any canvas edge,
  // so the sprite never shows a visible rectangle
  ctx.globalCompositeOperation = "destination-in";
  const mask = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
  mask.addColorStop(0, "rgba(0,0,0,1)");
  mask.addColorStop(0.55, "rgba(0,0,0,0.85)");
  mask.addColorStop(0.85, "rgba(0,0,0,0.25)");
  mask.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, 512, 512);
  ctx.globalCompositeOperation = "source-over";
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
    // turbulent streaks inside the band for contrast
    for (let k = 0; k < 26; k++) {
      ctx.globalAlpha = 0.10 + Math.random() * 0.22;
      ctx.fillStyle = Math.random() > 0.5 ? "#ffffff" : "#5b3418";
      ctx.beginPath();
      ctx.ellipse(Math.random() * 1024, y + Math.random() * h, 30 + Math.random() * 110, 2 + Math.random() * 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    y += h; i++;
  }
  if (spot) {
    // pale rim so the spot pops against the bands
    ctx.fillStyle = "rgba(255,244,220,0.9)";
    ctx.beginPath(); ctx.ellipse(680, 320, 122, 70, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(680, 320, 4, 680, 320, 95);
    g.addColorStop(0, "#ff7a3c"); g.addColorStop(0.55, "#d63c14"); g.addColorStop(0.85, "#a82a0e"); g.addColorStop(1, "rgba(168,42,14,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(680, 320, 112, 62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,190,140,0.85)";
    ctx.beginPath(); ctx.ellipse(652, 306, 44, 18, -0.15, 0, Math.PI * 2); ctx.fill();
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

function venusTexture(): THREE.Texture {
  // Orange/amber swirly rocky surface — deliberately NOT banded,
  // so Venus never reads as a small Jupiter/Saturn.
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const ctx = c.getContext("2d")!;
  const base = ctx.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, "#f59e0b");
  base.addColorStop(0.5, "#ea7c1f");
  base.addColorStop(1, "#c2570f");
  ctx.fillStyle = base; ctx.fillRect(0, 0, 1024, 512);
  // large swirling cloud/rock patches
  const cols = ["#fbbf24", "#fde68a", "#b45309", "#92400e", "#ffedd5", "#d97706"];
  for (let i = 0; i < 340; i++) {
    ctx.fillStyle = cols[Math.floor(Math.random() * cols.length)];
    ctx.globalAlpha = 0.10 + Math.random() * 0.30;
    ctx.beginPath();
    ctx.ellipse(
      Math.random() * 1024, Math.random() * 512,
      40 + Math.random() * 150, 10 + Math.random() * 34,
      (Math.random() - 0.5) * 1.1, 0, Math.PI * 2,
    );
    ctx.fill();
  }
  // spiral swirls
  ctx.globalAlpha = 1;
  for (let i = 0; i < 26; i++) {
    const cx = Math.random() * 1024, cy = Math.random() * 512;
    ctx.strokeStyle = Math.random() > 0.5 ? "rgba(255,237,213,0.5)" : "rgba(146,64,14,0.45)";
    ctx.lineWidth = 3 + Math.random() * 7;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 3.2; a += 0.25) {
      const r = 4 + a * (5 + Math.random() * 3);
      const x = cx + Math.cos(a) * r * 1.7, y = cy + Math.sin(a) * r * 0.62;
      if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // dark rocky speckles
  for (let i = 0; i < 500; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "#7c2d12" : "#fff7ed";
    ctx.globalAlpha = 0.08 + Math.random() * 0.22;
    ctx.beginPath();
    ctx.ellipse(Math.random() * 1024, Math.random() * 512, 3 + Math.random() * 16, 2 + Math.random() * 8, Math.random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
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

/** Small pill label sprite ("Zafarwal") shown above the Pakistan pin. */
function labelSpriteTexture(text: string): THREE.Texture {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 320;
  const ctx = c.getContext("2d")!;
  const r = 124;
  ctx.beginPath();
  ctx.roundRect(20, 20, 984, 280, r);
  ctx.fillStyle = "rgba(2,20,43,0.90)";
  ctx.fill();
  ctx.strokeStyle = "rgba(56,189,248,0.95)";
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 136px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 512, 168);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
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
    playVoice(WELCOME_AUDIO);
  }, [progress, soundOn]);

  useEffect(() => installVoiceUnlock(), []);

  useEffect(() => {
    soundRef.current.on = soundOn;
    try { localStorage.setItem("arz-sound", soundOn ? "on" : "off"); } catch {}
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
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
    const starCol = new Float32Array(starCount * 3);
    const starPalette = [[1, 1, 1], [0.75, 0.87, 1], [1, 0.9, 0.75], [0.65, 0.95, 1]];
    for (let i = 0; i < starCount; i++) {
      const c = starPalette[Math.floor(Math.random() * starPalette.length)];
      const b = 0.45 + Math.random() * 0.55;
      starCol[i * 3] = c[0] * b; starCol[i * 3 + 1] = c[1] * b; starCol[i * 3 + 2] = c[2] * b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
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
        vertexColors: true,
        size: 0.22,
        map: new THREE.CanvasTexture(starCanvas),
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    scene.add(stars);
    // Near star layer: fewer, bigger, brighter — gives real depth parallax
    const nearCount = 320;
    const nearPos = new Float32Array(nearCount * 3);
    for (let i = 0; i < nearCount; i++) {
      nearPos[i * 3] = (Math.random() - 0.5) * 70;
      nearPos[i * 3 + 1] = (Math.random() - 0.5) * 42;
      nearPos[i * 3 + 2] = -Math.random() * 45 + 14;
    }
    const nearGeo = new THREE.BufferGeometry();
    nearGeo.setAttribute("position", new THREE.BufferAttribute(nearPos, 3));
    const nearStars = new THREE.Points(
      nearGeo,
      new THREE.PointsMaterial({
        color: 0xffffff, size: 0.42, map: new THREE.CanvasTexture(starCanvas),
        transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending,
      }),
    );
    scene.add(nearStars);

    // Few big cross-flare stars
    const flareCanvas = document.createElement("canvas");
    flareCanvas.width = flareCanvas.height = 128;
    const fctx = flareCanvas.getContext("2d")!;
    const fg = fctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    fg.addColorStop(0, "rgba(255,255,255,1)");
    fg.addColorStop(0.18, "rgba(191,219,254,0.55)");
    fg.addColorStop(1, "rgba(191,219,254,0)");
    fctx.fillStyle = fg; fctx.fillRect(0, 0, 128, 128);
    fctx.globalCompositeOperation = "lighter";
    const spike = (rot: number) => {
      fctx.save(); fctx.translate(64, 64); fctx.rotate(rot);
      const lg = fctx.createLinearGradient(-64, 0, 64, 0);
      lg.addColorStop(0, "rgba(255,255,255,0)");
      lg.addColorStop(0.5, "rgba(255,255,255,0.95)");
      lg.addColorStop(1, "rgba(255,255,255,0)");
      fctx.fillStyle = lg; fctx.fillRect(-64, -2.2, 128, 4.4); fctx.restore();
    };
    spike(0); spike(Math.PI / 2);
    const flareTex = new THREE.CanvasTexture(flareCanvas);
    const flareStars: THREE.Sprite[] = [];
    for (let i = 0; i < 14; i++) {
      const fs = new THREE.Sprite(new THREE.SpriteMaterial({
        map: flareTex, transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, opacity: 0.85,
        color: [0xffffff, 0xbfdbfe, 0xfde68a][i % 3],
      }));
      fs.position.set((Math.random() - 0.5) * 76, (Math.random() - 0.5) * 44, -38 - Math.random() * 45);
      const fsc = 2.2 + Math.random() * 2.6;
      fs.scale.set(fsc, fsc, 1);
      flareStars.push(fs); scene.add(fs);
    }

    // Earth — real NASA Blue Marble texture
    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin("anonymous");
    const earthMap = texLoader.load(
      "https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg",
    );
    earthMap.colorSpace = THREE.SRGBColorSpace;
    earthMap.anisotropy = 8;
    const earthBump = texLoader.load(
      "https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png",
    );
    const earthSpec = texLoader.load(
      "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_specular_2048.jpg",
    );
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(6, 160, 112),
      new THREE.MeshPhongMaterial({
        map: earthMap,
        bumpMap: earthBump,
        bumpScale: 2.4,
        // Real geometric relief: topology displaces the surface so
        // continents/mountains catch light and shadow like a 3D map.
        displacementMap: earthBump,
        displacementScale: 0.09,
        displacementBias: -0.025,
        specularMap: earthSpec,
        specular: new THREE.Color(0x557799),
        shininess: 26,
      }),
    );
    earth.position.set(4.5, -1.5, -34);
    scene.add(earth);

    // Real cloud layer drifting over Earth
    const cloudMap = texLoader.load(
      "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png",
    );
    const earthClouds = new THREE.Mesh(
      new THREE.SphereGeometry(6.14, 96, 64),
      new THREE.MeshPhongMaterial({
        map: cloudMap,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
        alphaTest: 0.02,
      }),
    );
    earthClouds.position.copy(earth.position);
    earthClouds.renderOrder = 2;
    scene.add(earthClouds);

    // Atmosphere rim glow behind Earth (subtle blue halo)
    const earthGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowSpriteTexture("rgba(96,165,250,0.55)", "rgba(37,99,235,0.20)"),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8,
    }));
    earthGlow.position.set(earth.position.x, earth.position.y, earth.position.z - 1.5);
    earthGlow.scale.set(15.5, 15.5, 1);
    scene.add(earthGlow);
    // Fresnel atmosphere shell: bright blue rim at the limb, clear in the
    // centre — the classic 3D-globe atmosphere, hugging the sphere.
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(6.32, 96, 64),
      new THREE.ShaderMaterial({
        vertexShader: `varying vec3 vNormal; varying vec3 vWorldPos;
          void main(){ vNormal = normalize(mat3(modelMatrix) * normal);
            vec4 wp = modelMatrix * vec4(position,1.0); vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp; }`,
        fragmentShader: `varying vec3 vNormal; varying vec3 vWorldPos;
          uniform float uOpacity;
          void main(){ vec3 viewDir = normalize(cameraPosition - vWorldPos);
            float rim = pow(1.0 - abs(dot(viewDir, normalize(vNormal))), 2.6);
            gl_FragColor = vec4(vec3(0.25,0.55,1.0) * rim * 1.5, rim * uOpacity); }`,
        uniforms: { uOpacity: { value: 0.9 } },
        transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, side: THREE.FrontSide,
      }),
    );
    atmosphere.position.copy(earth.position);
    atmosphere.renderOrder = 6;
    scene.add(atmosphere);

    // Pulsing location pin on Pakistan (near Zafarwal, nudged inward to 74.2E, 31.9N so it sits clearly on the landmass), child of Earth so it rotates with it.
    // Position math (verified): Three.js SphereGeometry UVs map the equirectangular
    // Blue Marble with u=(lon+180)/360, giving local point
    //   x = r*cos(lat)*cos(lon), y = r*sin(lat), z = -r*cos(lat)*sin(lon)
    // so this point sits exactly on the 70E/32N landmass (Pakistan). With the base
    // earth.rotation.y = -2.866 rad (-164.2deg = -(90+74.2)deg) it transforms to
    // x=0, z=+r*cos(lat) — front-centre facing the camera when Asia is centred.
    const pinLat = (31.9 * Math.PI) / 180;
    const pinLon = (74.2 * Math.PI) / 180;
    const pinPos = new THREE.Vector3(
      6.08 * Math.cos(pinLat) * Math.cos(pinLon),
      6.08 * Math.sin(pinLat),
      -6.08 * Math.cos(pinLat) * Math.sin(pinLon),
    );
    // Proper 3D map pin: glossy teardrop (sphere head + cone tip) standing
    // along the surface normal, lit by the sun like a physical marker.
    const pin = new THREE.Group();
    const pinMat = new THREE.MeshStandardMaterial({
      color: 0xef4444, roughness: 0.25, metalness: 0.1,
      emissive: 0x7f1d1d, emissiveIntensity: 0.35,
      transparent: true,
    });
    const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 24), pinMat);
    pinHead.position.y = 0.78;
    const pinTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 32), pinMat);
    pinTip.rotation.x = Math.PI;
    pinTip.position.y = 0.34;
    const pinCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, transparent: true }),
    );
    pinCore.position.set(0, 0.82, 0.24);
    pin.add(pinHead, pinTip, pinCore);
    pin.position.copy(pinPos);
    pin.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0), pinPos.clone().normalize(),
    );
    pin.renderOrder = 20;
    earth.add(pin);
    const pinRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.78, 48),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8, transparent: true, opacity: 0.95,
        side: THREE.DoubleSide, depthWrite: false, depthTest: false,
      }),
    );
    pinRing.position.copy(pinPos.clone().multiplyScalar(1.01));
    pinRing.lookAt(pinPos.clone().multiplyScalar(2));
    pinRing.renderOrder = 19;
    earth.add(pinRing);
    // Surface shadow disc so pin looks attached to ground (3D fit)
    const pinShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.32, 32),
      new THREE.MeshBasicMaterial({ color: 0x020617, transparent: true, opacity: 0.45, depthWrite: false }),
    );
    pinShadow.position.copy(pinPos.clone().multiplyScalar(1.005));
    pinShadow.lookAt(pinPos.clone().multiplyScalar(2));
    pinShadow.renderOrder = 18;
    earth.add(pinShadow);
    // "Zafarwal" label above the pin (offset up + outward along the surface normal)
    const pinLabel = new THREE.Sprite(new THREE.SpriteMaterial({
      map: labelSpriteTexture("📍 Zafarwal"),
      transparent: true, depthWrite: false, depthTest: false,
    }));
    pinLabel.position.copy(pinPos.clone().multiplyScalar(1.08)).y += 1.0;
    // Label offset from the pin; shrunk with camera distance in animate()
    // so the label stays next to the pin during the zoom-in instead of
    // drifting off-screen.
    const pinLabelOffset = pinLabel.position.clone().sub(pinPos);
    pinLabel.scale.set(4.0, 1.25, 1);
    pinLabel.renderOrder = 21;
    earth.add(pinLabel);

    // Moon with real texture
    const moonMap = texLoader.load(
      "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/moon_1024.jpg",
    );
    moonMap.colorSpace = THREE.SRGBColorSpace;
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 48, 32),
      new THREE.MeshStandardMaterial({ map: moonMap, roughness: 1 }),
    );
    moon.position.set(-7.5, 12, -48);
    scene.add(moon);

    // Nebula clouds (soft colored sprites far away)
    const nebulaTex = makeNebulaTexture();
    const nebulaColors = [0x6d28d9, 0x0d9488, 0x7c3aed, 0x0891b2, 0xa21caf, 0x155e75];
    const nebulas: THREE.Sprite[] = [];
    for (let i = 0; i < 14; i++) {
      const neb = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: nebulaTex,
          color: nebulaColors[i % nebulaColors.length],
          transparent: true,
          opacity: 0.12,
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
    const satBlink = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowSpriteTexture("rgba(255,255,255,1)", "rgba(248,113,113,0.9)"),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    satBlink.scale.set(0.7, 0.7, 1);
    satBlink.position.y = 0.18;
    satellite.add(satBlink);
    satellite.scale.setScalar(1.5);
    scene.add(satellite);

    // Shooting stars
    const meteors: { line: THREE.Line; life: number; speed: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(i === 0 ? -6.5 : -2.4, i === 0 ? 3 : 1.1, 0),
      ]);
      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }),
      );
      line.position.set((Math.random() - 0.5) * 50, 8 + Math.random() * 14, -55);
      meteors.push({ line, life: Math.random() * 5, speed: i === 0 ? 26 : 14 + Math.random() * 10 });
      scene.add(line);
    }


    // --- Other planets + sun + galaxy (creative space scene) ---
    const planets: { mesh: THREE.Mesh; spin: number; baseY: number; phase: number }[] = [];
    const planetRims: { rim: THREE.Sprite; baseY: number; phase: number }[] = [];
    const addPlanet = (
      tex: THREE.Texture, radius: number, pos: [number, number, number], spin: number,
    ) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 64, 48),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }),
      );
      m.position.set(...pos);
      scene.add(m);
      const rim = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glowSpriteTexture("rgba(147,197,253,0.35)", "rgba(59,130,246,0.12)"),
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55,
      }));
      rim.position.set(pos[0], pos[1], pos[2] - radius * 0.7);
      rim.scale.set(radius * 3.1, radius * 3.1, 1);
      scene.add(rim);
      planetRims.push({ rim, baseY: pos[1], phase: Math.random() * Math.PI * 2 });
      planets.push({ mesh: m, spin, baseY: pos[1], phase: Math.random() * Math.PI * 2 });
      return m;
    };
    // Jupiter (left, big)
    addPlanet(
      bandTexture(["#f3e2c2", "#9a5a2e", "#e8b877", "#6e3f1d", "#f7ead0", "#c47b3a", "#8a4f24"], true),
      3.6, [-27, 6.5, -58], 0.05,
    );
    // Saturn with rings (right)
    const saturn = addPlanet(
      bandTexture(["#f6ecc9", "#ecd9a8", "#fbf3da", "#e2cc96"]),
      2.4, [27, 9.5, -68], 0.04,
    );
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(3.0, 5.7, 96),
      new THREE.MeshBasicMaterial({
        color: 0xe9d6a4, side: THREE.DoubleSide, transparent: true, opacity: 0.92,
      }),
    );
    ring.rotation.set(Math.PI / 2.85, 0, -0.16);
    ring.position.copy(saturn.position);
    scene.add(ring);
    const ringBand = new THREE.Mesh(
      new THREE.RingGeometry(4.15, 4.55, 96),
      new THREE.MeshBasicMaterial({
        color: 0xb99b62, side: THREE.DoubleSide, transparent: true, opacity: 0.85,
      }),
    );
    ringBand.rotation.copy(ring.rotation);
    ringBand.position.copy(saturn.position);
    scene.add(ringBand);
    // Mars (small, upper left-center)
    addPlanet(rockyTexture("#b5533c", "#7c3524", "#d98a68"), 1.05, [-18, 14, -54], 0.06);
    // Neptune (blue, lower right)
    addPlanet(
      bandTexture(["#2f5fd0", "#2450b8", "#4a7de0", "#1d439e"]),
      1.8, [19, -9.5, -54], 0.05,
    );
    // Venus (far left low) — orange/amber swirly, clearly not banded
    addPlanet(venusTexture(), 1.45, [-23, -8, -58], 0.03);

    // Faint orbit path lines sweeping behind the planets
    const orbitPaths: THREE.Line[] = [];
    [[34, 13, 0x38bdf8, 0.13], [44, 17, 0xa78bfa, 0.10], [26, 10, 0x2dd4bf, 0.09]].forEach(([rx, ry, col, op]) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 160; i++) {
        const a = (i / 160) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * (rx as number), Math.sin(a) * (ry as number), 0));
      }
      const path = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: col as number, transparent: true, opacity: op as number }),
      );
      // Centred on Earth (not scene origin) so the ellipses read as
      // circles around Earth; per-frame code keeps the centre exactly
      // behind Earth along the camera ray at every scroll phase.
      path.position.copy(earth.position);
      path.rotation.z = -0.06;
      scene.add(path);
      orbitPaths.push(path);
    });

    // Sun with corona (upper right, proper radial glow)
    const sunCore = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowSpriteTexture("rgba(255,252,230,1)", "rgba(255,165,50,0.65)"),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    sunCore.position.set(24, 14, -85);
    sunCore.scale.set(17, 17, 1);
    scene.add(sunCore);
    const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowSpriteTexture("rgba(255,190,90,0.55)", "rgba(255,110,25,0.16)"),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    sunHalo.position.copy(sunCore.position);
    sunHalo.scale.set(54, 54, 1);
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
    cometHead.scale.set(3.6, 3.6, 1);
    comet.add(cometHead);
    const tailPts: THREE.Vector3[] = [];
    for (let i = 0; i < 70; i++) tailPts.push(new THREE.Vector3(-i * 0.34, i * 0.16, 0));
    const cometTail = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(tailPts),
      new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.95 }),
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
      const radius = 1 + Math.random() * 9;
      s.position.set(
        4.5 + Math.cos(angle) * radius,
        -1.5 + Math.sin(angle) * radius * 0.7,
        -25.5 - Math.random() * 10,
      );
      const scale = 7 + Math.random() * 15;
      s.scale.set(scale, scale * 0.62, 1);
      clouds.push(s);
      scene.add(s);
    }

    scene.add(new THREE.AmbientLight(0xbfd7ff, 0.5));
    scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x1e293b, 0.55));
    const rimLight = new THREE.PointLight(0x60a5fa, 900, 220);
    rimLight.position.set(38, 18, -30);
    scene.add(rimLight);
    const sun = new THREE.DirectionalLight(0xfff2dd, 3.4);
    sun.position.set(-28, 14, 34);
    scene.add(sun);

    // ---- Sound: filtered noise = wind/whoosh, tied to scroll ----
    // Mobile browsers block audio until a user gesture, and touchstart
    // alone does NOT count as activation in mobile Chrome — the context
    // is created suspended and stays silent. So: remember that the user
    // has touched/wheeled, and keep retrying resume() on scroll,
    // touchmove and touchend (touchend/pointerup do count as activation).
    // Result: sound turns itself ON as soon as scrolling starts.
    let userInteracted = false;
    let lastResumeTry = 0;
    const ensureAudio = () => {
      const s = soundRef.current;
      if (s.ctx) {
        if (s.ctx.state === "suspended") {
          const now = performance.now();
          if (now - lastResumeTry > 250) {
            lastResumeTry = now;
            void s.ctx.resume().catch(() => undefined);
          }
        }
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
        if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
      } catch {
        /* audio unavailable */
      }
    };
    const onFirstInteract = () => {
      userInteracted = true;
      if (soundRef.current.on) ensureAudio();
    };
    window.addEventListener("pointerdown", onFirstInteract, { passive: true });
    window.addEventListener("pointerup", onFirstInteract, { passive: true });
    window.addEventListener("wheel", onFirstInteract, { passive: true });
    window.addEventListener("touchstart", onFirstInteract, { passive: true });
    window.addEventListener("touchmove", onFirstInteract, { passive: true });
    window.addEventListener("touchend", onFirstInteract, { passive: true });
    window.addEventListener("keydown", onFirstInteract);

    let mouseX = 0, mouseY = 0, parX = 0, parY = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMouse = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
      window.addEventListener("mousemove", onMouse, { passive: true });
    }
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
      // Scroll start = sound start (mobile): if the user has touched the
      // screen (or the browser has seen any activation) and sound is ON,
      // create/resume the context right here so the whoosh is audible
      // from the first scroll movement.
      const activated =
        userInteracted ||
        (typeof navigator !== "undefined" &&
          "userActivation" in navigator &&
          navigator.userActivation.hasBeenActive);
      if (activated && soundRef.current.on) ensureAudio();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      // Portrait phones: widen the FOV so Earth/planets shrink and stop
      // crowding behind the hero text (412px screenshot fix).
      camera.fov = camera.aspect < 0.8 ? 74 : 60;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    onResize();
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

      // Phase 1 (0-.52): fly toward Earth (dark space throughout)
      const fly = ease(seg(p, 0, 0.52));
      // Phase 2 (.66-.84): deep dive INSIDE the map — camera pushes past
      // the pin until Earth's surface fills the whole screen. Background
      // stays dark space for this entire phase.
      const dive = ease(seg(p, 0.66, 0.84));
      // Phase 3 (.80-.94): only once inside (surface filling the screen)
      // do the clouds wash over and the sky lighten.
      const enter = ease(seg(p, 0.8, 0.94));
      // Phase 4 (.90-1): clouds part, sky brightens, hero reveal
      const reveal = ease(seg(p, 0.9, 1));

      // Final approach (before clouds): rotate Earth so the Pakistan pin
      // swings to exact centre, tilt so 32N centres, then zoom into the pin.
      const pinZoom = ease(seg(p, 0.42, 0.58));
      // Blue Marble: rotation.y = -(90 + longitude)deg centres that longitude.
      // -2.866 rad = -164.2deg centres 74.2E (Pakistan pin, nudged inside outline); gentle scroll turn
      // keeps Asia in view through the approach instead of swinging to Americas.
      // Blend along the shortest angular path to the exact pin-centring angle
      // so a long idle spin never unwinds in a dizzy reverse spin.
      const freeSpinY = -2.866 + t * 0.02 + p * 0.9;
      const pinDeltaY = Math.atan2(Math.sin(-2.866 - freeSpinY), Math.cos(-2.866 - freeSpinY));
      earth.rotation.y = freeSpinY + pinDeltaY * pinZoom;
      // Tilt the globe so the pin latitude (32N) moves toward screen centre:
      // full centring is rotation.x = 32deg; use about half of it plus a
      // slightly raised camera (below) so the view stays frontal/top-down
      // and the pin reads as sitting ON the surface, not on the horizon.
      earth.rotation.x = 0.3 * pinZoom;
      earth.updateMatrixWorld();
      const pinWorld = new THREE.Vector3();
      pin.getWorldPosition(pinWorld);

      // Pin zoom stops well short of the surface (camera z~-14, whole
      // globe readable, pin centred) and HOLDS there in dark space until
      // p~0.66. Then the dive pushes z to ~-25: ~9 units from Earth's
      // centre, so the surface overfills the screen (inside the map)
      // while still ~3.5 units in front of the pin surface point.
      // Clouds/sky (enter) only start at p=0.80, by which time the
      // surface already fills the frame — no light sky behind a small
      // whole Earth.
      camera.position.z = 26 - fly * 36 - pinZoom * 4 - dive * 11 - reveal * 1;
      parX += (mouseX - parX) * 0.04;
      parY += (mouseY - parY) * 0.04;
      camera.position.x = 4.5 * fly * (1 - reveal * 0.4) + Math.sin(t * 0.22) * 0.35 * (1 - p) + parX * 1.6 * (1 - p) * (1 - pinZoom);
      // Raise the camera during the pin zoom for a slightly top-down
      // angle onto the pin, so it sits on the surface below the label.
      camera.position.y = -1.5 * fly + reveal * 1.2 + pinZoom * 2.4 * (1 - reveal) + Math.cos(t * 0.18) * 0.22 * (1 - p) - parY * 1.1 * (1 - p) * (1 - pinZoom);
      // Aim drifts from Earth centre onto the pin itself as we zoom in,
      // then back out to the reveal framing.
      const aimX = earth.position.x * (1 - reveal) + (pinWorld.x - earth.position.x) * pinZoom * (1 - reveal);
      // Portrait: aim above Earth during the intro so the globe sits in
      // the lower half, clear of the headline/buttons; eases out as the
      // fly-in begins so pin zoom/dive framing is unchanged.
      const portraitIntroLift = camera.aspect < 0.8 ? 6.5 * (1 - fly) : 0;
      const aimY = earth.position.y + (pinWorld.y - earth.position.y) * pinZoom * (1 - reveal) + portraitIntroLift;
      const aimZ = earth.position.z + (pinWorld.z - earth.position.z) * pinZoom * (1 - reveal);
      camera.lookAt(aimX, aimY, aimZ);

      const earthFade = 1 - seg(p, 0.86, 0.96);
      moon.rotation.y = t * 0.01;
      const spaceFade = 1 - seg(p, 0.62, 0.8);
      planets.forEach((pl) => {
        pl.mesh.rotation.y = t * pl.spin;
        pl.mesh.position.y = pl.baseY + Math.sin(t * 0.35 + pl.phase) * 0.55;
        pl.mesh.visible = p < 0.8;
      });
      // ambient life: twinkling stars, drifting nebula, slow galaxy/belt
      (stars.material as THREE.PointsMaterial).opacity =
        (0.78 + Math.sin(t * 1.7) * 0.17) * spaceFade;
      stars.rotation.y = t * 0.0045;
      stars.rotation.x = Math.sin(t * 0.05) * 0.012;
      nebulas.forEach((neb, i) => {
        neb.position.x += Math.sin(t * 0.07 + i * 1.9) * 0.006;
        neb.position.y += Math.cos(t * 0.05 + i * 2.4) * 0.004;
        (neb.material as THREE.SpriteMaterial).opacity =
          (0.10 + Math.sin(t * 0.4 + i) * 0.035) * spaceFade;
      });
      moon.position.y = 12 + Math.sin(t * 0.28) * 0.4;
      ring.visible = p < 0.8;
      ringBand.visible = p < 0.8;
      ring.position.copy(saturn.position);
      ringBand.position.copy(saturn.position);
      // Keep every Earth orbit visual centred exactly on Earth at all
      // phases: the small rings sit at earth.position, and the big faint
      // ellipses sit on the camera->Earth ray behind Earth, so their
      // projected centre coincides with Earth on screen (previously they
      // were centred on the scene origin, making Earth look off-centre
      // inside its circles).
      const rayToEarth = earth.position.clone().sub(camera.position).normalize();
      orbitPaths.forEach((path) => {
        path.position.copy(earth.position).addScaledVector(rayToEarth, 38);
        path.visible = p < 0.8;
        (path.material as THREE.LineBasicMaterial).opacity =
          (path === orbitPaths[0] ? 0.13 : path === orbitPaths[1] ? 0.10 : 0.09) * spaceFade;
      });
      earthGlow.position.set(earth.position.x, earth.position.y, earth.position.z - 1.5);
      (earthGlow.material as THREE.SpriteMaterial).opacity = 0.8 * earthFade;
      earthGlow.visible = earthFade > 0.02;
      atmosphere.position.copy(earth.position);
      atmosphere.rotation.copy(earth.rotation);
      (atmosphere.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.9 * earthFade;
      atmosphere.visible = earthFade > 0.02;
      nearStars.position.z = fly * 30;
      nearStars.rotation.y = t * 0.007;
      (nearStars.material as THREE.PointsMaterial).opacity =
        (0.75 + Math.sin(t * 2.3) * 0.2) * spaceFade;
      belt.rotation.y = t * 0.012;
      orbitDots.forEach((d) => {
        const a = t * d.speed + d.phase;
        d.mesh.position.set(
          earth.position.x + Math.cos(a) * d.radius,
          earth.position.y + Math.sin(a) * d.radius * Math.sin(d.tilt),
          earth.position.z + Math.sin(a) * d.radius * Math.cos(d.tilt),
        );
        d.mesh.visible = earthFade > 0.05 && dive < 0.9;
      });
      orbitRings.forEach((r) => {
        r.position.copy(earth.position);
        r.visible = earthFade > 0.05;
        (r.material as THREE.LineBasicMaterial).opacity = 0.28 * earthFade * (1 - dive);
      });
      const cometCycle = (t % 16) / 16;
      comet.position.x = -36 + cometCycle * 78;
      comet.position.y = 17 - cometCycle * 13;
      comet.visible = p < 0.6 && cometCycle < 0.92;
      (belt.material as THREE.PointsMaterial).opacity = 0.8 * spaceFade;
      (sunCore.material as THREE.SpriteMaterial).opacity = spaceFade;
      (sunHalo.material as THREE.SpriteMaterial).opacity = spaceFade;
      moon.visible = earthFade > 0.02;
      // Pin faces the camera at base rotation; fade it out as Earth spin/scroll
      // turn it toward the limb so depthTest:false never shows it through Earth.
      const pinFacing = clamp01((Math.cos(earth.rotation.y + 2.866) - 0.08) / 0.35);
      // Fade pin/label out as the clouds arrive, before the
      // "Entering your world…" text appears, so they never overlap it.
      const pinExit = 1 - seg(p, 0.7, 0.77);
      const pinAlpha = earthFade * Math.max(pinFacing, pinZoom) * pinExit;
      // Keep the pin/label/ring at a roughly constant ON-SCREEN size: their
      // world scale shrinks in proportion to camera distance (reference
      // 55 units ≈ first viewport, where pin 1.55 / label 4.0 read well).
      // Without this the fixed-size sprites balloon into a giant green
      // target when the camera zooms in toward the pin (~12 units away).
      // The (1 + pinZoom * k) factor lets them grow modestly on screen
      // during the final approach for emphasis, still capped by distance.
      const pinDist = camera.position.distanceTo(pinWorld);
      const pinFit = Math.min(1, Math.max(0.025, pinDist / 55));
      const pulse = 1 + Math.sin(t * (3.2 + pinZoom * 2.4)) * (0.22 + pinZoom * 0.1);
      const pinScale = 1.55 * pulse * pinFit * (1 + pinZoom * 0.85);
      pin.scale.setScalar(pinScale);
      pinMat.opacity = pinAlpha;
      (pinCore.material as THREE.MeshStandardMaterial).opacity = pinAlpha;
      pin.visible = pinAlpha > 0.02;
      const ringPhase = (t * 0.7) % 1;
      pinRing.scale.setScalar((1 + ringPhase * 2.6) * pinFit * (1 + pinZoom * 0.4));
      (pinRing.material as THREE.MeshBasicMaterial).opacity =
        0.95 * (1 - ringPhase) * pinAlpha;
      pinRing.visible = pinAlpha > 0.02;
      (pinShadow.material as THREE.MeshBasicMaterial).opacity = 0.45 * pinAlpha;
      pinShadow.visible = pinAlpha > 0.02;
      const labelFit = pinFit * (1 + pinZoom * 0.55);
      pinLabel.scale.set(4.0 * labelFit, 1.25 * labelFit, 1);
      pinLabel.position.copy(pinPos).addScaledVector(pinLabelOffset, labelFit);
      (pinLabel.material as THREE.SpriteMaterial).opacity = pinAlpha;
      pinLabel.visible = pinAlpha > 0.02;
      (satBlink.material as THREE.SpriteMaterial).opacity = Math.sin(t * 5) > 0.55 ? 1 : 0.08;
      planetRims.forEach((r) => {
        r.rim.position.y = r.baseY + Math.sin(t * 0.35 + r.phase) * 0.55;
        r.rim.visible = p < 0.8;
        (r.rim.material as THREE.SpriteMaterial).opacity = 0.55 * spaceFade;
      });
      flareStars.forEach((fs, i) => {
        (fs.material as THREE.SpriteMaterial).opacity = (0.55 + Math.sin(t * 1.9 + i * 2.2) * 0.4) * spaceFade;
        fs.visible = p < 0.82;
      });
      const satAngle = t * 0.35;
      // Proper elliptical orbit in one tilted plane centred on Earth
      // (same param form as the orbit rings/dots). Previously y oscillated
      // at a different frequency, so the path was not a centred ellipse.
      const satTilt = 0.31;
      satellite.position.set(
        earth.position.x + Math.cos(satAngle) * 8.4,
        earth.position.y + Math.sin(satAngle) * 8.4 * Math.sin(satTilt),
        earth.position.z + Math.sin(satAngle) * 8.4 * Math.cos(satTilt),
      );
      satellite.rotation.y = -satAngle;
      satellite.visible = earthFade > 0.05 && p < 0.62;
      meteors.forEach((m) => {
        m.life += 0.016;
        const cycle = m.life % 5.2;
        if (cycle < 1.1 && p < 0.55) {
          m.line.position.x += m.speed * 0.016;
          m.line.position.y -= m.speed * 0.45 * 0.016;
          (m.line.material as THREE.LineBasicMaterial).opacity =
            Math.sin((cycle / 1.1) * Math.PI) * 0.9;
        } else {
          (m.line.material as THREE.LineBasicMaterial).opacity = 0;
          if (cycle >= 5.1) {
            m.line.position.set(-26 + Math.random() * 12, 9 + Math.random() * 13, -55);
          }
        }
      });
      (earth.material as THREE.MeshPhongMaterial).transparent = earthFade < 1;
      (earth.material as THREE.MeshPhongMaterial).opacity = earthFade;
      earthClouds.rotation.y = earth.rotation.y + t * 0.006 * (1 - pinZoom);
      earthClouds.rotation.x = earth.rotation.x;
      const cloudFade = 1 - seg(p, 0.8, 0.9);
      (earthClouds.material as THREE.MeshPhongMaterial).opacity = 0.4 * cloudFade;
      earthClouds.visible = cloudFade > 0.02 && p < 0.9;
      earth.visible = earthFade > 0.02;

      // star streak feel: stretch + fade as we enter
      stars.position.z = fly * 46;
      (stars.material as THREE.PointsMaterial).opacity = 0.95 * spaceFade;
      (stars.material as THREE.PointsMaterial).size = 0.22 + fly * 0.45 + Math.min(velocity, 50) * 0.012;
      nearStars.scale.y = 1 + Math.min(velocity, 50) * 0.03;
      stars.scale.y = 1 + Math.min(velocity, 50) * 0.018;

      // clouds
      const cloudIn = seg(p, 0.8, 0.92);
      clouds.forEach((s, i) => {
        const mat = s.material as THREE.SpriteMaterial;
        mat.opacity = cloudIn * (0.42 + (i % 5) * 0.07) * (1 - reveal * 0.92);
        s.position.z += 0; // positions fixed; camera moves through them
      });

      // sky color: space -> atmosphere blue -> bright sky
      const space = new THREE.Color(0x020617);
      const atmo = new THREE.Color(0x1e40af);
      const sky = new THREE.Color(0x155e9e);
      const col = space.clone().lerp(atmo, enter).lerp(sky, reveal);
      scene.background = col;

      if (!(soundRef.current.ctx && soundRef.current.gain)) velocity *= 0.92;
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
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", onFirstInteract);
      window.removeEventListener("pointerup", onFirstInteract);
      window.removeEventListener("wheel", onFirstInteract);
      window.removeEventListener("touchstart", onFirstInteract);
      window.removeEventListener("touchmove", onFirstInteract);
      window.removeEventListener("touchend", onFirstInteract);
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
  const midOpacity = seg(progress, 0.85, 0.9) * (1 - seg(progress, 0.93, 0.97));
  const heroOpacity = seg(progress, 0.93, 1);
  const flash = seg(progress, 0.9, 0.96) * (1 - seg(progress, 0.96, 1));

  return (
    <section ref={sectionRef} className="journey" id="home" aria-label="ARZ Institute of Technology">
      <div className="journey-sticky">
        <div ref={mountRef} className="journey-canvas" aria-hidden="true" />
        <div className="journey-flash" style={{ opacity: flash * 0.22 }} aria-hidden="true" />

        <div className="journey-overlay journey-intro" style={{ opacity: introOpacity, pointerEvents: introOpacity > 0.5 ? "auto" : "none" }}>
          <p className="eyebrow light">ARZ Institute of Technology — Zafarwal · Narowal</p>
          <h1 className="journey-title">
            Your journey
            <br />
            begins here
          </h1>
          <p className="journey-intro-sub">Websites • Trading Platforms • Software • iOS &amp; Android Apps • AI Chatbot &amp; Automation</p>
          <p className="journey-intro-offer">Apne business ke liye website, software ya app banwayein — free quote, 24 hours available.</p>
          <div className="hero-cta journey-intro-cta">
            <a
              className="btn btn-primary btn-lg"
              href="https://wa.me/923085366339?text=Assalam-o-Alaikum!%20Mujhe%20website%2Fsoftware%20banwana%20hai."
              target="_blank"
              rel="noopener"
            >
              Contact us for your solution
            </a>
            <a className="btn btn-glass btn-lg" href="#services">
              See Our Services
            </a>
          </div>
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
              Contact us for your solution
            </a>
            <a className="btn btn-glass btn-lg" href="#services">
              See Our Services
            </a>
          </div>
          <ul className="hero-badges">
            <li><strong>19</strong><span>Services</span></li>
            <li><strong>24 Hours</strong><span>Open, every day</span></li>
            <li><strong>Zafarwal + Narowal</strong><span>Local team you can visit</span></li>
            <li><strong>WhatsApp</strong><span>Fast reply, free quote</span></li>
          </ul>
        </div>

        <button
          className="sound-toggle"
          onClick={() => setSoundOn(!soundOn)}
          aria-label={soundOn ? "Sound band karein" : "Sound chalayein"}
          title={soundOn ? "Sound: ON" : "Sound: OFF"}
        >
          {soundOn ? "🔊 Sound ON" : "🔇 Sound OFF"}
        </button>
        <div className="journey-progress" aria-hidden="true">
          <div style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        <div
          className="journey-progress-rail"
          style={{ opacity: progress > 0.97 ? 0 : 1 }}
          aria-hidden="true"
        >
          <div className="journey-progress-fill" style={{ height: `${Math.round(progress * 100)}%` }} />
          {[0, 0.33, 0.66, 1].map((d) => (
            <span
              key={d}
              className={"journey-progress-dot" + (progress >= d - 0.01 ? " on" : "")}
              style={{ top: `${d * 100}%` }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
