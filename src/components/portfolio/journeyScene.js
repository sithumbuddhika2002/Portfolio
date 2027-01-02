import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { journeyMaterials, createLake } from './journeyMaterials.js';
import { forest } from './forest.js';
import { accessTower, horizonCampus } from './projectBuildings.js';
import { createLandmarks } from './tourLandmarks.js';
export function createJourney(canvas, titles) {
  const compact = canvas.clientWidth < 800 || matchMedia('(pointer: coarse)').matches;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(49, 1, 0.06, 350),
    r = new T.WebGLRenderer({ canvas, antialias: !compact });
  let seed = 90,
    R = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    sin = Math.sin,
    cos = Math.cos,
    pi = Math.PI;
  const mats = {},
    trees = forest(R, compact);
  let world = new T.Group(),
    target = scene;
  function obj(g, c, x, y, z, w, h, d, parent = world) {
    let mat = (mats[c] ??=
      typeof c === 'string'
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({ color: c, flatShading: true }));
    let a = new T.Mesh(g, mat);
    a.position.set(x, y, z);
    a.scale.set(w, h, d);
    parent.add(a);
    return a;
  }
  const cube = new T.BoxGeometry(),
    rock = new T.DodecahedronGeometry(1, compact ? 0 : 1),
    cone = new T.ConeGeometry(1, 1, 8),
    ball = new T.SphereGeometry(1, 12, 10),
    box = (...a) => obj(cube, ...a),
    light = '#ffdc8d',
    dark = 0x17182b,
    cream = 0xffe5bb,
    glass = 0x294264;
  const vertices = rock.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      y = vertices.getY(i),
      z = vertices.getZ(i);
    const variation = 1 + 0.095 * sin(7 * x + 5 * z) * cos(8 * y - 3 * x);
    vertices.setXYZ(i, x * variation, y * variation, z * variation);
  }
  function sign(str, x, y, z, w, h, p = world) {
    let c = document.createElement('canvas');
    c.width = 1024;
    c.height = 192;
    let a = c.getContext('2d');
    a.fillStyle = '#14162a';
    a.fillRect(0, 0, 1024, 192);
    a.fillStyle = '#ffe4a5';
    a.font = 'bold 121px Arial';
    a.textAlign = 'center';
    a.fillText(str, 512, 140, 940);
    let tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    let mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex }));
    mesh.position.set(x, y, z);
    (p === world ? target : p).add(mesh);
  }
  const gc = document.createElement('canvas');
  gc.width = gc.height = 64;
  const ctx = gc.getContext('2d'),
    grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, '#fffbd1');
  grad.addColorStop(0.18, '#ffa32d88');
  grad.addColorStop(1, '#ff892000');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const glow = new T.SpriteMaterial({
    map: new T.CanvasTexture(gc),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });

  scene.fog = new T.FogExp2(0x7977a9, compact ? 0.016 : 0.012);
  scene.add(new T.HemisphereLight(0xffeaff, 0x6566ad, 1.17));
  const sun = new T.DirectionalLight(0xffbf87, 2.75);
  sun.position.set(-13, 11, -7);
  scene.add(sun);
  const rim = new T.DirectionalLight(0x879cff, 1.35);
  rim.position.set(6, 6, 4);
  scene.add(rim);
  const skyTex = new T.TextureLoader().load('/project-valley.png');
  skyTex.colorSpace = T.SRGBColorSpace;
  const sky = new T.Mesh(new T.PlaneGeometry(515, 206), new T.MeshBasicMaterial({ map: skyTex, fog: false }));
  scene.add(sky);
  const { detail, materialFor } = journeyMaterials(skyTex);
  const lake = createLake(detail, compact);
  if (compact || !r.extensions.has('EXT_color_buffer_float'))
    lake.getRenderTarget().texture.type = T.UnsignedByteType;
  const water = lake.material;
  scene.add(lake);
  const haloPlane = new T.PlaneGeometry();
  const halo = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { spriteMap: { value: glow.map } },
    vertexShader: `
      varying vec2 vUv;
      void main(){
        vUv=uv;
        vec4 center=modelViewMatrix*instanceMatrix[3];
        center.xy+=position.xy*instanceMatrix[0].x;
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D spriteMap;
      void main(){
        gl_FragColor=texture2D(spriteMap,vUv);
        gl_FragColor.a*=.68;
        #include <colorspace_fragment>
      }`,
  });
  glow.fog = false;
  glow.opacity = 0.68;
  function flare(x, y, z, s, p = target) {
    let a = new T.Sprite(glow);
    a.position.set(x, y, z);
    a.scale.setScalar(s);
    p.add(a);
    return a;
  }
  function lamp(x, y, z, h = 1) {
    box(dark, x, y + h * 0.5, z, 0.08, h, 0.08);
    box(light, x, y + h, z, 0.17, 0.26, 0.17);
    box(dark, x, y + h + 0.15, z, 0.23, 0.06, 0.23);
    flare(x, y + h, z + 0.11, 1.65);
  }
  function line(x, y, z, X, Y, Z, w, c = dark, p = world) {
    let v = new T.Vector3(X - x, Y - y, Z - z),
      a = box(c, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, w, v.length(), w, p);
    a.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    return a;
  }
  function pine(...args) {
    trees.plant(world, ...args);
  }
  const stone = [0x304052, 0x343547, 0x485265, 0x232c40],
    green = [0x254535, 0x324d38, 0x40563a];
  function cliff(x, y, z, w, h, d) {
    let a = obj(rock, stone[Math.floor(R() * 4)], x, y, z, w, h, d);
    a.rotation.set(R() * 0.33, R() * 3, 0.32 - R() * 0.64);
  }
  function landscape() {
    for (let side of [-1, 1])
      for (let j = 0; j < 34; j++) {
        let z = 20 - j * 1.25,
          x = side * ((side < 0 ? 14 : 28) + 4 * sin(z * 0.11) + R() * 3),
          y = 3 + 2 * cos(z * 0.12) + R() * 2;
        cliff(x, y - 9, z, 7, 10, 7);
        obj(rock, green[j % 3], x, y - 0.6, z, 6, 2.3, 5);
        for (let l = 0; l < 2; l++) pine(x + R() * 6 - 3, y + 0.4, z + R() * 3, 2 + R() * 6);
        if (j % 4 === 0) {
          const a = x - side * 4,
            floorY = y + 1.2;
          box(0x593a31, a, floorY - 0.6, z, 1.7, 2.4, 1.25);
          obj(cone, dark, a, floorY + 0.94, z, 1.58, 0.82, 1.58).rotation.y = Math.PI / 4;
          for (const offset of [-0.36, 0.36]) {
            box(light, a + offset, floorY + 0.08, z + 0.64, 0.44, 0.48, 0.02);
            box(light, a - side * 0.86, floorY + 0.08, z + offset, 0.02, 0.48, 0.37);
          }
          flare(a, floorY + 0.08, z + 0.68, 1.7);
        }
      }
    for (let j = 0; j < 42; j++) {
      let z = 20 - j,
        x = -7 + 1.75 * sin((z * pi) / 21),
        y = 1.4 + 0.77 * sin((z * pi) / 21);
      cliff(x - 3, y - 4.6, z, 4.4, 5, 4);
      box(0x77513c, x, y, z, 2.2, 0.16, 1.08).rotation.y = 0.23 * cos((z * pi) / 21);
      box(dark, x + 0.85, (y - 2) / 2, z, 0.13, y + 2, 0.13);
      if (j % 3 === 0) lamp(x + 0.83, y, z, 0.84);
      if (j % 2 === 0) pine(x - 2, y - 0.8, z, 2 + R() * 3);
    }
  }
  // Bake soft contact shading into the plaza instead of rendering another shadow pass.
  const paving = document.createElement('canvas');
  paving.width = 512;
  paving.height = 340;
  const paint = paving.getContext('2d');
  paint.fillStyle = '#675a57';
  paint.fillRect(0, 0, 512, 340);
  paint.strokeStyle = '#45393c';
  for (let x = 0; x < 512; x += 32) for (let y = 0; y < 340; y += 24) paint.strokeRect(x, y, 32, 24);
  paint.filter = 'blur(22px)';
  paint.fillStyle = '#0b0d20e6';
  paint.fillRect(61, 60, 395, 187);
  paint.fillRect(0, 45, 60, 263);
  paint.fillRect(454, 45, 60, 263);
  paint.filter = 'none';
  for (let j = 0; j < 12; j += 3) {
    const x = ((1.75 + j) * 512) / 15;
    const pool = paint.createRadialGradient(x, 335, 0, x, 335, 51);
    pool.addColorStop(0, '#ffe4ac');
    pool.addColorStop(0.34, '#ffad5699');
    pool.addColorStop(1, '#ffa13a00');
    paint.fillStyle = pool;
    paint.fillRect(x - 51, 284, 102, 56);
  }
  const pavement = new T.CanvasTexture(paving);
  pavement.colorSpace = T.SRGBColorSpace;
  const plaza = new T.PlaneGeometry(15, 10);
  const pavementMaterial = new T.MeshLambertMaterial({
    map: pavement,
    emissiveMap: pavement,
    emissive: 0x996733,
  });
  function deck(z) {
    box(0x514544, 11, 0.57, z, 15, 0.85, 10);
    const ground = new T.Mesh(plaza, pavementMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(11, 1, z);
    target.add(ground);
    for (let j = 0; j < 86; j++) {
      let t = R() * pi * 2,
        v = R() * 1.5,
        x = 11 + 7.9 * cos(t),
        a = z + 5.1 * sin(t);
      cliff(x, -1.6, a, 1.4 + v, 1.6 + R() * 0.89, 1.25 + v);
      if (j % 3 === 0) obj(rock, green[j % 3], x, 0.1, a, 0.79, 0.48, 0.8);
    }
    for (let j = 0; j < 21; j++) pine(3 + R() * 16, 0.6, z - 4 - R() * 2, 2 + R() * 5);
    for (let a of [4, 17.7])
      for (let j = 0; j < 6; j++) pine(a + R() - 0.5, 0.75, z + j * 0.83, 1.8 + R() * 2.4);
    for (let j = 0; j < 12; j++) {
      let x = 5.25 + j;
      box(0x846452, x, 1, z + 4.7, 0.95, 0.07, 0.52);
      if (j % 3 === 0) lamp(x, 1, z + 4.85, 0.54);
    }
  }

  const amber = ['#ffcf85', '#ffab54', '#ffe0a7', '#ffd794'];
  function floor(x, y, z, n, wood = 0x734c32) {
    let w = n * 1.2;
    box(wood, x, y + 0.95, z, w, 1.93, 3.2);
    box(0xecc7aa, x, y + 1.99, z, w + 0.9, 0.18, 4.25);
    box(dark, x, y + 2.12, z, w + 0.96, 0.09, 4.28);
    box('#ffc172', x, y + 1.87, z + 1.99, w + 0.46, 0.04, 0.025);
    for (let j = 0; j < n; j++) {
      let u = x - w * 0.5 + 0.6 + j * 1.2;
      box(j % 5 === 2 ? glass : amber[j % 4], u, y + 1, z + 1.607, 1.12, 1.67, 0.03);
      box(dark, u, y + 1.64, z + 1.64, 1.16, 0.04, 0.05);
      box(dark, u + 0.57, y + 1, z + 1.65, 0.06, 1.83, 0.12);
      for (let l = 0; l < 3; l++) box(wood, u - 0.53 + l * 0.045, y + 0.99, z + 1.66, 0.018, 1.78, 0.06);
      box(0x624334, u, y + 0.27, z + 1.68, 0.98, 0.28, 0.07);
      if (j % 3 === 0) {
        box(dark, u, y + 1.54, z + 1.69, 0.02, 0.62, 0.03);
        obj(cone, 0x925326, u, y + 1.32, z + 1.7, 0.19, 0.22, 0.16);
        flare(u, y + 1.2, z + 1.83, 1.85);
      }
    }
    for (let j = 0; j < 6; j++)
      box(amber[j % 4], x - w / 2 - 0.01, y + 1, z - 1.25 + j * 0.5, 0.035, 1.68, 0.43);
  }
  function rail(x, y, z, w) {
    for (let j = 0; j <= w; j++) box(dark, x - w / 2 + j, y + 0.36, z, 0.032, 0.71, 0.032);
    for (let h of [0.24, 0.44, 0.7]) box(dark, x, y + h, z, w, 0.032, 0.036);
  }
  const car = new T.Group();
  scene.add(car);
  function round(c, y, w, h, d) {
    obj(new RoundedBoxGeometry(w, h, d, 4, 0.19), c, 0, y, 0, 1, 1, 1, car);
  }
  round(dark, -1.05, 2.55, 0.24, 2.23);
  round(0xffae3e, -0.61, 2.64, 0.83, 2.3);
  round(dark, 0.38, 2.61, 1.38, 2.27);
  round(0xffb135, 1.08, 2.7, 0.24, 2.34);
  round(dark, 1.21, 2.44, 0.11, 2.08);
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 320;
  let pen = cv.getContext('2d'),
    fade = pen.createLinearGradient(0, 0, 0, 320);
  ['#6c4839', '#feb655', '#ffdc8a', '#f09e37', '#804025'].forEach((c, i) => fade.addColorStop(i / 4, c));
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 256, 320);
  pen.fillStyle = '#743e24';
  pen.fillRect(44, 218, 175, 100);
  pen.fillRect(0, 246, 256, 15);
  pen.fillStyle = '#fff9dc48';
  for (let i of [0, 84, 107]) {
    pen.beginPath();
    pen.moveTo(i + 144, 0);
    pen.lineTo(i + 161, 0);
    pen.lineTo(i - 12, 320);
    pen.lineTo(i - 30, 320);
    pen.fill();
  }
  let glassTex = new T.CanvasTexture(cv);
  glassTex.colorSpace = T.SRGBColorSpace;
  const pane = new T.MeshBasicMaterial({ map: glassTex, side: T.DoubleSide });
  for (let a of [-1, 1]) {
    for (let b of [-1, 1]) {
      let f = new T.Mesh(new RoundedBoxGeometry(1.06, 1.01, 0.055, 3, 0.024), pane);
      f.position.set(0.59 * a, 0.36, 1.134 * b);
      car.add(f);
      let s = new T.Mesh(new RoundedBoxGeometry(0.055, 1.01, 0.91, 3, 0.025), pane);
      s.position.set(1.301 * a, 0.36, 0.5 * b);
      car.add(s);
      obj(ball, dark, a * 0.91, -0.63, b * 1.132, 0.174, 0.174, 0.1, car);
      obj(ball, '#fff6c9', a * 0.91, -0.63, b * 1.19, 0.126, 0.126, 0.07, car);
      flare(a * 0.91, -0.63, b * 1.24, 0.9, car);
      box(0xffb437, a * 0.59, 0.84, b * 1.175, 1.01, 0.03, 0.03, car);
    }
    box(dark, a * 1.32, -0.62, 0, 0.038, 0.78, 0.037, car);
    box(dark, a * 0.29, 2.45, 0, 0.18, 0.1, 1.44, car);
    for (let b of [-1, 1]) {
      obj(ball, dark, a * 0.29, 2.53, b * 0.53, 0.105, 0.18, 0.18, car);
      obj(ball, 0xffad45, a * 0.29 - 0.07, 2.53, b * 0.53, 0.074, 0.087, 0.087, car);
    }
    line(0, 1.28, 0, 0, 2.39, a * 0.51, 0.12, dark, car);
    box(dark, a * 0.43, 1.33, 0, 0.17, 0.15, 1, car);
    for (let j = 0; j < 3; j++) box(dark, 0, -0.92 + j * 0.042, a * 1.158, 1, 0.017, 0.012, car);
  }
  box(dark, 0, 2.37, 0, 0.81, 0.16, 0.31, car);
  sign('S B', 0, -0.592, 1.157, 1.04, 0.42, car);
  function tower() {
    let z = -20;
    for (let a of [-1, 1]) {
      line(4.2 + a * 0.86, -2, z, 4.2 + a * 0.24, 10.64, z, 0.2);
      for (let h = 0; h < 6; h++)
        line(4.2 + a * (0.81 - h * 0.09), h * 1.8, z, 4.2 - a * (0.73 - h * 0.09), h * 1.8 + 1.8, z, 0.08);
    }
    box(dark, 2.2, 10.81, z, 5.88, 0.24, 0.5);
    line(4, 8, z, 0.78, 10.72, z, 0.15);
    box(light, 4.2, 11.09, z, 0.2, 0.38, 0.2);
    flare(4.2, 11.1, z, 2.5);
  }
  const dust = new T.BufferGeometry(),
    pts = [];
  for (let j = 0; j < 1800; j++) pts.push(R() * 40 - 20, R() * 13, -R() * 157);
  dust.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  const sparks = new T.Points(
    dust,
    new T.PointsMaterial({ color: 0xffeabc, size: 0.036, transparent: true, opacity: 0.68 }),
  );
  scene.add(sparks);

  // Gardens, paths and warm pools of light
  function garden(z) {
    for (let i = 0; i < 100; i++) {
      let a = R() * pi * 2,
        x = 11 + cos(a) * 7.64,
        b = z + sin(a) * 5.17;
      if (z === -42 && x > 13.5 && x < 16.2 && b > z) continue;
      obj(rock, green[i % 3], x, 0.37 + R() * 0.17, b, 0.35 + R() * 0.48, 0.26 + R() * 0.34, 0.47);
      if (i % 6 === 0) {
        box('#ffba59', x, 0.81, b, 0.085, 0.13, 0.085);
        flare(x, 0.9, b, 0.92);
      }
    }
    for (let side of [-1, 1]) {
      let x = 11 + 5.7 * side;
      box(0x745042, x, 1.17, z + 3.3, 0.68, 0.42, 2.32);
      for (let j = 0; j < 14; j++)
        obj(
          rock,
          green[j % 3],
          x + R() * 0.35,
          1.47 + R() * 0.15,
          z + 2.3 + j * 0.15,
          0.32,
          0.28 + R() * 0.22,
          0.39,
        );
    }
  }
  function villa() {
    floor(11, 1, -42, 9);
    floor(12, 3.15, -42.6, 7);
    rail(12, 3.15, -40.4, 9);
    box(0xc9b298, 10.5, 1, -38.55, 10.6, 0.22, 3.08);
    box('#39c5cb', 10, 1.13, -38.47, 7.7, 0.06, 2.52);
    for (let j = 0; j < 23; j++)
      box('#97e7dc', 7 + R() * 6, 1.17, -39.6 + R() * 2.2, 0.18 + R() * 0.7, 0.01, 0.018);
    for (let j = 0; j < 8; j++) {
      box(0x8d6549, 15, 1.1 - j * 0.32, -37 + j * 0.34, 1.9, 0.26, 0.37);
      box(light, 15, 1.16 - j * 0.32, -36.81 + j * 0.34, 1.88, 0.035, 0.02);
    }
    for (let i = 0; i < 3; i++) {
      box(cream, 5.8, 1.29, -39.6 + i * 0.86, 1.3, 0.21, 0.68);
      box(cream, 5.24, 1.64, -39.6 + i * 0.86, 0.16, 0.87, 0.65).rotation.z = 0.3;
    }
    for (let j = 0; j < 4; j++) {
      let x = 4.3 + j * 3.9;
      let h = 4 + R() * 2.5,
        z = -44.6;
      line(x, 1, z, x + 0.6, h, z, 0.17, 0x61412b);
      for (let a = 0; a < 12; a++) {
        let angle = a * 2.4,
          y = h + 0.3 + R() * 0.45;
        for (let l = 0; l < 5; l++) {
          let d = 0.34 * l + 0.2;
          let leaf = obj(
            rock,
            green[a % 3],
            x + 0.6 + d * cos(angle),
            y - 0.56 * (d - 0.57) ** 2,
            z + d * sin(angle),
            0.51,
            0.085,
            0.38 - l * 0.046,
          );
          leaf.rotation.order = 'YXZ';
          leaf.rotation.y = -angle;
          leaf.rotation.z = 0.57 - d * 0.85;
        }
      }
    }
  }
  function amazy() {
    box(0x3c2630, 11, 3.39, -84, 11.4, 4.78, 3.7);
    box(0xc69d61, 11, 5.82, -84, 11.7, 0.13, 4);
    for (let j = 0; j < 6; j++) {
      const x = 6.5 + 1.8 * j;
      box('#ecbe88', x, 1.95, -82.12, 1.68, 1.85, 0.06);
      box(0x9b7442, x, 5.39, -82.12, 1.68, 0.65, 0.06);
      for (let k = 0; k < 7; k++) box(0x42222e, x - 0.72 + k * 0.24, 5.4, -82.06, 0.09, 0.74, 0.1);
    }
    for (const x of [5.34, 16.66]) {
      box(0xd2aa68, x, 3.41, -81.74, 0.22, 4.79, 0.95);
      box(light, x, 3.41, -81.25, 0.06, 4.6, 0.03);
    }
    box(0x7a203b, 11, 1.04, -80.72, 2.65, 0.065, 3.21);
    box(0x382734, 11, 4.02, -81.91, 11.82, 1.91, 0.59);
    sign('A M A Z Y', 11, 4.03, -81.6, 7.2, 1.45);
    for (let j = 0; j < 32; j++) {
      let c = j % 2 ? cream : 0x932f46;
      box(c, 5.42 + j * 0.36, 2.88, -81.5, 0.36, 0.13, 1.6).rotation.x = 0.25;
      box(c, 5.42 + j * 0.36, 2.57, -80.73, 0.36, 0.3, 0.07);
    }
    for (let j = 0; j < 6; j++) {
      let x = 6.5 + j * 1.8,
        c = [0xaa2244, cream, 0xe69665][j % 3];
      obj(cone, c, x, 1.42, -81.74, 0.46, 0.93, 0.46);
      obj(ball, c, x, 1.96, -81.74, 0.2, 0.35, 0.17);
      obj(ball, cream, x, 2.32, -81.74, 0.12, 0.16, 0.12);
      lamp(x + 0.66, 1, -80, 0.56);
    }
  }
  // Keep the valley bounded as the camera travels. Stations use the live project order.
  function bake(build) {
    target = new T.Group();
    world = new T.Group();
    build();
    const lights = target.children.filter((o) => o.isSprite);
    if (lights.length) {
      const batch = new T.InstancedMesh(haloPlane, halo, lights.length);
      lights.forEach((sprite, i) => {
        sprite.updateMatrix();
        batch.setMatrixAt(i, sprite.matrix);
        target.remove(sprite);
      });
      target.add(batch);
    }
    const groups = new Map();
    for (const o of world.children) {
      const key = o.geometry.id + '-' + materialFor(o, cube, rock).id;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(o);
    }
    for (const list of groups.values()) {
      const first = list[0],
        material = materialFor(first, cube, rock),
        mesh = new T.InstancedMesh(first.geometry, material, list.length);
      list.forEach((v, i) => {
        v.updateMatrix();
        mesh.setMatrixAt(i, v.matrix);
        if (material !== first.material) mesh.setColorAt(i, v.material.color);
      });
      target.add(mesh);
    }
    scene.add(target);
    return target;
  }

  for (let a of [-1, 1]) line(a * 0.29, 10.4, 42, a * 0.29, 10.4, -42 * titles.length - 70, 0.045);
  for (const o of [...world.children]) scene.add(o);
  const valley = Array.from({ length: 5 }, () =>
    bake(() => {
      landscape();
      tower();
    }),
  );
  const customBuilding = createLandmarks({ box, obj, line, sign, lamp, flare, ball, cone, rock, rail });
  function landmark(title, i) {
    if (customBuilding(title)) return;
    const name = title.toLowerCase();
    const shop = /panchi|food|aurudu|new year|event|clothing/.test(name);
    const tall = /estate|property|loan|inventory/.test(name);
    const color = [0x953153, 0x226568, 0x414373, 0x83543e, 0x334d65][i % 5];
    const levels = tall ? 3 : shop ? 1 : 2;
    for (let j = 0; j < levels; j++) floor(11 + j * 0.32, 1 + j * 2.15, -j * 0.41, 9 - j * 2, color);
    const label = title
      .replace(/official website.*|management system|with the new.*/gi, '')
      .trim()
      .slice(0, 21);
    sign(label.toUpperCase(), 11, shop ? 3.86 : 3.23, 2.28, 9.4, 1.35);
    if (shop) {
      for (let j = 0; j < 26; j++)
        box(j % 2 ? cream : color, 5.62 + j * 0.43, 2.83, 2.32, 0.43, 0.19, 1.78).rotation.x = 0.22;
      for (let j = 0; j < 12; j++) {
        let x = 5.6 + j * 0.98;
        obj(ball, j % 2 ? light : '#ff875a', x, 2.33, 3.07, 0.13, 0.17, 0.13);
        flare(x, 2.4, 3.16, 0.63);
      }
      for (let x of [7, 15]) {
        box(color, x, 1.35, 3.6, 2, 0.7, 0.7);
        for (let j = 0; j < 5; j++)
          obj(ball, j % 2 ? cream : 0xd05937, x - 0.72 + 0.36 * j, 1.84, 3.6, 0.19, 0.23, 0.2);
      }
    } else {
      for (let x of [6, 8, 14, 16]) box(color, x, 2.06, 2.18, 0.25, 2.24, 0.28);
      for (let j = 0; j < 6; j++) box(cream, 11, 1.31 - j * 0.054, 2.39 + 0.37 * j, 3.36, 0.19, 0.38);
      if (/research|skillsphere|wellbe|habit/.test(name)) obj(ball, 0x628da4, 11, 5.03, -0.6, 2, 1.45, 1.6);
      if (/vehicle|inventory/.test(name))
        for (let x of [7, 14]) {
          box(color, x, 1.61, 3.64, 2.7, 0.81, 1.16);
          box(glass, x, 2.2, 3.64, 1.83, 0.55, 1.12);
          for (let a of [-1, 1]) obj(ball, dark, x + a * 0.87, 1.32, 4.19, 0.35, 0.35, 0.18);
        }
    }
  }
  const stations = titles.map((title, i) => {
    const tower = /access\s+real\s+estate/i.test(title);
    const campus = /horizon\s+campus/i.test(title);
    const origin = /coastal/i.test(title) ? -42 : /amazy/i.test(title) ? -84 : 0;
    const group = bake(() => {
      deck(origin);
      garden(origin);
      if (origin === -42) villa();
      else if (origin === -84) amazy();
      else if (tower) accessTower({ box, line, sign, lamp });
      else if (campus) {
        horizonCampus({ box, sign, lamp, obj, rock });
        trees.crown(world, 14.43, 2.55, 2.08);
        for (let j = 0; j < 6; j++) {
          line(
            14.43,
            1.8 + j * 0.1,
            2.08,
            14.43 + 0.7 * cos(j),
            2.85 + j * 0.08,
            2.08 + 0.7 * sin(j),
            0.07,
            0x644939,
          );
        }
      } else landmark(title, i);
    });
    group.position.z = -42 * (i + 1) - origin;
    group.userData.tower = tower;
    group.userData.campus = campus;
    group.userData.stadium = /cricket/i.test(title);
    return group;
  });
  let mobile = false,
    quality = 1,
    lastFrame = 0,
    sampleTime = 0,
    frames = 0;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    mobile = w / h < 1.15;
    cam.aspect = w / h;
    cam.fov = mobile ? 70 : 48;
    cam.updateProjectionMatrix();
    r.setPixelRatio(
      quality * Math.min(devicePixelRatio, 1.5, Math.sqrt((compact ? 680000 : 1550000) / w / h)),
    );
    r.setSize(w, h, false);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  function draw(p, u, ax, ay, zoom) {
    // Sample sustained frame times instead of reacting to a single slow shader compile.
    const now = performance.now(),
      ms = now - lastFrame;
    lastFrame = now;
    if (ms < 200) {
      sampleTime += ms;
      frames++;
    }
    if (frames >= 60) {
      const next =
        sampleTime / frames > 27
          ? Math.max(0.65, quality - 0.15)
          : sampleTime / frames < 19
            ? Math.min(1, quality + 0.08)
            : quality;
      if (next !== quality) {
        quality = next;
        resize();
      }
      frames = 0;
      sampleTime = 0;
    }
    const z = -42 * p,
      dist = Math.abs(p - Math.round(p)),
      k = p < 0.5 ? 0 : (1 + Math.cos(2 * Math.PI * dist)) / 2;
    for (let j = 0; j < 5; j++) {
      const n = Math.floor(p) + j - 1;
      const segment = valley[(n + 5) % 5];
      segment.position.z = -42 * n;
      trees.setDistance(segment, Math.abs(n - p) * 42);
    }
    stations.forEach((s, i) => {
      s.visible = i + 1 >= p - 0.72 && i + 1 < p + (compact ? 2.65 : 3.4);
      if (s.visible) trees.setDistance(s, Math.abs(i + 1 - p) * 42);
    });
    trees.wind.value = u;
    lake.position.z = z - 64;
    car.position.set(0, 8, z);
    car.rotation.z = 0.015 * sin(u * 1.7);
    car.rotation.x = 0.009 * cos(u * 1.4);
    const dx = ax * (0.48 + zoom * 4.3) + 0.24 * sin(u * 0.48),
      dy = ay * (0.25 + zoom * 1.3) + 0.08 * sin(u * 0.75);
    const station = stations[Math.round(p) - 1]?.userData;
    const highRise = station?.tower ? k : 0;
    const courtyard = station?.campus ? k : 0;
    const stadium = station?.stadium ? k : 0;
    if (mobile) {
      cam.position.set(
        -2 + k * 10 + dx - 6 * highRise + 6 * courtyard,
        9 - k * 1.3 + dy + 7 * highRise + 2 * courtyard + 5 * stadium,
        z + 10 + 13 * k - zoom * 4 + 4 * highRise,
      );
      cam.lookAt(k * 11, 6.35 - k * 7.5 + zoom * 3 + 4 * highRise, z);
    } else {
      cam.position.set(
        -4 + 6 * k + dx + zoom * 7 - 4 * highRise + 10 * courtyard,
        9.4 - 2.55 * k + dy + 7 * highRise + 2 * courtyard + 5 * stadium,
        z + 10.2 + 7.9 * k - zoom * 3.2 + 5 * highRise,
      );
      cam.lookAt(
        -4 + 9.6 * k + dx * 0.56 * (1 - zoom) + zoom * 5.2 - 3 * highRise * (1 - zoom),
        5.1 - 2.1 * k + zoom * 0.6 + 4.8 * highRise,
        z - 10 + 10 * k,
      );
    }
    sky.position.set(cam.position.x + 8, cam.position.y + 6, cam.position.z - 168);
    water.uniforms.time.value = u;
    sparks.position.set(sin(u * 0.4) * 1.4, 0.38 * sin(u * 0.8), z + cos(u * 0.3));
    r.render(scene, cam);
  }
  return {
    draw,
    dispose() {
      observer.disconnect();
      const assets = new Set();
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        for (const asset of [o.geometry, o.material, o.material?.map]) if (asset) assets.add(asset);
      });
      assets.forEach((a) => a.dispose());
      lake.dispose();
      detail.dispose();
      trees.dispose();
      r.dispose();
    },
  };
}
