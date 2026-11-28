/**
 * The metal gimbal as a three.js scene: the meridian and the G as round
 * rods, the frame as a torus (engraved with a degree scale, or plain), the
 * axles and their collars while the rings stand parted, and the T as a
 * brushed, bevelled plate, lit by a black studio of softboxes and a rim
 * light. Each solid carries a hull in the ground's color, drawn from behind,
 * so wherever it passes in front of another it leaves a gap round itself, by
 * depth; the G's far side is drawn again over the T alone as the logo draws
 * its crossing.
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
  /** a flat line drawing: every solid in `ink`, unlit and untextured, so the hulls leave the logo's gaps and nothing else shows */
  flat?: boolean;
  ink?: string;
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
    /* a finish's roughness map is a mid gray, so the metal's roughness is twice the theme's where the map is plain; a flat look is ink alone */
    const ink = o.flat ? new THREE.MeshBasicMaterial({ color: o.ink ?? o.metal, toneMapped: false }) : null;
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
    /* a rod along the points, its ends cut square, with its hull and round hull ends */
    const rod = (pts: Vec3[], radius: number) => {
      const v = pts.map((p) => new THREE.Vector3(...p));
      const curve: ThreeModule.Curve<ThreeModule.Vector3> = v.length > 2 ? new THREE.CatmullRomCurve3(v, false, 'centripetal') : new THREE.LineCurve3(v[0], v[1]);
      const segs = Math.max(2, Math.round(v.length * 2 * detail));
      parts.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius, n(28), false), plain));
      for (const [u, sign] of [
        [0, -1],
        [1, 1],
      ]) {
        const cap = new THREE.Mesh(new THREE.CircleGeometry(radius, n(28)), plain);
        const at = curve.getPointAt(u);
        cap.position.copy(at);
        cap.lookAt(at.clone().add(curve.getTangentAt(u).multiplyScalar(sign)));
        parts.add(cap);
      }
      if (!halo) return;
      parts.add(new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius + halo, n(28), false), hull));
      for (const u of [0, 1]) {
        const end = new THREE.Mesh(new THREE.SphereGeometry(radius + halo, n(24), n(12)), hull);
        end.position.copy(curve.getPointAt(u));
        parts.add(end);
      }
    };
    rod(f.meridian, W / 2);
    rod(f.g, W / 2);
    /* the frame, its scale on the face towards the viewer, or plain */
    const frameMat = o.scale ? finish(scale, scaleBump) : plain;
    parts.add(new THREE.Mesh(new THREE.TorusGeometry(f.ringR, W / 2, n(40), n(480)), frameMat));
    if (halo) parts.add(new THREE.Mesh(new THREE.TorusGeometry(f.ringR, W / 2 + halo, n(32), n(360)), hull));
    /* the axles and their collars, which come out of the joints as the rings part */
    for (const [p, q] of f.axles) {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      if (len < 0.2) continue;
      rod([p, q], W * 0.2);
      const grow = Math.min(1, f.nest * 1.4);
      for (const [end, k] of [
        [p, 1],
        [q, -1],
      ] as [Vec3, number][]) {
        const dir = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize().multiplyScalar(k);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(W * 0.36 * grow, W * 0.36 * grow, W * 0.5 * grow, n(32)), plain);
        collar.position.set(...end).add(dir.clone().multiplyScalar(W * 0.25 * grow));
        collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        parts.add(collar);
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
    };
    /* the T keeps a material of its own, since the plate marks the stencil */
    const tMat = ink ? ink.clone() : finish(brushed, null);
    tMat.userData.own = true;
    if (tMat instanceof THREE.MeshStandardMaterial) tMat.roughness = o.satin * 2;
    plate(0, tMat);
    if (halo) {
      const tHull = hull.clone();
      tHull.userData.own = true;
      plate(halo, tHull);
    }
    /* the logo draws the G's lower arc across the stem, though the arc lies on the far side of the sphere. Over the last of the turn the G is drawn
       again over the T alone, from a hairline to its weight, with its gap opening in the stem as it grows, so the crossing forms as the logo's other
       gaps do */
    if (f.over > 0.01) {
      const onT = (mat: ThreeModule.Material) => {
        const m = mat.clone();
        Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp });
        m.userData.own = true;
        return m;
      };
      const add = (geo: ThreeModule.BufferGeometry, mat: ThreeModule.Material) => {
        const mesh = new THREE.Mesh(geo, onT(mat));
        mesh.layers.set(1);
        parts.add(mesh);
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
        add(new THREE.TubeGeometry(curve, segs, (W / 2) * f.over, n(28), false), plain);
        if (halo) add(new THREE.TubeGeometry(curve, segs, (W / 2 + halo) * f.over, n(28), false), hull);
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
