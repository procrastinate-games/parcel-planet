import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { R, LAT, STEP, ZONE, colors, signs, icons } from "../core/Constants.js";

const white = 0xfff9df,
  navy = 0x20324b,
  red = 0xff5348,
  yellow = 0xffb019,
  glass = 0x306087;
const material = new T.MeshLambertMaterial({ vertexColors: true });
const solid = new T.MeshBasicMaterial({ vertexColors: true });
const shapes = new Map();
function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
function place(p, a, lat, r = R) {
  const o = group(p);
  o.rotation.order = "YXZ";
  o.rotation.set(Math.PI / 2 - lat, a, 0);
  o.translateY(r);
  return o;
}
// Merge the static toy pieces once. Vertex colors keep every district in one draw.
function bake(p) {
  p.updateWorldMatrix(true, true);
  const inv = p.matrixWorld.clone().invert();
  const parts = [];
  p.traverse((o) => {
    if (o.userData.tint === undefined) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    g.deleteAttribute("uv");
    const c = new T.Color(o.userData.tint),
      arr = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < arr.length; i += 3) c.toArray(arr, i);
    g.setAttribute("color", new T.BufferAttribute(arr, 3));
    parts.push(g);
  });
  p.clear();
  p.add(new T.Mesh(mergeGeometries(parts), material));
}
function shape(p, g, c, x, y, z) {
  const m = new T.Mesh(g, solid);
  m.userData.tint = c;
  m.position.set(x, y, z);
  p.add(m);
  return m;
}
function box(p, c, x, y, z, w, h, d, r = 0) {
  const key = [w, h, d, r].join();
  if (!shapes.has(key))
    shapes.set(
      key,
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    );
  return shape(p, shapes.get(key), c, x, y, z);
}
const ball = new T.SphereGeometry(1, 9, 6);
function oval(p, c, x, y, z, w, h = w, d = w) {
  const o = shape(p, ball, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function tube(p, c, x, y, z, t, b, h, n = 20) {
  return shape(p, new T.CylinderGeometry(t, b, h, n), c, x, y, z);
}
function band(p, c, lat, width, r, a = 0, len = Math.PI * 2) {
  return shape(
    p,
    new T.SphereGeometry(
      r,
      Math.max(4, Math.ceil(len * 32)),
      4,
      a - len / 2 + Math.PI / 2,
      len,
      Math.PI / 2 - lat - width / 2,
      width,
    ),
    c,
    0,
    0,
    0,
  );
}
function road(p) {
  shape(p, new T.SphereGeometry(R, 120, 72), 0x92d753, 0, 0, 0);
  band(p, 0x63c654, LAT, 0.32, R + 0.015);
  band(p, 0xe39c64, LAT, 0.284, R + 0.03);
  band(p, 0xffefbf, LAT, 0.26, R + 0.05);
  band(p, 0x626e87, LAT, 0.23, R + 0.07);
  for (let i = 0; i < 72; i++)
    band(p, white, LAT, 0.012, R + 0.083, (i * STEP) / 8, 0.041);
  for (let i = 0; i < 9; i++) {
    const a = i * STEP;
    band(p, 0x495877, LAT, 0.23, R + 0.094, a, 0.41);
    for (const j of [-1, 1])
      band(p, 0xffeed3, LAT, 0.222, R + 0.102, a + j * 0.196, 0.012);
  }
  band(p, 0xffc777, 0.06, 0.24, R + 0.019);
  band(p, 0x95f6e8, -0.028, 0.14, R + 0.04);
  band(p, 0x32cddd, -0.68, 1.31, R + 0.08);
}
function tree(p, a, l, s, c) {
  const o = place(p, a, l);
  o.scale.setScalar(s);
  oval(o, 0x57ab52, 0.09, 0, 0, 0.62, 0.06, 0.46);
  tube(o, 0x8e5739, 0, 0.43, 0, 0.11, 0.15, 1, 8);
  oval(o, c, 0, 1.24, 0, 0.55, 0.88, 0.53);
  oval(o, c, -0.29, 1.02, 0, 0.37, 0.45, 0.37);
  oval(o, 0xd1ed58, -0.16, 1.72, 0.31, 0.11, 0.15, 0.06);
}
function parcel(p, x, y, z, s) {
  const o = group(p, x, y, z);
  o.scale.setScalar(s);
  box(o, 0xcf6727, 0, 0, 0, 1, 0.82, 0.86, 0.06);
  box(o, 0xf39137, 0, 0.18, 0, 1.03, 0.32, 0.91, 0.04);
  box(o, 0xffe6a3, 0, 0.01, 0, 0.19, 0.85, 0.93);
  box(o, white, 0.28, -0.095, 0.44, 0.28, 0.18, 0.018);
  return o;
}
function house(p, i) {
  const o = place(p, STEP * i, 0.874);
  const paint = colors[i],
    depot = i % 3 === 0;
  oval(o, 0x53ad50, 0.14, 0, 0.04, 1.71, 0.12, 1.24);
  box(o, 0xf7b66b, 0, 0.19, 0, 2.52, 0.47, 1.85, 0.1);
  box(o, depot ? 0xffbe38 : 0xffe9ad, 0, 0.86, 0, 2.36, 1.41, 1.61, 0.14);
  if (depot) {
    box(o, paint, 0, 1.65, 0, 2.78, 0.44, 2.08, 0.14);
    for (let j = -4; j <= 4; j++)
      box(
        o,
        j % 2 ? white : red,
        j * 0.282,
        1.27,
        0.99,
        0.289,
        0.2,
        0.64,
        0.04,
      ).rotation.x = 0.32;
    parcel(o, -1.26, 0.36, 1, 0.62);
    parcel(o, -1.38, 0.8, 1, 0.45);
  } else {
    box(o, 0xbc7052, 0.74, 2, -0.37, 0.35, 1, 0.44, 0.04);
    box(o, white, 0.74, 2.52, -0.37, 0.45, 0.14, 0.53, 0.04);
    box(o, white, 0, 1.45, 0, 1.53, 1.53, 1.59).rotation.z = 0.785;
    for (const d of [-1, 1])
      box(o, paint, 0.67 * d, 1.85, 0, 1.88, 0.32, 2.14, 0.085).rotation.z =
        -d * 0.61;
  }
  box(o, paint, 0, 0.56, 0.85, 0.6, 1.1, 0.12, 0.075);
  oval(o, yellow, 0.17, 0.58, 0.94, 0.06);
  for (const d of [-1, 1]) {
    box(o, white, d * 0.78, 0.78, 0.85, 0.56, 0.65, 0.1, 0.036);
    box(o, glass, d * 0.78, 0.78, 0.91, 0.44, 0.53, 0.05);
    box(o, white, d * 0.78, 0.78, 0.95, 0.05, 0.54, 0.04);
    box(o, paint, d * 0.78, 0.45, 0.95, 0.62, 0.11, 0.19);
  }
  box(o, white, 0, 0.08, 1.12, 0.84, 0.18, 0.54);
}
function landscape(root) {
  const chunks = [];
  let p = group(root);
  let seed = 976;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  road(p);
  bake(p);
  for (let i = 0; i < 9; i++) {
    p = group(root);
    chunks.push(p);
    house(p, i);
    for (let j = 0; j < 3; j++)
      tree(
        p,
        STEP * (i + 0.46) + j * 0.034,
        1.16 - j * 0.17,
        0.65 + rand() * 0.49,
        [0x008d67, 0x20b75d, 0x049577][j],
      );
    tree(p, STEP * (i + 0.57), 0.309, 0.53 + rand() * 0.45, 0x0ca878);
    const fence = place(p, STEP * i, 0.405);
    for (let k = -2; k <= 2; k++)
      box(fence, white, k * 0.49, 0.14, 0, 0.16, 0.51, 0.17, 0.035);
    box(fence, white, 0, 0.19, 0, 2.24, 0.13, 0.1);
    for (let k = 0; k < 16; k++) {
      const a = (i + rand()) * STEP,
        lat = 0.19 + rand() * 0.215;
      const b = place(p, a, lat);
      const s = rand() * 0.16 + 0.12;
      oval(b, rand() > 0.5 ? 0x5bbd47 : 0x33b865, 0, 0.03, 0, s * 1.35, s, s);
      if (k % 2 === 0)
        oval(b, [white, yellow, red][k % 3], 0.09, s, 0.055, 0.086);
    }
    for (let k = 0; k < 9; k++) {
      const b = place(p, (i + rand()) * STEP, -0.1 - rand() * 0.55, R + 0.095);
      oval(b, 0x95f7ee, 0, 0, 0, 0.09 + rand() * 0.32, 0.025, 0.042);
    }
    bake(p);
  }
  p = group(root);
  const light = place(p, 0.01, 1.35);
  light.scale.setScalar(0.68);
  for (let i = 0; i < 5; i++)
    tube(
      light,
      i % 2 ? red : white,
      0,
      0.27 + i * 0.54,
      0,
      0.61 - i * 0.07,
      0.68 - i * 0.07,
      0.54,
    );
  tube(light, navy, 0, 2.72, 0, 0.59, 0.56, 0.16);
  tube(light, 0xffc738, 0, 3.04, 0, 0.33, 0.33, 0.53);
  tube(light, red, 0, 3.5, 0, 0.05, 0.59, 0.45);
  oval(light, yellow, 0, 3.8, 0, 0.12);
  bake(p);
  return chunks;
}
function van(p) {
  const car = group(p);
  box(car, navy, 0, 0.43, 0, 2.32, 0.42, 1.18, 0.16);
  box(car, yellow, -0.04, 0.84, 0, 2.46, 0.86, 1.26, 0.2);
  box(car, yellow, -0.43, 1.22, 0, 1.57, 0.82, 1.28, 0.15);
  box(car, white, -0.436, 1.615, 0, 1.61, 0.19, 1.32, 0.09);
  box(car, glass, 0.67, 1.29, 0, 0.83, 0.68, 1.16, 0.145);
  box(car, yellow, 0.63, 1.636, 0, 0.97, 0.135, 1.24, 0.064);
  box(car, yellow, 1.086, 0.874, 0, 0.51, 0.44, 1.22, 0.13);
  box(car, white, 1.29, 0.54, 0, 0.24, 0.18, 1.28, 0.075);
  box(car, navy, 1.337, 0.77, 0, 0.04, 0.17, 0.6, 0.015);
  for (const d of [-1, 1]) {
    box(car, white, 1.324, 0.943, d * 0.4, 0.09, 0.19, 0.26, 0.04);
    box(car, red, -1.268, 0.8, d * 0.5, 0.08, 0.28, 0.15, 0.04);
    box(car, 0x72d4ed, 0.68, 1.316, d * 0.589, 0.5, 0.315, 0.019, 0.009);
    box(car, white, 0.77, 1.32, d * 0.607, 0.055, 0.32, 0.02).rotation.z =
      -0.42;
    box(car, navy, 0.486, 1.031, d * 0.64, 0.21, 0.057, 0.05);
    // envelope insignia
    box(car, red, -0.49, 1.072, d * 0.651, 0.88, 0.57, 0.058, 0.025);
    box(car, white, -0.49, 1.072, d * 0.692, 0.757, 0.456, 0.034);
    for (const side of [-1, 1])
      box(
        car,
        red,
        -0.49 + side * 0.176,
        1.143,
        d * 0.72,
        0.45,
        0.055,
        0.024,
      ).rotation.z = side * 0.57;
    for (const x of [-0.78, 0.83]) {
      tube(car, navy, x, 0.34, d * 0.566, 0.342, 0.342, 0.27).rotation.x =
        Math.PI / 2;
      tube(car, white, x, 0.34, d * 0.71, 0.192, 0.192, 0.048).rotation.x =
        Math.PI / 2;
      tube(car, 0xf38425, x, 0.34, d * 0.748, 0.095, 0.095, 0.041).rotation.x =
        Math.PI / 2;
    }
  }
  bake(car);
  const load = group(p);
  parcel(load, -0.41, 2.019, 0, 0.815);
  bake(load);
  return load;
}
function badge(i) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext("2d");
  for (const [color, r] of [
    ["#233657", 89],
    ["#fffdf0", 84],
    [colors[i], 74],
  ]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(96, 96, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.translate(42, 42);
  ctx.scale(4.5, 4.5);
  ctx.fillStyle = "white";
  ctx.fill(new Path2D(icons[signs[i]]));
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return new T.Sprite(
    new T.SpriteMaterial({ map: texture, depthTest: false, transparent: true }),
  );
}
export class World {
  constructor() {
    const scene = (this.scene = new T.Scene());
    const renderer = (this.renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    }));
    document.body.prepend(renderer.domElement);
    this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
    scene.add(new T.HemisphereLight(0xfffaff, 0xffddb4, 1.9));
    const sun = new T.DirectionalLight(0xfff1d3, 2.24);
    sun.position.set(-7, 12, 5);
    scene.add(sun);
    const sky = group(scene);
    for (let i = 0; i < 9; i++) {
      const c = group(
        sky,
        ((i % 3) - 1) * 10 + (i % 2 ? 3 : -2),
        11.14 + (i % 4) * 1.16,
        -6 - i * 0.2,
      );
      for (let j = 0; j < 4; j++)
        oval(
          c,
          0xffffff,
          (j - 1) * 0.84,
          0,
          0,
          1,
          [0.39, 1, 0.65, 0.36][j],
          0.64,
        );
    }
    bake(sky);
    this.planet = group(scene);
    this.chunks = landscape(group(this.planet));
    this.mark = group(this.planet);
    band(this.mark, 0x14dfbe, LAT, 0.225, R + 0.118, 0, ZONE * STEP * 2);
    for (let j = -4; j <= 4; j++)
      band(this.mark, 0xfffed9, LAT, 0.225, R + 0.13, j * 0.055, 0.022);
    bake(this.mark);
    const shadow = place(scene, 0, LAT, R + 0.14);
    tube(shadow, 0x383c53, 0, 0.001, 0, 1, 1, 0.022, 30).scale.set(
      1.38,
      1,
      0.81,
    );
    bake(shadow);
    this.van = place(scene, 0, LAT, R + 0.136);
    this.parcel = van(this.van);
    this.badges = signs.map((_, i) => {
      const o = badge(i);
      scene.add(o);
      return o;
    });
    this.resize();
    addEventListener("resize", () => this.resize());
  }
  resize() {
    const w = innerWidth,
      h = innerHeight,
      ratio = w / h;
    this.dirty = true;
    this.renderer.setPixelRatio(Math.min(1.7, devicePixelRatio));
    this.renderer.setSize(w, h);
    this.height = Math.max(10.3, 9 / ratio);
    this.width = this.height * ratio;
  }
  render(s, t) {
    const idleKey = [s.phase, s.pos, s.cargo, s.direction].join();
    if (this.idleKey === idleKey && !this.dirty && !s.rolling) return;
    this.dirty = false;
    this.idleKey = idleKey;
    const menu = s.phase === "menu",
      cover = import.meta.env.DEV && location.search === "?cover";
    const cam = this.camera,
      portrait = this.width < this.height;
    const h = cover ? 7.1 : this.height;
    const w = cover ? h * 1.6 : this.width;
    const y = cover ? 7.64 : menu ? 7.38 : 6.98;
    const x = cover ? 0.44 : 0;
    cam.position.set(x, y + (cover ? -4.3 : 1.25), 28);
    cam.lookAt(x, y, 8);
    if (cover) cam.rotateZ(-0.083);
    cam.top = h / 2;
    cam.bottom = -h / 2;
    cam.left = -w / 2;
    cam.right = w / 2;
    cam.updateProjectionMatrix();
    this.planet.rotation.y = -(cover ? 0.5 : menu ? 8.47 : s.pos) * STEP;
    this.chunks.forEach(
      (g, i) =>
        (g.visible =
          Math.cos(this.planet.rotation.y + (i + 0.35) * STEP) > -0.72),
    );
    this.mark.visible = s.phase === "play";
    this.mark.rotation.y = s.target * STEP;
    this.van.scale.setScalar(cover ? 1.52 : 1);
    this.parcel.visible = !!s.cargo || menu || cover;
    pose(this.van, s.direction, s.rolling, menu, t, cover);
    this.badges.forEach((b, i) => {
      const a = this.planet.rotation.y + i * STEP;
      const active = s.cargo === null ? i % 3 === 0 : i === s.cargo;
      b.visible = (s.phase === "play" || cover) && Math.cos(a) > 0.53;
      if (!b.visible) return;
      b.position.set(
        Math.sin(a) * 7.9,
        9.78 + (active ? Math.sin(t * 4) * 0.1 : 0),
        Math.cos(a) * 7.9,
      );
      b.scale.setScalar((active ? 1.32 : 0.92) * (portrait ? 1.28 : 1));
    });
    this.renderer.render(this.scene, cam);
  }
}

// Apply heading around the local surface normal, including while reversing.
export function pose(van, direction, rolling, menu, t, cover = false) {
  van.rotation.set(Math.PI / 2 - LAT, 0, 0, "XYZ");
  van.rotateY(
    (direction === 1 ? 0 : Math.PI) + (cover ? -0.43 : menu ? -0.29 : -0.12),
  );
  van.rotateZ(rolling ? Math.sin(30 * t) * 0.016 : 0);
  const radius = R + 0.136 + (rolling ? Math.abs(Math.sin(21 * t)) * 0.025 : 0);
  van.position.set(0, radius * Math.sin(LAT), radius * Math.cos(LAT));
}
