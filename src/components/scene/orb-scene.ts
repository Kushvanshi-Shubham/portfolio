import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Euler,
  FrontSide,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
  type Blending,
  type Side,
} from "three";

/**
 * The glass orb behind the site: a fresnel-shaded bubble with an inner core, halo, rings,
 * particles inside and drifting around it, tech logos orbiting on tilted rings, and a slight
 * pull towards the pointer.
 * Plain three.js (no React renderer) keeps the lazy-loaded chunk small.
 */

export type OrbVariant = "hero" | "ambient";

interface Options {
  /** Render a single still frame instead of animating (prefers-reduced-motion). */
  still: boolean;
  /** Fewer particles and no antialiasing on small or touch screens. */
  lowPower: boolean;
  /** Brand marks (24×24 SVG path + hex colour) that orbit the orb. */
  logos: { title: string; path: string; hex: string }[];
  /** Where the orb starts, so it doesn't drift in from the hero position on inner pages. */
  initialVariant: OrbVariant;
}

const FRESNEL_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const FRESNEL_FRAGMENT = /* glsl */ `
  uniform vec3 uInner;
  uniform vec3 uRim;
  uniform float uBase;
  uniform float uStrength;
  uniform float uPower;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float f = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), uPower);
    vec3 color = mix(uInner, uRim, f);
    gl_FragColor = vec4(color, (uBase + f * uStrength) * uOpacity);
  }
`;

function fresnel(base: number, strength: number, power: number, side: Side = FrontSide, blending: Blending = NormalBlending) {
  return new ShaderMaterial({
    vertexShader: FRESNEL_VERTEX,
    fragmentShader: FRESNEL_FRAGMENT,
    uniforms: {
      uInner: { value: new Color() },
      uRim: { value: new Color() },
      uBase: { value: base },
      uStrength: { value: strength },
      uPower: { value: power },
      uOpacity: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    side,
    blending,
  });
}

function dotTexture(soft: boolean) {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(soft ? 0.25 : 0.5, "rgba(255,255,255,0.6)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

function readColor(name: string, fallback: string) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const parts = raw.split(/\s+/).map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return new Color(parts[0] / 255, parts[1] / 255, parts[2] / 255);
  }
  return new Color(fallback);
}

function isDarkHex(hex: string) {
  const c = new Color(`#${hex}`);
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.06;
}

/** Draws one logo as a small glass badge onto a canvas. */
function drawBadge(canvas: HTMLCanvasElement, logo: { path: string; hex: string }, surface: Color, ink: Color, dark: boolean) {
  const size = canvas.width;
  const ctx = canvas.getContext("2d")!;
  const css = (c: Color, a: number) => `rgba(${Math.round(c.r * 255)}, ${Math.round(c.g * 255)}, ${Math.round(c.b * 255)}, ${a})`;
  ctx.clearRect(0, 0, size, size);
  const r = size / 2 - 6;
  const g = ctx.createRadialGradient(size * 0.38, size * 0.32, r * 0.1, size / 2, size / 2, r);
  g.addColorStop(0, css(surface, dark ? 0.95 : 1));
  g.addColorStop(1, css(surface, dark ? 0.78 : 0.9));
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = `#${logo.hex}aa`;
  ctx.stroke();
  const iconSize = size * 0.5;
  ctx.save();
  ctx.translate((size - iconSize) / 2, (size - iconSize) / 2);
  ctx.scale(iconSize / 24, iconSize / 24);
  ctx.fillStyle = dark && isDarkHex(logo.hex) ? css(ink, 1) : `#${logo.hex}`;
  ctx.fill(new Path2D(logo.path));
  ctx.restore();
}

export function createOrbScene(canvas: HTMLCanvasElement, { still, lowPower, logos, initialVariant }: Options) {
  // Software WebGL renders every frame on the CPU and makes the page janky; refuse it so the caller
  // keeps the CSS orb. failIfMajorPerformanceCaveat catches most cases, the renderer string the rest.
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !lowPower, powerPreference: "default", failIfMajorPerformanceCaveat: true });
  const gl = renderer.getContext();
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const rendererName = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(rendererName)) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw new Error("Software WebGL renderer; using the CSS orb instead.");
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T) => (disposables.push(item), item);

  // ----- Orb -----
  const orb = new Group();
  const float = new Group();
  orb.add(float);
  scene.add(orb);

  const sphere = track(new SphereGeometry(1, lowPower ? 48 : 72, lowPower ? 48 : 72));
  const shellMat = track(fresnel(0.05, 0.95, 2.2));
  const shell = new Mesh(sphere, shellMat);
  float.add(shell);

  const haloMat = track(fresnel(0.0, 0.5, 3.0, BackSide));
  const halo = new Mesh(sphere, haloMat);
  halo.scale.setScalar(1.22);
  float.add(halo);

  const coreMat = track(new MeshBasicMaterial({ transparent: true, opacity: 0.2, depthWrite: false }));
  const core = new Mesh(sphere, coreMat);
  core.scale.setScalar(0.62);
  float.add(core);

  const ringGeo = track(new TorusGeometry(1.08, 0.012, 12, 160));
  const ringMatA = track(new MeshBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false }));
  const ringMatB = track(new MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false }));
  const ringA = new Mesh(ringGeo, ringMatA);
  ringA.rotation.set(Math.PI / 2.9, 0.35, 0);
  const ringB = new Mesh(ringGeo, ringMatB);
  ringB.scale.setScalar(0.94);
  ringB.rotation.set(Math.PI / 3, Math.PI / 4, 0);
  float.add(ringA, ringB);

  // Specular highlight — what makes it read as glass.
  const glintTex = track(dotTexture(true));
  const glintMat = track(new SpriteMaterial({ map: glintTex, transparent: true, opacity: 0.55, depthWrite: false }));
  const glint = new Sprite(glintMat);
  glint.scale.set(0.55, 0.32, 1);
  glint.position.set(-0.42, 0.5, 0.75);
  float.add(glint);

  // Particles orbiting inside the orb.
  const dotTex = track(dotTexture(false));
  const innerCount = lowPower ? 50 : 110;
  const innerPos = new Float32Array(innerCount * 3);
  for (let i = 0; i < innerCount; i++) {
    const r = 0.25 + Math.random() * 0.6;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    innerPos.set([r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi)], i * 3);
  }
  const innerGeo = track(new BufferGeometry());
  innerGeo.setAttribute("position", new BufferAttribute(innerPos, 3));
  const innerMat = track(
    new PointsMaterial({ size: 0.05, map: dotTex, transparent: true, opacity: 0.85, depthWrite: false, blending: AdditiveBlending }),
  );
  const inner = new Points(innerGeo, innerMat);
  float.add(inner);

  // ----- Tech logos on three tilted orbits -----
  const orbitDefs = [
    { tilt: new Euler(0.42, 0, 0.32), radius: 1.24, speed: 0.2 },
    { tilt: new Euler(-0.55, 0, -0.4), radius: 1.44, speed: -0.14 },
    { tilt: new Euler(1.2, 0.25, 0.1), radius: 1.34, speed: 0.11 },
  ].map((o) => ({ ...o, q: new Quaternion().setFromEuler(o.tilt) }));
  const orbiters = (lowPower ? logos.slice(0, 8) : logos).map((logo, i) => {
    const badge = document.createElement("canvas");
    badge.width = badge.height = lowPower ? 96 : 128;
    const tex = track(new CanvasTexture(badge));
    const mat = track(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    const sprite = new Sprite(mat);
    orb.add(sprite);
    const ring = i % orbitDefs.length;
    const perRing = Math.ceil(logos.length / orbitDefs.length);
    return { logo, badge, tex, mat, sprite, ring, phase: (Math.floor(i / orbitDefs.length) / perRing) * Math.PI * 2 + ring * 0.7 };
  });
  const tmp = new Vector3();

  function placeLogos(t: number) {
    for (const o of orbiters) {
      const def = orbitDefs[o.ring];
      const a = o.phase + t * def.speed;
      tmp.set(Math.cos(a) * def.radius, 0, Math.sin(a) * def.radius).applyQuaternion(def.q);
      const front = (tmp.z / def.radius + 1) / 2; // 0 = behind the orb, 1 = in front
      // Flatten depth so logos passing in front don't balloon towards the camera.
      o.sprite.position.set(tmp.x, tmp.y, tmp.z * 0.55);
      o.sprite.scale.setScalar(0.17 + 0.07 * front);
      o.mat.opacity = (0.3 + 0.7 * front) * current.opacity;
      o.sprite.renderOrder = tmp.z > 0 ? 3 : -1;
    }
  }

  // ----- Ambient particles across the viewport -----
  const ambientCount = lowPower ? 70 : 170;
  const ambientPos = new Float32Array(ambientCount * 3);
  const speeds = new Float32Array(ambientCount);
  for (let i = 0; i < ambientCount; i++) {
    ambientPos.set([(Math.random() - 0.5) * 22, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 6 - 1], i * 3);
    speeds[i] = 0.08 + Math.random() * 0.22;
  }
  const ambientGeo = track(new BufferGeometry());
  ambientGeo.setAttribute("position", new BufferAttribute(ambientPos, 3));
  const ambientMat = track(new PointsMaterial({ size: 0.06, map: dotTex, transparent: true, opacity: 0.5, depthWrite: false }));
  const ambient = new Points(ambientGeo, ambientMat);
  scene.add(ambient);

  // ----- State -----
  let variant: OrbVariant = initialVariant;
  let dark = true;
  const pointer = { x: 0, y: 0 };
  const smoothed = { x: 0, y: 0 };
  const layout = { x: 3, y: 0.3, scale: 2.6, opacity: 1 };
  const current = { ...layout };

  function applyColors() {
    const a = readColor("--orb-a", "#0ea5e9");
    const b = readColor("--orb-b", "#67e8f9");
    const c = readColor("--orb-c", "#8b5cf6");
    dark = document.documentElement.classList.contains("dark");
    const blend = dark ? AdditiveBlending : NormalBlending;

    shellMat.uniforms.uInner.value.copy(a).lerp(c, 0.35);
    shellMat.uniforms.uRim.value.copy(b);
    shellMat.uniforms.uBase.value = dark ? 0.06 : 0.1;
    shellMat.blending = blend;
    haloMat.uniforms.uInner.value.copy(a);
    haloMat.uniforms.uRim.value.copy(a).lerp(b, 0.5);
    haloMat.blending = blend;
    coreMat.color.copy(b);
    coreMat.opacity = dark ? 0.18 : 0.28;
    ringMatA.color.copy(b);
    ringMatB.color.copy(c);
    innerMat.color.copy(b);
    innerMat.blending = blend;
    ambientMat.color.copy(dark ? b : c);
    ambientMat.opacity = dark ? 0.5 : 0.35;
    glintMat.opacity = dark ? 0.5 : 0.8;
    const surface = readColor("--surface", "#191e2c");
    const ink = readColor("--ink", "#f2f4fa");
    for (const o of orbiters) {
      drawBadge(o.badge, o.logo, surface, ink, dark);
      o.tex.needsUpdate = true;
    }
    [shellMat, haloMat, innerMat].forEach((m) => (m.needsUpdate = true));
    if (still) render();
  }

  function visibleSize() {
    const h = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    return { w: h * camera.aspect, h };
  }

  function computeLayout() {
    const { w, h } = visibleSize();
    const width = canvas.clientWidth;
    if (variant === "hero") {
      if (width >= 1024) Object.assign(layout, { x: w * 0.33, y: h * 0.03, scale: Math.min(2.05, h * 0.22), opacity: 1 });
      else if (width >= 640) Object.assign(layout, { x: w * 0.34, y: h * 0.24, scale: h * 0.17, opacity: 0.8 });
      else {
        // Phones: centred in the space reserved above the hero text (see HomePage), 4rem header + 36vw down.
        const px = h / canvas.clientHeight;
        Object.assign(layout, { x: 0, y: h / 2 - (64 + width * 0.36) * px, scale: width * 0.24 * px, opacity: 0.9 });
      }
    } else {
      // Inner pages: smaller and tucked into the top-right corner so text stays readable.
      Object.assign(layout, { x: w * 0.47, y: h * 0.42, scale: h * (width >= 640 ? 0.18 : 0.13), opacity: width >= 640 ? 0.42 : 0.3 });
    }
  }

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    computeLayout();
    if (still) {
      Object.assign(current, layout);
      render();
    }
  }

  function placeOrb() {
    orb.position.set(current.x + smoothed.x * 0.35, current.y + smoothed.y * 0.25, 0);
    orb.scale.setScalar(current.scale);
    shellMat.uniforms.uOpacity.value = current.opacity;
    haloMat.uniforms.uOpacity.value = current.opacity;
    coreMat.opacity = (dark ? 0.18 : 0.28) * current.opacity;
    ringMatA.opacity = 0.45 * current.opacity;
    ringMatB.opacity = 0.3 * current.opacity;
    innerMat.opacity = 0.85 * current.opacity;
    glintMat.opacity = (dark ? 0.5 : 0.8) * current.opacity;
  }

  let elapsed = 0;

  function render() {
    placeOrb();
    placeLogos(elapsed);
    renderer.render(scene, camera);
  }

  // ----- Loop -----
  let frame = 0;
  let last = performance.now();
  let running = false;

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;
    elapsed = t;

    smoothed.x = MathUtils.lerp(smoothed.x, pointer.x, 0.05);
    smoothed.y = MathUtils.lerp(smoothed.y, pointer.y, 0.05);
    for (const key of ["x", "y", "scale", "opacity"] as const) current[key] = MathUtils.lerp(current[key], layout[key], 0.06);

    float.position.y = Math.sin(t * 0.6) * 0.06;
    float.rotation.y += dt * 0.12;
    float.rotation.x = Math.sin(t * 0.15) * 0.2 + smoothed.y * 0.15;
    float.rotation.z = smoothed.x * -0.1;
    ringA.rotation.z += dt * 0.25;
    ringB.rotation.z -= dt * 0.18;
    inner.rotation.y -= dt * 0.35;
    inner.rotation.x += dt * 0.1;
    const pulse = 1 + Math.sin(t * 1.6) * 0.025;
    core.scale.setScalar(0.62 * pulse);

    const positions = ambientGeo.attributes.position as BufferAttribute;
    for (let i = 0; i < ambientCount; i++) {
      let y = positions.getY(i) + speeds[i] * dt;
      if (y > 7) y = -7;
      positions.setY(i, y);
    }
    positions.needsUpdate = true;
    ambient.position.x = -smoothed.x * 0.4;
    ambient.position.y = -smoothed.y * 0.25;

    render();
  }

  function start() {
    if (still || running) return;
    running = true;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(frame);
  }

  const onPointer = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
  };
  const onVisibility = () => (document.hidden ? stop() : start());

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);

  applyColors();
  resize();
  Object.assign(current, layout);

  // Compile shaders off the main thread where the browser supports it, then draw the first frame.
  let disposed = false;
  const ready = renderer
    .compileAsync(scene, camera)
    .catch(() => undefined)
    .then(() => {
      if (disposed) return;
      if (still) render();
      else start();
    });

  return {
    ready,
    applyColors,
    setVariant(next: OrbVariant) {
      variant = next;
      computeLayout();
      if (still) {
        Object.assign(current, layout);
        render();
      }
    },
    dispose() {
      disposed = true;
      stop();
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}

export type OrbScene = ReturnType<typeof createOrbScene>;
