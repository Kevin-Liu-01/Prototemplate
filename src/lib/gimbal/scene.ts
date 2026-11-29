/**
 * The metal gimbal as a three.js scene: the meridian and the G as round
 * rods, the frame as a torus (engraved with a degree scale, or plain), the
 * axles and their collars while the rings stand parted, and the T as a
 * brushed, bevelled plate, lit by a black studio of softboxes and a rim
 * light. Each metal solid carries a hull in the ground's color, drawn from
 * behind, so wherever it passes in front of another it leaves a gap round
 * itself, by depth; a flat line drawing makes the same gaps on screen
 * instead (gapLines). The G's far side is drawn again over the T alone as
 * the logo draws its crossing.
 *
 * One source for the films and the live component: pnpm build:armillary-metal
 * serves this file to headless Chrome with its types stripped and reads the
 * pixels of each frame, and GimbalMetal draws it in the page. It imports
 * nothing, not even three, which the caller passes in, so it runs as written
 * in both. Every number a frame needs comes in its frame and look; the
 * numbers live under metal in scripts/build/armillary.json.
 */
import type * as ThreeModule from 'three';

type Three = typeof ThreeModule;
export type Vec3 = [number, number, number];

/** One frame of the gimbal, in three.js's axes (y up, z towards the viewer) and the logo's units. */
export type GimbalFrame = {
  meridian: Vec3[];
  g: Vec3[];
  /** the T's outline in its own plane */
  t: Vec3[];
  /** each axle's two ends, none once the rings close */
  axles: [Vec3, Vec3][];
  /** how far the rings stand parted, 0 (the logo) to 1 */
  nest: number;
  /** the frame's radius */
  ringR: number;
  /** round the target by yaw and pitch, rolled, seeing h units across at it; a field of view of 1 or under is the flat face-on view */
  cam: { yaw: number; pitch: number; roll: number; h: number; tx: number; ty: number; fov: number };
  /** the room's level, the rim light's level and the room's turn in degrees */
  light: { env: number; rim: number; turn: number };
  /** how far the G is drawn over the T, 0 to 1 */
  over: number;
};

/** The studio's softboxes and the room's own level. */
export type GimbalStudio = { room: number; top: number; side: number; low: number; slit: number; back: number; front: number };

/** One ground's finish: its color, the metal's color and finish, the light levels and the studio. */
export type GimbalLook = {
  /** a key for the studio's light, the same for every frame drawn in one look */
  theme: string;
  ground: string;
  metal: string;
  rough: number;
  satin: number;
  bump: number;
  env: number;
  rim: number;
  studio: GimbalStudio;
  /** the hull's width round each solid */
  halo: number;
  /** the frame engraved with its degree scale */
  scale: boolean;
  /** a flat line drawing: every solid in `ink`, unlit and untextured, with the logo's gaps made on screen and nothing else shown */
  flat?: boolean;
  ink?: string;
  /** in a flat look, how far behind a line, as a share of the ring's radius, another must stand for the line's gap to cut it (armillary.json
      ramp), and how far a line and the outer ring must stand apart for either to cut the other (armillary.json deep) */
  deep?: { lines: number; ring: number };
};

export type GimbalScene = {
  /** builds the frame and renders it into the renderer's canvas, with its hulls or without (the bare metal the flat logo is cut from) */
  draw(f: GimbalFrame, o: GimbalLook, hulls: boolean): void;
  dispose(): void;
};

/**
 * The scene for `renderer`, its line weight `weight` in the logo's units. `detail` scales the segments every solid is built from: 1 is the films',
 * and a live page passes less to build each frame faster.
 */
export function createGimbalScene(THREE: Three, renderer: ThreeModule.WebGLRenderer, { weight: W, detail = 1 }: { weight: number; detail?: number }): GimbalScene {
  const n = (k: number) => Math.max(3, Math.round(k * detail));
  const pm = new THREE.PMREMGenerator(renderer);
  const owned: { dispose(): void }[] = [pm];

  /* a black studio lit by softboxes: a long one overhead, a strip each side, a low bounce and a bright slit that the glint is */
  const studio = (k: GimbalStudio) => {
    const room = new THREE.Scene();
    room.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(k.room, k.room, k.room), side: THREE.BackSide })));
    const box = (w: number, h: number, x: number, y: number, z: number, v: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    box(44, 12, 0, 30, 16, k.top);
    box(5, 44, -32, 2, 12, k.side);
    box(5, 44, 32, 2, 12, k.side * 0.7);
    box(54, 6, 0, -26, 22, k.low);
    box(3, 60, 0, 0, 38, k.slit);
    box(24, 24, 0, 4, -40, k.back);
    box(30, 22, 0, 6, 44, k.front);
    const texture = pm.fromScene(room, 0.015).texture;
    room.traverse((m) => {
      const mesh = m as ThreeModule.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) (mesh.material as ThreeModule.Material).dispose();
    });
    owned.push(texture);
    return texture;
  };
  const envs: Record<string, ThreeModule.Texture> = {};

  /* the finishes, drawn on canvases: the frame's degree scale and the T's brushing */
  const canvas = (w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d') as CanvasRenderingContext2D;
    draw(x, w, h);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 8;
    owned.push(t);
    return t;
  };
  let seed = 401903688;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* the frame's scale: a tick every 5 degrees on its face, a long one every 30 */
  const ticks = (bump: boolean) =>
    canvas(4096, 256, (x, w, h) => {
      /* grey levels as texture data: the bump map white with black cuts, the roughness map mid grey with white ticks */
      x.fillStyle = bump ? 'rgb(255,255,255)' : 'rgb(128,128,128)';
      x.fillRect(0, 0, w, h);
      x.fillStyle = bump ? 'rgb(0,0,0)' : 'rgb(255,255,255)';
      for (let i = 0; i < 72; i++) {
        const long = i % 6 === 0;
        const [a, b] = long ? [0.13, 0.37] : [0.18, 0.32];
        x.fillRect((i / 72) * w - 3, (1 - b) * h, 6, (b - a) * h);
      }
    });
  const scale = ticks(false);
  const scaleBump = ticks(true);
  const brushed = canvas(512, 512, (x, w, h) => {
    x.fillStyle = 'rgb(128,128,128)';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = 100 + rand() * 60;
      x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      x.fillRect(rand() * w - 100, rand() * h, 60 + rand() * 300, 0.5 + rand());
    }
  });
  brushed.repeat.set(1 / 90, 1 / 90);

  const scene = new THREE.Scene();
  const persp = new THREE.PerspectiveCamera(30, 1, 1, 100000);
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 100000);
  const rim = new THREE.DirectionalLight(0xffffff, 0);
  rim.position.set(-160, 230, -260);
  rim.layers.enable(1);
  scene.add(rim);
  scene.add(rim.target);
  let group: ThreeModule.Group | null = null;
  const DEG = Math.PI / 180;

  /*
   * A line drawing's gaps, made on screen as the logo makes them. Every solid of a line carries the line's number. The frame is drawn twice off
   * screen: once in ink, and once as each pixel's nearest line and its depth. A pixel of a line is then left as ground wherever another line
   * stands within the gap's width of it on screen and in front of it by more than the depth the drawn globes cut by (armillary.json ramp between
   * two rods, deep where the outer ring or the T is one of them). So a ring never cuts itself, every line stays one stroke, two lines running
   * together at one depth merge, and a gap is the same width all round, with no shell to leave a nub at a crossing or bite a wedge from a stroke.
   */
  const LINE = { frame: 1, t: 2, meridian: 3, g: 4, axles: 4 };
  const size = () => renderer.getDrawingBufferSize(new THREE.Vector2());
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const onScreen = new THREE.Scene();
  onScreen.add(quad);
  const screenCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const idMats = new Map<string, ThreeModule.ShaderMaterial>();
  /*
   * A line's number and depth from the eye, its direction on screen, and how far across the stroke a pixel lies, from each solid's centre line and
   * direction (axisPoint and axisDir, in its own space; none for the T, a plate). b holds the direction's angle (10 for none) and a the offset
   * across, plus the stroke's half width in whole pixels times 4096. The G's stretch drawn over the T stands in front of everything there.
   */
  const idMat = (id: number, over: boolean, radius: number) => {
    const key = `${id}-${over}-${radius.toFixed(3)}`;
    let m = idMats.get(key);
    if (!m) {
      m = new THREE.ShaderMaterial({
        uniforms: { id: { value: id }, over: { value: over ? 1 : 0 }, radius: { value: radius }, res: { value: new THREE.Vector2(1, 1) } },
        vertexShader: `
          attribute vec3 axisPoint; attribute vec3 axisDir;
          uniform float radius; uniform vec2 res;
          varying float vDepth; varying vec2 vDir; varying float vOff; varying float vHalf;
          vec2 screen(vec4 c) { return c.xy / c.w * 0.5 * res; }
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vDepth = -mv.z;
            vec4 cp = projectionMatrix * mv;
            vec4 av = modelViewMatrix * vec4(axisPoint, 1.0);
            vec2 s0 = screen(projectionMatrix * av);
            vec2 s1 = screen(projectionMatrix * modelViewMatrix * vec4(axisPoint + axisDir, 1.0));
            vec2 t = s1 - s0;
            float n = length(t);
            vDir = dot(axisDir, axisDir) > 0.0 && n > 1e-3 ? t / n : vec2(0.0);
            vOff = dot(screen(cp) - s0, vec2(-vDir.y, vDir.x));
            vHalf = length(screen(projectionMatrix * (av + vec4(radius, 0.0, 0.0, 0.0))) - s0);
            gl_Position = cp;
          }`,
        fragmentShader: `
          uniform float id; uniform float over;
          varying float vDepth; varying vec2 vDir; varying float vOff; varying float vHalf;
          void main() {
            float ang = dot(vDir, vDir) > 0.25 ? atan(vDir.y, vDir.x) : 10.0;
            gl_FragColor = vec4(id, over > 0.5 ? -1.0e4 : vDepth, ang, clamp(vOff, -2000.0, 2000.0) + 4096.0 * floor(vHalf + 0.5));
          }`,
        side: THREE.DoubleSide,
      });
      if (id === LINE.t) Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
      if (over) Object.assign(m, { depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp });
      idMats.set(key, m);
      owned.push(m);
    }
    return m;
  };
  const gap = new THREE.ShaderMaterial({
    uniforms: {
      inkTex: { value: null },
      idTex: { value: null },
      px: { value: new THREE.Vector2() },
      reach: { value: 0 },
      deepLines: { value: 0 },
      deepRing: { value: 0 },
      ground: { value: new THREE.Color() },
      inkc: { value: new THREE.Color() },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D inkTex; uniform sampler2D idTex; uniform vec2 px; uniform float reach; uniform float deepLines; uniform float deepRing;
      uniform vec3 ground; uniform vec3 inkc;
      varying vec2 vUv;
      void main() {
        float a = clamp(distance(texture2D(inkTex, vUv).rgb, ground) / max(1e-4, distance(inkc, ground)), 0.0, 1.0);
        vec4 me = texture2D(idTex, vUv);
        /* a pixel on a line's soft edge takes the nearest line round it */
        if (me.r < 0.5) {
          for (int dy = -1; dy <= 1; dy++)
            for (int dx = -1; dx <= 1; dx++) {
              vec4 n = texture2D(idTex, vUv + vec2(float(dx), float(dy)) * px);
              if (n.r > 0.5 && (me.r < 0.5 || n.g < me.g)) me = n;
            }
        }
        float cut = 0.0;
        if (a > 0.0 && me.r > 0.5) {
          if (me.b > 9.0) {
            /* the T: any line within the gap's width that stands in front by the depth rule cuts the pixel */
            for (int i = 0; i < 32; i++) {
              float t = float(i) * 6.2831853 / 32.0;
              vec2 d = vec2(cos(t), sin(t)) * px * reach;
              for (int k = 1; k <= 6; k++) {
                vec4 other = texture2D(idTex, vUv + d * float(k) / 6.0);
                if (other.r > 0.5 && abs(other.r - me.r) > 0.5) {
                  float deep = (other.r < 2.5 || me.r < 2.5) ? deepRing : deepLines;
                  if (other.g < me.g - deep) cut = 1.0;
                }
              }
            }
          } else {
            /* a stroke is cut square: a pixel goes where the stroke's own cross-section within the gap's width along it meets a line standing in
               front, so the gap runs straight across the stroke at one width, however the lines cross */
            vec2 along = vec2(cos(me.b), sin(me.b));
            vec2 across = vec2(-along.y, along.x);
            float halfW = floor((me.a + 2048.0) / 4096.0);
            float off = me.a - 4096.0 * halfW;
            for (int i = 0; i <= 16; i++) {
              float s = reach * (float(i) / 8.0 - 1.0);
              for (int j = 0; j <= 10; j++) {
                float w = halfW * (float(j) / 5.0 - 1.0) * 0.98 - off;
                vec4 other = texture2D(idTex, vUv + (along * s + across * w) * px);
                if (other.r > 0.5 && abs(other.r - me.r) > 0.5) {
                  float deep = (other.r < 2.5 || me.r < 2.5) ? deepRing : deepLines;
                  if (other.g < me.g - deep) cut = 1.0;
                }
              }
            }
          }
        }
        gl_FragColor = vec4(mix(ground, inkc, a * (1.0 - cut)), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  owned.push(quad.geometry, gap);
  const targets: Record<string, ThreeModule.WebGLRenderTarget> = {};
  const offscreen = (key: string, w: number, h: number, opts: ThreeModule.RenderTargetOptions) => {
    let t = targets[key];
    if (!t || t.width !== w || t.height !== h) {
      t?.dispose();
      t = new THREE.WebGLRenderTarget(w, h, opts);
      targets[key] = t;
    }
    return t;
  };
  owned.push({ dispose: () => Object.values(targets).forEach((t) => t.dispose()) });
  /* the frame in ink and as lines and depths, then laid on the canvas with its gaps; `reach` is the gap's width in pixels, and `apart` turns a depth
     share into units */
  const gapLines = (parts: ThreeModule.Group, cam: ThreeModule.Camera, o: GimbalLook, reach: number, apart: number) => {
    const { x: w, y: h } = size();
    /* half floats, so the ground's dark linear value is kept exactly and the drawing's ground matches the gaps' */
    const inkT = offscreen('ink', w, h, { samples: 4, type: THREE.HalfFloatType, depthBuffer: true, stencilBuffer: true });
    const idT = offscreen('id', w, h, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, stencilBuffer: true });
    renderer.setRenderTarget(inkT);
    cam.layers.set(0);
    renderer.render(scene, cam);
    const swapped: [ThreeModule.Mesh, ThreeModule.Material | ThreeModule.Material[]][] = [];
    parts.traverse((m) => {
      const mesh = m as ThreeModule.Mesh;
      if (!mesh.isMesh || !mesh.userData.line) return;
      swapped.push([mesh, mesh.material]);
      const mat = idMat(mesh.userData.line, !!mesh.userData.over, mesh.userData.radius ?? 0);
      mat.uniforms.res.value.set(w, h);
      mesh.material = mat;
    });
    const ground = scene.background;
    const was = { color: renderer.getClearColor(new THREE.Color()), alpha: renderer.getClearAlpha() };
    scene.background = null;
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(idT);
    renderer.render(scene, cam);
    renderer.autoClear = false;
    cam.layers.set(1);
    renderer.render(scene, cam);
    renderer.autoClear = true;
    cam.layers.set(0);
    for (const [mesh, mat] of swapped) mesh.material = mat;
    scene.background = ground;
    renderer.setClearColor(was.color, was.alpha);
    const u = gap.uniforms;
    Object.assign(u.inkTex, { value: inkT.texture });
    Object.assign(u.idTex, { value: idT.texture });
    u.px.value.set(1 / w, 1 / h);
    Object.assign(u.reach, { value: reach });
    /* depths are taken at the nearer surface of each line, so the share of the ring's radius is measured from one line's far side and its gap,
       a line and a gap behind its nearer surface, to the other's nearer surface */
    Object.assign(u.deepLines, { value: (o.deep?.lines ?? 0) * apart + W + o.halo });
    Object.assign(u.deepRing, { value: (o.deep?.ring ?? 0) * apart + W + o.halo });
    u.ground.value.set(o.ground);
    u.inkc.value.set(o.ink ?? o.metal);
    quad.material = gap;
    renderer.setRenderTarget(null);
    renderer.render(onScreen, screenCam);
  };


  const clear = () => {
    if (!group) return;
    group.traverse((m) => {
      const mesh = m as ThreeModule.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as ThreeModule.Material | undefined;
      if (mat && mat.userData.own) mat.dispose();
    });
    scene.remove(group);
    group = null;
  };

  const draw = (f: GimbalFrame, o: GimbalLook, hulls: boolean) => {
    envs[o.theme] ??= studio(o.studio);
    scene.background = new THREE.Color(o.ground);
    scene.environment = envs[o.theme];
    /* the light's levels run on a curve, so it rises out of the dark and dies back into it evenly to the eye */
    scene.environmentIntensity = Math.max(0, f.light.env) ** 2.2 * o.env;
    scene.environmentRotation.set(0, f.light.turn * DEG, 0);
    rim.intensity = Math.max(0, f.light.rim) ** 2.2 * o.rim;
    clear();
    const parts = new THREE.Group();
    group = parts;
    scene.add(parts);
    /* a finish's roughness map is a mid gray, so the metal's roughness is twice the theme's where the map is plain; a flat look is ink alone, on
       both sides, so no seam between a rod and its end shows the ground through */
    const ink = o.flat ? new THREE.MeshBasicMaterial({ color: o.ink ?? o.metal, toneMapped: false, side: THREE.DoubleSide }) : null;
    if (ink) ink.userData.own = true;
    const finish = (map: ThreeModule.Texture | null, bump: ThreeModule.Texture | null): ThreeModule.Material => {
      if (ink) return ink;
      const m = new THREE.MeshStandardMaterial({ color: o.metal, metalness: 1, roughness: o.rough * 2, roughnessMap: map, bumpMap: bump, bumpScale: o.bump });
      m.userData.own = true;
      return m;
    };
    const plain = finish(null, null);
    if (plain instanceof THREE.MeshStandardMaterial) plain.roughness = o.rough;
    const hull = new THREE.MeshBasicMaterial({ color: o.ground, side: THREE.BackSide, toneMapped: false });
    hull.userData.own = true;
    const halo = hulls ? o.halo : 0;
    /* a line drawing with its gaps: each solid carries its line's number, and the gaps are made on screen (gapLines below), never by hulls */
    const lines = !!ink && !!halo;
    const shell = lines ? 0 : halo;
    /* a solid's line number and stroke radius, and its centre line and direction at each vertex, in its own space (axis), for the gaps */
    const tag = <O extends ThreeModule.Mesh>(mesh: O, id: number, radius = 0, axis?: (p: ThreeModule.Vector3, k: number) => [ThreeModule.Vector3, ThreeModule.Vector3]) => {
      mesh.userData.line = id;
      mesh.userData.radius = radius;
      if (lines && axis) {
        const pos = mesh.geometry.getAttribute('position');
        const at = new Float32Array(pos.count * 3);
        const dir = new Float32Array(pos.count * 3);
        const p = new THREE.Vector3();
        for (let k = 0; k < pos.count; k++) {
          const [a, d] = axis(p.fromBufferAttribute(pos, k), k);
          a.toArray(at, k * 3);
          d.toArray(dir, k * 3);
        }
        mesh.geometry.setAttribute('axisPoint', new THREE.BufferAttribute(at, 3));
        mesh.geometry.setAttribute('axisDir', new THREE.BufferAttribute(dir, 3));
      }
      return mesh;
    };
    /* a tube's vertices run ring by ring along its path, radial + 1 to a ring */
    const tubeAxis = (geo: ThreeModule.TubeGeometry, curve: ThreeModule.Curve<ThreeModule.Vector3>) => {
      const { tubularSegments, radialSegments } = geo.parameters;
      return (_: ThreeModule.Vector3, k: number): [ThreeModule.Vector3, ThreeModule.Vector3] => {
        const i = Math.floor(k / (radialSegments + 1));
        return [curve.getPointAt(i / tubularSegments), geo.tangents[i].clone()];
      };
    };
    /* a rod along the points, its ends cut square, with its hull and round hull ends */
    const rod = (pts: Vec3[], radius: number, id: number) => {
      const v = pts.map((p) => new THREE.Vector3(...p));
      const curve: ThreeModule.Curve<ThreeModule.Vector3> = v.length > 2 ? new THREE.CatmullRomCurve3(v, false, 'centripetal') : new THREE.LineCurve3(v[0], v[1]);
      const segs = Math.max(2, Math.round(v.length * 2 * detail));
      const tube = new THREE.TubeGeometry(curve, segs, radius, n(28), false);
      parts.add(tag(new THREE.Mesh(tube, plain), id, radius, tubeAxis(tube, curve)));
      for (const [u, sign] of [
        [0, -1],
        [1, 1],
      ]) {
        const cap = new THREE.Mesh(new THREE.CircleGeometry(radius, n(28)), plain);
        const at = curve.getPointAt(u);
        cap.position.copy(at);
        cap.lookAt(at.clone().add(curve.getTangentAt(u).multiplyScalar(sign)));
        /* a cap lies flat across its end, facing out along the rod: in its own space the centre is its middle and the direction its normal */
        parts.add(tag(cap, id, radius, () => [new THREE.Vector3(), new THREE.Vector3(0, 0, 1)]));
      }
      if (!shell) return;
      parts.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius + shell, n(28), false), hull));
      for (const u of [0, 1]) {
        const end = new THREE.Mesh(new THREE.SphereGeometry(radius + shell, n(24), n(12)), hull);
        end.position.copy(curve.getPointAt(u));
        parts.add(end);
      }
    };
    rod(f.meridian, W / 2, LINE.meridian);
    rod(f.g, W / 2, LINE.g);
    /* the frame, its scale on the face towards the viewer, or plain */
    const frameMat = o.scale ? finish(scale, scaleBump) : plain;
    /* the frame's centre line is its ring, round the z axis */
    parts.add(
      tag(new THREE.Mesh(new THREE.TorusGeometry(f.ringR, W / 2, n(40), n(480)), frameMat), LINE.frame, W / 2, (p) => {
        const r = Math.hypot(p.x, p.y) || 1;
        return [new THREE.Vector3((p.x / r) * f.ringR, (p.y / r) * f.ringR, 0), new THREE.Vector3(-p.y / r, p.x / r, 0)];
      }),
    );
    if (shell) parts.add(new THREE.Mesh(new THREE.TorusGeometry(f.ringR, W / 2 + shell, n(32), n(360)), hull));
    /* the axles and their collars, which come out of the joints as the rings part */
    let axle = LINE.axles;
    for (const [p, q] of f.axles) {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      if (len < 0.2) continue;
      axle += 1;
      rod([p, q], W * 0.2, axle);
      const grow = Math.min(1, f.nest * 1.4);
      for (const [end, k] of [
        [p, 1],
        [q, -1],
      ] as [Vec3, number][]) {
        const dir = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize().multiplyScalar(k);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.36 * grow, W * 0.36 * grow, W * 0.5 * grow, n(32)), plain);
        collar.position.set(...end).add(dir.clone().multiplyScalar(W * 0.25 * grow));
        collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        parts.add(tag(collar, axle, W * 0.36 * grow, (p) => [new THREE.Vector3(0, p.y, 0), new THREE.Vector3(0, 1, 0)]));
      }
    }
    /* the T as a brushed plate its weight deep, bevelled inside its outline */
    const shape = new THREE.Shape(f.t.map((p) => new THREE.Vector2(p[0], p[1])));
    const bev = 1.6;
    /* the T and its hull are drawn after the rest and mark the stencil where they show, for the G drawn over them below */
    const plate = (grow: number, mat: ThreeModule.Material) => {
      const g = new THREE.ExtrudeGeometry(shape, {
        depth: W - 2 * bev,
        bevelEnabled: true,
        bevelThickness: bev + grow,
        bevelSize: bev + grow,
        bevelOffset: -bev,
        bevelSegments: n(5),
        curveSegments: n(24),
      });
      g.translate(0, 0, -(W - 2 * bev) / 2);
      Object.assign(mat, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
      const mesh = new THREE.Mesh(g, mat);
      mesh.renderOrder = 1;
      parts.add(mesh);
      return mesh;
    };
    /* the T keeps a material of its own, since the plate marks the stencil */
    const tMat = ink ? ink.clone() : finish(brushed, null);
    tMat.userData.own = true;
    if (tMat instanceof THREE.MeshStandardMaterial) tMat.roughness = o.satin * 2;
    tag(plate(0, tMat), LINE.t);
    if (shell) {
      const tHull = hull.clone();
      tHull.userData.own = true;
      plate(shell, tHull);
    }
    /* the logo draws the G's lower arc across the stem, though the arc lies on the far side of the sphere. Over the last of the turn the G is drawn
       again over the T alone, from a hairline to its weight, with its gap opening in the stem as it grows, so the crossing forms as the logo's other
       gaps do; in a line drawing it stands in front of the T on screen, so the gaps open round it there */
    if (f.over > 0.01) {
      const onT = (mat: ThreeModule.Material) => {
        const m = mat.clone();
        Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp });
        m.userData.own = true;
        return m;
      };
      const add = (geo: ThreeModule.TubeGeometry, mat: ThreeModule.Material, curve: ThreeModule.Curve<ThreeModule.Vector3>) => {
        const mesh = new THREE.Mesh(geo, onT(mat));
        mesh.layers.set(1);
        mesh.userData.over = true;
        parts.add(tag(mesh, LINE.g, geo.parameters.radius, tubeAxis(geo, curve)));
      };
      /* only the stretches of the G on the far side of the sphere, so its end at the bar's node stays as it is */
      const runs: ThreeModule.Vector3[][] = [[]];
      for (const p of f.g) {
        if (p[2] < -2 * W) runs[runs.length - 1].push(new THREE.Vector3(...p));
        else if (runs[runs.length - 1].length) runs.push([]);
      }
      for (const run of runs.filter((r) => r.length > 2)) {
        const curve = new THREE.CatmullRomCurve3(run, false, 'centripetal');
        const segs = Math.max(2, Math.round(run.length * 2 * detail));
        add(new THREE.TubeGeometry(curve, segs, (W / 2) * f.over, n(28), false), plain, curve);
        if (shell) add(new THREE.TubeGeometry(curve, segs, (W / 2 + shell) * f.over, n(28), false), hull, curve);
      }
    }

    /* the camera: round the target by yaw and pitch, rolled, seeing h units across at the target; face on and with no field of view it is the flat view */
    const c = f.cam;
    const target = new THREE.Vector3(c.tx, c.ty, 0);
    const dirc = new THREE.Vector3(Math.sin(c.yaw * DEG) * Math.cos(c.pitch * DEG), Math.sin(c.pitch * DEG), Math.cos(c.yaw * DEG) * Math.cos(c.pitch * DEG));
    let cam: ThreeModule.Camera;
    if (c.fov <= 1) {
      Object.assign(ortho, { left: -c.h / 2, right: c.h / 2, top: c.h / 2, bottom: -c.h / 2, near: 1, far: 6000 });
      ortho.position.copy(target).addScaledVector(dirc, 3000);
      ortho.updateProjectionMatrix();
      cam = ortho;
    } else {
      const dist = c.h / 2 / Math.tan((c.fov * DEG) / 2);
      Object.assign(persp, { fov: c.fov, near: Math.max(1, dist - 400), far: dist + 400 });
      persp.position.copy(target).addScaledVector(dirc, dist);
      persp.updateProjectionMatrix();
      cam = persp;
    }
    cam.up.set(Math.sin(c.roll * DEG), Math.cos(c.roll * DEG), 0);
    cam.lookAt(target);
    cam.layers.set(0);
    if (lines) {
      gapLines(parts, cam, o, (o.halo * size().y) / c.h, f.ringR);
      return;
    }
    renderer.render(scene, cam);
    if (f.over > 0.01) {
      const ground = scene.background;
      renderer.autoClear = false;
      renderer.clearDepth();
      scene.background = null;
      cam.layers.set(1);
      renderer.render(scene, cam);
      scene.background = ground;
      renderer.autoClear = true;
      cam.layers.set(0);
    }
  };

  return {
    draw,
    dispose() {
      clear();
      for (const o of owned) o.dispose();
      owned.length = 0;
    },
  };
}
