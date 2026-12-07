import * as THREE from "three";
import { gsap } from "gsap";
import { destinations } from "./universe-data.js";

// A single persistent world. Navigation changes the camera, never planet positions.
const SUN = new THREE.Vector3(-0.75, 0.45, 0.5).normalize();
export async function createUniverse(
  host,
  { paused: initialPaused, onPick, onHover },
) {
  const compact = () => matchMedia("(max-width: 1100px)").matches;
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "default",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 800);
  const eye = new THREE.Vector3(),
    target = new THREE.Vector3();
  const pointer = new THREE.Vector2(),
    drift = new THREE.Vector2();
  const sun = new THREE.DirectionalLight(0xfff4e6, 3.1);
  sun.position
    .copy(SUN)
    .multiplyScalar(90)
    .add(new THREE.Vector3(10, 1, -10));
  sun.target.position.set(10, 1, -10);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(compact() ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -32,
    right: 32,
    top: 32,
    bottom: -32,
    near: 1,
    far: 180,
  });
  sun.shadow.bias = -0.00007;
  sun.shadow.normalBias = 0.015;
  scene.add(sun, sun.target, new THREE.AmbientLight(0x7893af, 0.075));
  const bodies = new Map(),
    clickable = [];
  const markers = [...document.querySelectorAll("[data-planet]")];
  let paused = initialPaused,
    selected = null,
    travel = null,
    raf = 0,
    last = 0;
  let visible = true,
    lost = false,
    disposed = false,
    renderCount = 0,
    initialized = false,
    lastShadow = 0,
    width = 1,
    height = 1;
  const clock = { progress: 0 };
  const loader = new THREE.TextureLoader();
  const resources = [];
  function invalidate() {
    if (
      !raf &&
      visible &&
      !document.hidden &&
      !lost &&
      !disposed &&
      initialized
    )
      raf = requestAnimationFrame(render);
  }
  async function texture(name, color = true) {
    const tex = await loader.loadAsync(`assets/textures/${name}`);
    tex.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = Math.min(
      renderer.capabilities.getMaxAnisotropy(),
      compact() ? 2 : 8,
    );
    resources.push(tex);
    invalidate();
    return tex;
  }
  function atmosphere(radius, color, strength) {
    // Single-scattering approximation: integrate density through a spherical shell,
    // with wavelength-dependent extinction, a Rayleigh phase and planet occlusion.
    const steps = compact() ? 4 : 8;
    const material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        sunDirection: { value: SUN },
        radius: { value: radius },
        tint: { value: new THREE.Color(color) },
        strength: { value: strength },
      },
      vertexShader: `varying vec3 vLocal; varying vec3 vEye; void main(){vLocal=position; vEye=(inverse(modelMatrix)*vec4(cameraPosition,1.0)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `precision highp float;
        varying vec3 vLocal; varying vec3 vEye; uniform vec3 sunDirection; uniform float radius; uniform vec3 tint; uniform float strength;
        vec2 hit(vec3 o, vec3 d, float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c; if(h<0.0)return vec2(1e5,-1e5);h=sqrt(h);return vec2(-b-h,-b+h);}
        float density(vec3 p){return exp(-max(length(p)-radius,0.0)/(radius*.013));}
        void main(){vec3 ray=normalize(vLocal-vEye);float outer=radius*1.055;vec2 shell=hit(vEye,ray,outer);float start=max(shell.x,0.0);float end=shell.y;vec2 ground=hit(vEye,ray,radius);if(ground.x>0.0)end=min(end,ground.x);if(end<=start)discard;
        float stepSize=(end-start)/float(${steps});vec3 beta=vec3(.175,.409,1.0)*3.0/radius;float depth=0.0;vec3 sum=vec3(0.0);
        for(int i=0;i<${steps};i++){vec3 p=vEye+ray*(start+(float(i)+.5)*stepSize);float rho=density(p);depth+=rho*stepSize;vec2 blocked=hit(p,sunDirection,radius);if(blocked.x>0.0&&blocked.x<1e4)continue;float lightDistance=max(hit(p,sunDirection,outer).y,0.0);float lightDepth=0.0;
        for(int j=0;j<3;j++){lightDepth+=density(p+sunDirection*lightDistance*(float(j)+.5)/3.0)*lightDistance/3.0;}
        sum+=rho*stepSize*exp(-beta*(depth+lightDepth));}
        float mu=dot(ray,sunDirection);float phase=.0597*(1.0+mu*mu);vec3 scatter=sum*beta*phase*tint*strength;gl_FragColor=vec4(scatter,1.0);}`,
    });
    return new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.055, 64, 40),
      material,
    );
  }
  try {
    await Promise.all(
      Object.entries(destinations).map(async ([key, d]) => {
        const group = new THREE.Group();
        group.position.set(...d.position);
        const file =
          compact() && ["earth", "mars"].includes(key)
            ? `${key}-mobile.webp`
            : d.map;
        const map = await texture(file);
        const surface = new THREE.Mesh(
          new THREE.SphereGeometry(d.radius, key === "earth" ? 80 : 56, 40),
          new THREE.MeshStandardMaterial({
            map,
            roughness: key === "earth" ? 0.88 : key === "forge" ? 0.78 : 1,
            color: key === "forge" ? 0x96847a : 0xffffff,
            metalness: key === "forge" ? 0.28 : 0,
            bumpMap: key === "forge" ? map : null,
            bumpScale: key === "forge" ? 0.045 : 0,
          }),
        );
        surface.rotation.set(0.1, key === "earth" ? 2.9 : 0.8, 0.08);
        surface.castShadow = true;
        surface.receiveShadow = true;
        surface.userData.destination = key;
        group.add(surface);
        clickable.push(surface);
        let clouds;
        if (key === "earth") {
          const cloudMap = await texture("2k_earth_clouds.webp", false);
          clouds = new THREE.Mesh(
            new THREE.SphereGeometry(d.radius * 1.008, 80, 40),
            new THREE.MeshStandardMaterial({
              alphaMap: cloudMap,
              transparent: true,
              opacity: 0.8,
              depthWrite: false,
              roughness: 1,
            }),
          );
          clouds.rotation.copy(surface.rotation);
          clouds.receiveShadow = true;
          clouds.castShadow = true;
          clouds.customDepthMaterial = new THREE.MeshDepthMaterial({
            depthPacking: THREE.RGBADepthPacking,
            alphaMap: cloudMap,
            alphaTest: 0.55,
          });
          group.add(clouds, atmosphere(d.radius, "#9dc9ff", 9));
        }
        if (key === "mars") group.add(atmosphere(d.radius, "#bda28c", 2));
        if (key === "forge") {
          group.add(atmosphere(d.radius, "#c28660", 1.8));
          // Narrow concentric lanes evoke a track without becoming a literal prop.
          const lanes = new THREE.Group();
          lanes.rotation.set(-1.05, 0.18, 0.38);
          for (const [inner, outer, color] of [
            [1.45, 1.57, 0x8e5839],
            [1.61, 1.77, 0x514b47],
            [1.81, 1.85, 0xb77b52],
          ]) {
            const lane = new THREE.Mesh(
              new THREE.RingGeometry(d.radius * inner, d.radius * outer, 96),
              new THREE.MeshStandardMaterial({
                color,
                side: THREE.DoubleSide,
                roughness: 0.75,
                metalness: 0.35,
              }),
            );
            lane.castShadow = true;
            lane.receiveShadow = true;
            lane.userData.destination = key;
            lanes.add(lane);
            clickable.push(lane);
          }
          group.add(lanes);
        }
        if (key === "saturn") {
          const geometry = new THREE.RingGeometry(
            d.radius * 1.3,
            d.radius * 2.2,
            128,
          );
          const pos = geometry.attributes.position,
            uv = geometry.attributes.uv;
          for (let i = 0; i < pos.count; i++)
            uv.setXY(
              i,
              (Math.hypot(pos.getX(i), pos.getY(i)) - d.radius * 1.3) /
                (d.radius * 0.9),
              0.5,
            );
          const ringMap = await texture("2k_saturn_ring_alpha.png");
          const ring = new THREE.Mesh(
            geometry,
            new THREE.MeshStandardMaterial({
              map: ringMap,
              side: THREE.DoubleSide,
              transparent: true,
              alphaTest: 0.15,
              roughness: 1,
              depthWrite: false,
            }),
          );
          ring.rotation.set(-1.05, 0.12, -0.3);
          ring.castShadow = true;
          ring.receiveShadow = true;
          ring.userData.destination = key;
          group.add(ring);
          clickable.push(ring);
        }
        scene.add(group);
        bodies.set(key, { group, surface, clouds });
      }),
    );
  } catch (error) {
    renderer.dispose();
    resources.forEach((t) => t.dispose());
    host.replaceChildren();
    throw error;
  }

  // Seeded, neutral stars in two depth bands; no particle tunnel or screen-space twinkling.
  let seed = 34271;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (const [count, min, max, size, opacity] of [
    [700, 180, 360, 0.4, 0.65],
    [160, 75, 170, 0.13, 0.36],
  ]) {
    const points = [],
      colors = [];
    for (let i = 0; i < count; i++) {
      const az = random() * Math.PI * 2,
        z = random() * 2 - 1,
        r = min + random() * (max - min),
        a = Math.sqrt(1 - z * z);
      points.push(Math.cos(az) * a * r, z * r, Math.sin(az) * a * r);
      const c = 0.35 + random() * 0.55;
      colors.push(c * 0.9, c * 0.94, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      uniforms: {
        size: { value: size },
        opacity: { value: opacity },
        pixelRatio: { value: Math.min(devicePixelRatio, 1.5) },
      },
      vertexShader: `uniform float size;uniform float pixelRatio;varying vec3 vColor;void main(){vColor=color;vec4 p=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*p;gl_PointSize=clamp(size*1000.0/-p.z,1.0,2.0)*pixelRatio;}`,
      fragmentShader: `uniform float opacity;varying vec3 vColor;void main(){float d=length(gl_PointCoord-.5);float a=1.0-smoothstep(.05,.5,d);gl_FragColor=vec4(vColor,a*opacity);}`,
    });
    scene.add(new THREE.Points(geo, mat));
  }
  function pose(key) {
    if (!key)
      return compact()
        ? {
            eye: new THREE.Vector3(9, 2, 26),
            target: new THREE.Vector3(9, 1, -8),
          }
        : {
            eye: new THREE.Vector3(0, 2, 28),
            target: new THREE.Vector3(0, 1, 0),
          };
    const d = destinations[key],
      p = new THREE.Vector3(...d.position),
      distance = Math.max(
        d.radius * (["saturn", "forge"].includes(key) ? 6 : 4.1),
        6.5,
      );
    return compact()
      ? {
          eye: p.clone().add(new THREE.Vector3(0, 0.6, distance * 1.5)),
          target: p.clone(),
        }
      : {
          eye: p.clone().add(new THREE.Vector3(-distance * 0.3, 0.6, distance)),
          target: p.clone().add(new THREE.Vector3(-distance * 0.28, 0, 0)),
        };
  }
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, compact() ? 1.25 : 1.6));
    width = host.clientWidth;
    height = host.clientHeight;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.fov =
      compact() && width > 600 ? 32 : compact() && width < 360 ? 48 : 42;
    camera.updateProjectionMatrix();
    if (travel) travel.kill();
    travel = null;
    host.dataset.travel = "idle";
    const p = pose(selected);
    eye.copy(p.eye);
    target.copy(p.target);
    invalidate();
  }
  function move(key, { instant = false } = {}) {
    selected = key;
    const center = key
      ? new THREE.Vector3(...destinations[key].position)
      : new THREE.Vector3(10, 1, -10);
    sun.target.position.copy(center);
    sun.position.copy(center).addScaledVector(SUN, 90);
    const extent = key ? Math.max(destinations[key].radius * 2.6, 3) : 32;
    Object.assign(sun.shadow.camera, {
      left: -extent,
      right: extent,
      top: extent,
      bottom: -extent,
    });
    sun.shadow.camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
    travel?.kill();
    const end = pose(key);
    host.dataset.view = key || "overview";
    if (paused || instant) {
      eye.copy(end.eye);
      target.copy(end.target);
      host.dataset.travel = "idle";
      invalidate();
      return;
    }
    const from = eye.clone(),
      fromTarget = target.clone();
    const pullback = from
      .clone()
      .add(
        new THREE.Vector3(0, 1.5, Math.min(8, from.distanceTo(end.eye) * 0.2)),
      );
    const approach = end.eye.clone().add(new THREE.Vector3(1, 2.5, 9));
    const route = new THREE.CatmullRomCurve3(
      [from, pullback, approach, end.eye],
      false,
      "centripetal",
    );
    clock.progress = 0;
    host.dataset.travel = "moving";
    travel = gsap.to(clock, {
      progress: 1,
      duration: THREE.MathUtils.clamp(
        from.distanceTo(end.eye) * 0.045 + 1.8,
        2.3,
        3.5,
      ),
      ease: "sine.inOut",
      onUpdate() {
        route.getPoint(clock.progress, eye);
        const t = clock.progress * clock.progress * (3 - 2 * clock.progress);
        target.lerpVectors(fromTarget, end.target, t);
        invalidate();
      },
      onComplete() {
        travel = null;
        host.dataset.travel = "idle";
        invalidate();
      },
    });
  }
  const projected = new THREE.Vector3(),
    viewPoint = new THREE.Vector3();
  function positionMarkers() {
    for (const el of markers) {
      const key = el.dataset.planet,
        d = destinations[key];
      projected.set(...d.position);
      viewPoint.copy(projected).applyMatrix4(camera.matrixWorldInverse);
      projected.project(camera);
      const off =
        viewPoint.z >= 0 ||
        Math.abs(projected.x) > 0.92 ||
        Math.abs(projected.y) > 0.83 ||
        !!selected;
      el.hidden = off;
      if (off) continue;
      const radiusPx =
        ((d.radius / -viewPoint.z) * height) /
        (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      el.style.left = `${THREE.MathUtils.clamp((projected.x * 0.5 + 0.5) * width, el.offsetWidth / 2 + 8, width - el.offsetWidth / 2 - 8)}px`;
      el.style.top = `${(-projected.y * 0.5 + 0.5) * height + (compact() && (key === "moon" || (key === "forge" && width < 360)) ? -radiusPx - 50 : radiusPx + 8)}px`;
    }
  }
  function render(t) {
    raf = 0;
    const delta = Math.min((t - last) / 1000, 0.05);
    last = t;
    if (!visible || document.hidden || lost || disposed) return;
    if (!paused) {
      for (const [key, b] of bodies) {
        b.surface.rotation.y += delta * (key === "earth" ? 0.012 : 0.008);
        if (b.clouds) b.clouds.rotation.y += delta * 0.014;
      }
      drift.lerp(pointer, 1 - Math.exp(-delta * 3));
    } else drift.set(0, 0);
    camera.position.copy(eye);
    if (!paused && !travel) {
      camera.position.x += drift.x * 0.22;
      camera.position.y -= drift.y * 0.12;
    }
    camera.lookAt(target);
    camera.updateMatrixWorld();
    positionMarkers();
    if (t - lastShadow > 1500) {
      renderer.shadowMap.needsUpdate = true;
      lastShadow = t;
    }
    renderer.render(scene, camera);
    // Lightweight observability for regression tests; no writable scene globals.
    host.dataset.frames = String(++renderCount);
    host.dataset.camera = eye
      .toArray()
      .map((n) => n.toFixed(2))
      .join(",");
    if (!paused || travel) invalidate();
  }
  const raycaster = new THREE.Raycaster();
  let hovered = null;
  function hit(event) {
    const r = host.getBoundingClientRect();
    raycaster.setFromCamera(
      new THREE.Vector2(
        ((event.clientX - r.left) / r.width) * 2 - 1,
        (-(event.clientY - r.top) / r.height) * 2 + 1,
      ),
      camera,
    );
    return raycaster.intersectObjects(clickable)[0]?.object.userData
      .destination;
  }
  function pointermove(e) {
    if (e.pointerType === "touch") return;
    const r = host.getBoundingClientRect();
    pointer.set(
      (e.clientX - r.left) / r.width - 0.5,
      (e.clientY - r.top) / r.height - 0.5,
    );
    if (!travel) {
      const key = hit(e);
      if (key !== hovered) {
        hovered = key;
        host.style.cursor = key ? "pointer" : "default";
        onHover(key);
      }
    }
    invalidate();
  }
  function click(e) {
    if (!travel) {
      const key = hit(e);
      if (key) onPick(key);
    }
  }
  function leave() {
    pointer.set(0, 0);
    hovered = null;
    onHover(null);
    invalidate();
  }
  host.addEventListener("pointermove", pointermove);
  host.addEventListener("pointerleave", leave);
  host.addEventListener("click", click);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else invalidate();
  });
  observer.observe(host);
  const resized = new ResizeObserver(resize);
  resized.observe(host);
  const visibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else invalidate();
  };
  document.addEventListener("visibilitychange", visibility);
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
    host.classList.add("scene-fallback");
    document.querySelector(".planet-markers").hidden = true;
  });
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    lost = false;
    host.classList.remove("scene-fallback");
    document.querySelector(".planet-markers").hidden = false;
    invalidate();
  });
  initialized = true;
  resize();
  host.dataset.ready = "true";
  host.dataset.worldCount = String(bodies.size);
  host.dataset.view = "overview";
  document.querySelector(".planet-markers").hidden = false;
  invalidate();
  return {
    move,
    enter() {
      if (paused) return;
      travel?.kill();
      const end = eye.clone().lerp(target, 0.18);
      travel = gsap.to(eye, {
        x: end.x,
        y: end.y,
        z: end.z,
        duration: 0.48,
        ease: "power2.in",
        onUpdate: invalidate,
        onComplete() {
          travel = null;
        },
      });
      invalidate();
    },
    setPaused(value) {
      paused = value;
      if (paused) {
        travel?.progress(1);
        travel?.kill();
        travel = null;
        host.dataset.travel = "idle";
      }
      invalidate();
    },
    dispose() {
      disposed = true;
      travel?.kill();
      cancelAnimationFrame(raf);
      observer.disconnect();
      resized.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      host.removeEventListener("pointermove", pointermove);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("click", click);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
        o.customDepthMaterial?.dispose();
      });
      resources.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
