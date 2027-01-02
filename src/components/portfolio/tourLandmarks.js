import * as T from 'three';

// All dimensions use the same 12 × 8 buildable area, facing the cableway (+Z).
export function createLandmarks({ box, obj, line, sign, lamp, flare, ball, cone, rock, rail }) {
  const stone = 0xeadfc8,
    ink = 0x192436,
    copper = 0xab5637,
    gold = 0xe4aa53,
    oak = 0x865033,
    teal = 0x226564;
  const amber = '#ffcf86',
    ice = '#a0e5fd',
    red = 0xb42e33,
    glass = 0x28536c;
  const drum = new T.CylinderGeometry(1, 1, 1, 32);
  const triangle = new T.CylinderGeometry(0, 1, 1, 4);
  const dome = new T.SphereGeometry(1, 28, 14, 0, 2 * Math.PI, 0, Math.PI / 2);
  const ring = new T.TorusGeometry(1, 0.035, 6, 48);
  const sides = [-1, 1];
  const cylinder = (c, x, y, z, r, h, d = r) => obj(drum, c, x, y, z, r, h, d);
  const sphere = (c, x, y, z, r) => obj(ball, c, x, y, z, r, r, r);
  function gable(x, y, z, w, h, d, c) {
    const pitch = Math.atan2(h, w / 2);
    for (const side of sides) {
      box(c, x + (side * w) / 4, y + h / 2, z, Math.hypot(w / 2, h) + 0.31, 0.16, d + 0.38).rotation.z =
        -side * pitch;
      line(x, y + h, z + d / 2 + 0.22, x + (side * w) / 2, y, z + d / 2 + 0.22, 0.1, stone);
    }
    for (let j = 0; j < 14; j++)
      box(oak, x, y + ((j + 0.5) * h) / 14, z, w * (1 - (j + 0.5) / 14), h / 14, d);
  }
  function panes(x, y, z, w, h, n, c = amber) {
    box(ink, x, y, z, w + 0.12, h + 0.13, 0.1);
    for (let i = 0; i < n; i++) {
      const u = x - w / 2 + ((i + 0.5) * w) / n;
      box(i % 5 === 3 ? glass : c, u, y, z + 0.06, w / n - 0.055, h, 0.04);
      box(ink, u, y + h * 0.26, z + 0.1, w / n, 0.035, 0.04);
    }
    box(stone, x, y - h / 2 - 0.08, z + 0.07, w + 0.23, 0.09, 0.24);
  }
  function steps(x, z, w) {
    for (let j = 0; j < 5; j++) {
      box(stone, x, 1.35 - j * 0.08, z + j * 0.29, w, 0.14, 0.3);
      box(amber, x, 1.35 - j * 0.08, z + j * 0.29 + 0.155, w * 0.9, 0.024, 0.01);
    }
  }
  function shrub(x, z, r = 0.5) {
    cylinder(oak, x, 1.2, z, r * 0.78, 0.4);
    for (let i = 0; i < 7; i++)
      obj(
        rock,
        i % 2 ? 0x59813e : 0x315d3b,
        x + r * 0.49 * Math.cos(i),
        1.4 + r * 0.5,
        z + r * 0.49 * Math.sin(i),
        r * 0.68,
        r * 0.88,
        r * 0.66,
      );
  }
  function auto(x, z, color, van = false) {
    box(color, x, 1.56, z, 2.63, 0.64, 1.18);
    box(glass, x + 0.13, 2, z, van ? 2.25 : 1.57, van ? 0.85 : 0.48, 1.08);
    box(color, x + 0.13, van ? 2.47 : 2.27, z, van ? 2.38 : 1.68, 0.1, 1.12);
    box(color, x + 0.18, 2, z + 0.55, 0.09, 0.7, 0.04);
    for (const s of sides) {
      for (const a of sides) {
        cylinder(ink, x + s * 0.86, 1.32, z + a * 0.58, 0.32, 0.17).rotation.x = Math.PI / 2;
        cylinder(stone, x + s * 0.86, 1.32, z + a * 0.68, 0.15, 0.04).rotation.x = Math.PI / 2;
      }
      box(amber, x - 1.32, 1.61, z + s * 0.39, 0.05, 0.19, 0.27);
    }
  }
  function babyStore() {
    for (let j = 0; j < 3; j++) {
      const x = 7.42 + j * 3.58,
        h = j === 1 ? 5.4 : 4.1,
        c = [0xeeb9aa, 0xffeacd, 0x8ccec3][j];
      box(c, x, (h + 1) / 2, 0, 3.53, h - 1, 3.5);
      gable(x, h, 0, 3.54, 1.6, 3.5, j === 1 ? 0xb66069 : teal);
      panes(x, 2.17, 1.77, 2.64, 1.95, 3);
      cylinder(stone, x, h + 0.48, 1.84, 0.47, 0.15).rotation.x = Math.PI / 2;
      cylinder(ice, x, h + 0.48, 1.94, 0.34, 0.06).rotation.x = Math.PI / 2;
      for (let a = 0; a < 9; a++)
        box(a % 2 ? stone : 0xe3848c, x - 1.4 + a * 0.35, 3.35, 2.19, 0.36, 0.17, 1.05).rotation.x = 0.25;
    }
    sign('PUNCHI PANCHI', 11, 4.33, 1.91, 4.38, 0.88);
    for (const x of [7.55, 14.45]) {
      sphere(0xb67c53, x, 1.75, 2.92, 0.62);
      sphere(0xd29468, x, 2.49, 2.92, 0.56);
      for (const s of sides) {
        sphere(0xb67c53, x + s * 0.43, 2.88, 2.92, 0.21);
        sphere(ink, x + s * 0.19, 2.56, 3.44, 0.064);
        sphere(oak, x + s * 0.42, 1.39, 3.25, 0.28);
      }
      sphere(stone, x, 2.33, 3.43, 0.2);
      sphere(ink, x, 2.4, 3.6, 0.078);
    }
  }
  function stage() {
    box(ink, 11, 1.42, 0, 11.2, 0.83, 5);
    box(0x242044, 11, 3.6, -1.9, 10.9, 4.6, 0.34);
    for (let i = 0; i < 36; i++) {
      const h = 0.45 + 2.82 * Math.abs(Math.sin(i * 0.38) * Math.cos(i * 0.64));
      box(['#a488ff', '#67e4ef', '#ff8097'][i % 3], 6.1 + i * 0.28, 2.25 + h / 2, -1.69, 0.17, h, 0.08);
    }
    for (const s of sides) {
      let x = 11 + s * 5;
      for (const offset of [-0.3, 0.3]) box(stone, x + offset, 4.12, 1.29, 0.08, 5, 0.08);
      for (let j = 0; j < 7; j++)
        line(x - 0.3, 1.8 + j * 0.66, 1.3, x + 0.3, 2.46 + j * 0.66, 1.3, 0.069, stone);
      for (let j = 0; j < 3; j++) {
        box(ink, x - s, 2.28 + j * 0.92, 1.62, 1.05, 0.89, 0.86);
        cylinder(glass, x - s, 2.28 + j * 0.92, 2.06, 0.34, 0.1).rotation.x = Math.PI / 2;
      }
    }
    box(ink, 11, 6.6, 0, 11.43, 0.26, 4.53);
    for (let j = 0; j < 12; j++) {
      box(ice, 6.6 + j * 0.8, 6.36, 1.6, 0.35, 0.2, 0.31);
      flare(6.6 + j * 0.8, 6.26, 1.8, 1.37);
    }
    sign('UniTix', 11, 5.3, -1.48, 5, 1.38);
    steps(11, 2.63, 3.56);
  }
  function cricket() {
    cylinder(0x3c8651, 11, 1.1, 0, 6.45, 0.18, 4.45);
    obj(ring, stone, 11, 1.21, 0, 5.4, 3.6, 0.12).rotation.x = Math.PI / 2;
    box(0xd0ad75, 11, 1.21, 0, 1.25, 0.035, 4.6);
    for (const s of sides) {
      for (let j = -1; j <= 1; j++) box(stone, 11 + j * 0.14, 1.49, s * 2, 0.055, 0.6, 0.055);
      box(stone, 11, 1.23, s * 1.7, 1.27, 0.02, 0.055);
      for (const a of sides) {
        const x = 11 + s * 5.36,
          z = 2.9 * a;
        line(x, 1, z, x, 6.9, z, 0.13);
        box(ink, x, 7, z, 1.57, 1, 0.17);
        for (let j = 0; j < 15; j++)
          box(
            '#fffbe0',
            x + ((j % 5) - 2) * 0.28,
            6.71 + Math.floor(j / 5) * 0.29,
            z + 0.1,
            0.22,
            0.22,
            0.04,
          );
        flare(x, 7, z + 0.15, 3);
      }
    }
    for (let j = 0; j < 23; j++) {
      const a = (j - 11) * 0.112;
      for (let l = 0; l < 5; l++)
        box(
          l % 2 ? 0x3560ac : stone,
          11 + (5.15 + 0.26 * l) * Math.sin(a),
          1.48 + l * 0.38,
          -(3.22 + l * 0.31) * Math.cos(a),
          0.74,
          0.42,
          0.51,
        ).rotation.y = -a;
    }
    for (const x of [9, 13]) box(ink, x, 3.33, -4, 0.12, 1.32, 0.12);
    sign('CRICKET   •   LIVE', 11, 4.09, -4, 5.85, 1.09);
    const fielders = [[7.5, 0], [8.3, -2], [9, 2], [13.3, -1.5], [14.8, 0.7], [11, -2.6], [11.65, 2.44]];
    for (const [x, z] of [...fielders, [10.68, -1.69], [11.36, 1.63]]) {
      const batting = Math.abs(z) < 1.8 && Math.abs(x - 11) < 0.6;
      const kit = batting ? gold : 0x357cd5;
      cylinder(kit, x, 1.61, z, 0.11, 0.31);
      sphere(stone, x, 1.84, z, 0.1);
      cylinder(kit, x, 1.91, z, 0.11, 0.07);
      for (const s of sides) line(x, 1.49, z, x + s * 0.09, 1.23, z, 0.075, ink);
      if (batting) line(x + 0.1, 1.54, z, x + 0.31, 1.23, z, 0.08, stone);
    }
  }
  function volunteer() {
    box(stone, 10.9, 2.79, -0.6, 10.6, 3.58, 4.1);
    box(red, 10.9, 4.63, -0.6, 11, 0.19, 4.55);
    for (let j = 0; j < 3; j++) {
      const x = 7.17 + j * 2.62;
      panes(x, 3.85, 1.5, 2.12, 0.7, 4, ice);
      box(ink, x, 2.18, 1.49, 2.29, 2.37, 0.12);
      for (let i = 0; i < 6; i++) box(0xb7c6c9, x, 1.23 + 0.36 * i, 1.57, 2.12, 0.32, 0.08);
    }
    box(0x364453, 14.74, 3.77, 0.43, 2.48, 5.54, 3.78);
    for (let i = 0; i < 2; i++) box('#ff635a', 14.74, 5.29, 2.36, i ? 0.42 : 1.57, i ? 1.57 : 0.42, 0.11);
    sign('ST JOHNS', 9.76, 5.02, 1.53, 5.52, 0.96);
    auto(9.6, 3.39, stone, true);
    box(red, 9.6, 1.61, 4, 2.64, 0.14, 0.04);
    box(ice, 8.9, 2.61, 3.39, 0.5, 0.2, 0.76);
    for (let j = 0; j < 3; j++) box(copper, 12.38 + j * 0.51, 1.34, 3.42, 0.43, 0.68, 0.49);
  }
  function festival() {
    for (let j = 0; j < 3; j++) {
      const x = 7.34 + j * 3.62,
        y = j === 1 ? 4.2 : 3.32;
      box(0xe2a257, x, (y + 1) / 2, -0.75, 3.5, y - 1, 3.7);
      obj(triangle, copper, x, y + 1, -0.75, 3, 2.25, 3.14).rotation.y = Math.PI / 4;
      panes(x, 2.14, 1.14, 2.1, 1.84, 3);
      for (let s of sides) box(oak, x + s * 1.51, (y + 1) / 2, 1.43, 0.15, y - 1, 0.15);
    }
    sign('AURUDU', 11, 3.57, 1.41, 3.5, 0.76);
    for (const x of [5.7, 16.3]) box(oak, x, 3.33, 3, 0.1, 4.66, 0.1);
    for (let i = 0; i < 26; i++) {
      const y = 5.6 - Math.sin((Math.PI * i) / 25) * 1.25;
      obj(
        cone,
        ['#ffac32', '#e94736', '#58bdae', stone][i % 4],
        5.7 + i * 0.424,
        y - 0.23,
        3,
        0.21,
        0.46,
        0.06,
      ).rotation.z = Math.PI;
      if (i % 3 === 0) sphere(amber, 5.7 + i * 0.424, y, 3, 0.085);
    }
    for (const x of [7.4, 14.6]) {
      cylinder(oak, x, 1.48, 3.38, 0.77, 0.85);
      cylinder(stone, x, 1.92, 3.38, 0.78, 0.06);
    }
  }
  function observatory() {
    cylinder(0xaebfca, 12, 3.13, -0.55, 2.88, 4.26);
    for (let i = 0; i < 28; i++) {
      const a = (i * Math.PI) / 14;
      box(
        i % 3 ? glass : ice,
        12 + 2.88 * Math.sin(a),
        3.67,
        -0.55 + 2.88 * Math.cos(a),
        0.52,
        1.57,
        0.08,
      ).rotation.y = a;
    }
    cylinder(ink, 12, 5.27, -0.55, 3.14, 0.27);
    obj(dome, 0xb5ccde, 12, 5.4, -0.55, 2.92, 2.91, 2.92);
    for (let i = 0; i < 8; i++)
      obj(ring, glass, 12, 5.41, -0.55, 2.94, 2.94, 0.59).rotation.y = (i * Math.PI) / 8;
    line(11.7, 6, -0.48, 8.94, 8.27, 2.32, 1.13, ink);
    sphere(ice, 8.94, 8.27, 2.32, 0.54);
    box(0x465974, 7.55, 2.18, -1, 3.71, 2.36, 3.8);
    panes(7.55, 2.22, 0.94, 3.3, 1.61, 5, ice);
    sign('RESEARCH LAB', 11.3, 2.28, 2.42, 4.38, 0.88);
    steps(11, 2.66, 3.42);
  }
  function bank() {
    box(0xb7926b, 11, 3.46, -0.7, 9.41, 4.16, 3.95);
    panes(11, 3.26, 1.32, 8.73, 3.47, 11);
    steps(11, 2.95, 10.47);
    box(stone, 11, 1.19, 1.73, 10.5, 0.49, 2.22);
    for (let j = 0; j < 6; j++) {
      const x = 6.48 + j * 1.81;
      cylinder(stone, x, 3.55, 2.37, 0.29, 4.23);
      for (const y of [1.58, 5.38]) {
        cylinder(gold, x, y, 2.37, 0.38, 0.17);
        box(stone, x, y + 0.13, 2.37, 0.87, 0.19, 0.86);
      }
    }
    box(stone, 11, 5.86, 0.13, 10.96, 0.54, 5.73);
    obj(triangle, 0xb7894d, 11, 7, 0.13, 7.82, 1.97, 4.06).rotation.y = Math.PI / 4;
    sign('LOANS', 11, 5.87, 3.04, 4.3, 0.8);
    cylinder(gold, 11, 6.78, 2.12, 0.62, 0.18).rotation.x = Math.PI / 2;
  }
  function gym() {
    box(ink, 11, 3.29, -0.87, 10, 4.58, 4.41);
    for (let i = 0; i < 7; i++) {
      const x = 6.74 + i * 1.42;
      line(x - 0.68, 1, 1.52, x + 0.6, 5.56, 1.52, 0.16, 0x8bc446);
      box(glass, x, 3.2, 1.37, 1.33, 4.1, 0.06);
    }
    box(0x394453, 11, 5.74, -0.75, 10.92, 0.36, 5.2);
    sign('PURE HABIT', 11, 4.57, 1.75, 6.32, 1.15);
    for (let j = 0; j < 4; j++) {
      const x = 7.45 + j * 2.34;
      box(ink, x, 1.21, 3, 1.38, 0.23, 2.19);
      for (const s of sides) {
        line(x + s * 0.51, 1.28, 2.28, x + s * 0.51, 2.59, 2.69, 0.09, stone);
        box('#c0fd64', x + s * 0.61, 1.34, 3, 0.05, 0.04, 2);
      }
      box(ice, x, 2.56, 2.67, 1.06, 0.45, 0.09).rotation.x = -0.38;
    }
  }
  function warehouse() {
    for (let j = 0; j < 3; j++) {
      const x = 7.34 + 3.66 * j;
      box(0x687780, x, 2.94, -0.78, 3.65, 3.88, 4.35);
      box(0x32404c, x, 5.28, -0.78, 3.93, 0.19, 4.7).rotation.z = 0.24;
      box(ice, x + 1.71, 5.28, -0.78, 0.09, 0.87, 4.34);
      for (let i = 0; i < 18; i++) box(0x8c9ba2, x - 1.7 + i * 0.2, 3.01, 1.42, 0.06, 3.7, 0.08);
      box(gold, x, 2.29, 1.52, 2.85, 2.58, 0.18);
      box(ink, x, 2.25, 1.63, 2.54, 2.5, 0.07);
      for (let i = 0; i < 5; i++) box(0xb6bbc3, x, 3.3 - i * 0.19, 1.7, 2.44, 0.16, 0.08);
    }
    sign('INVENTORY', 11, 4.25, 1.68, 5.35, 0.85);
    for (let i = 0; i < 9; i++) {
      let x = 6.95 + (i % 3) * 1.06,
        z = 3.32,
        y = 1.42 + Math.floor(i / 3) * 0.85;
      box(0xb97c41, x, y, z, 1, 0.82, 0.97);
      box(stone, x, y, z + 0.49, 0.15, 0.82, 0.01);
    }
    auto(13.75, 3.38, gold, true);
  }
  function retreat() {
    for (let s of sides) {
      const x = 11 + s * 3.22;
      box(oak, x, 2.08, -0.94, 4.82, 2.16, 4.18);
      panes(x, 2.09, 1.19, 4.44, 1.86, 6);
      gable(x, 3.19, -0.94, 5.46, s === 1 ? 2.06 : 3.24, 4.8, 0x305b56);
      shrub(x + s * 1.96, 2.3);
    }
    cylinder(0xabbca6, 11, 1.2, 3.05, 3.29, 0.36, 1.32);
    cylinder('#4fc4bc', 11, 1.4, 3.05, 3.08, 0.06, 1.15);
    for (let i = 0; i < 7; i++)
      obj(rock, stone, 8.5 + i * 0.76, 1.42, 3.2 + Math.sin(i) * 0.4, 0.31, 0.08, 0.22);
    sign('WELLBE', 11, 3.22, 1.61, 3.43, 0.83);
    for (const x of [7, 15]) lamp(x, 1, 3.4, 0.79);
  }
  function sphereHall() {
    cylinder(ink, 11, 1.75, 0, 4.5, 1.51);
    cylinder(0x426674, 11, 2.52, 0, 4.72, 0.23);
    obj(ball, 0x275172, 11, 4.74, 0, 3.51, 3.5, 3.51);
    for (let j = 0; j < 12; j++)
      obj(ring, 0x81bace, 11, 4.74, 0, 3.55, 3.55, 0.49).rotation.y = (j * Math.PI) / 12;
    for (let j = -3; j <= 3; j++) {
      const radius = Math.sqrt(12.7 - j * j);
      obj(ring, j % 2 === 0 ? ice : 0x81bace, 11, 4.74 + j, 0, radius, radius, 0.57).rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 8; i++)
      sphere(amber, 11 + 3.58 * Math.cos(i * 0.77), 4.74 + 3.58 * Math.sin(i * 0.77), 0, 0.19);
    sign('SKILLSPHERE', 11, 3.48, 3.56, 5.93, 1.07);
  }
  function cinema() {
    box(0x772e39, 11, 3.42, -0.8, 10.28, 4.84, 4.31);
    for (const side of sides) {
      const x = 11 + side * 4.52;
      for (let i = 0; i < 3; i++) {
        const u = x + side * i * 0.39;
        box(0xce8055, u, 3.71 - i * 0.27, 1.31, 0.37, 5.42 - i * 0.54, 1.08);
        box('#ff8250', u, 3.89 - i * 0.26, 1.87, 0.065, 4.18 - i * 0.53, 0.05);
      }
      panes(11 + side * 2.66, 2.18, 1.37, 1.97, 1.95, 2);
    }
    box(ink, 11, 4.39, 1.45, 6.63, 2.22, 0.46);
    sign('CINEMA', 11, 4.54, 1.71, 6.32, 1.68);
    box(red, 11, 3.28, 2.36, 9.24, 0.67, 2.45);
    sign('SUBTITLE CONVERTOR', 11, 3.28, 3.61, 7.1, 0.63);
    for (let j = 0; j < 32; j++) for (const y of [2.89, 3.69]) sphere(amber, 6.51 + j * 0.29, y, 3.6, 0.072);
    for (const x of [10.39, 11.61]) panes(x, 1.98, 1.4, 1.07, 1.81, 1, glass);
    for (const x of [9.19, 12.81])
      for (let j = 0; j < 3; j++) {
        lamp(x, 1, 2.1 + j * 1.01, 0.63);
        if (j < 2) line(x, 1.52, 2.1 + j * 1.01, x, 1.52, 3.11 + j * 1.01, 0.07, red);
      }
  }
  function garage() {
    box(0x323940, 11, 3, -1, 11, 4, 4);
    box(red, 11, 5.16, -0.56, 11.72, 0.36, 5.32);
    for (let i = 0; i < 3; i++) {
      const x = 7.38 + i * 3.62;
      box(ink, x, 2.52, 1.11, 3.27, 3.01, 0.2);
      for (let j = 0; j < 4; j++) box(0x737980, x, 3.87 - j * 0.23, 1.24, 3.24, 0.19, 0.08);
      for (const s of sides) box(amber, x + 1.54 * s, 2.4, 1.25, 0.04, 2.73, 0.06);
      auto(x, 2.58, [red, stone, 0x4574aa][i]);
      box(stone, x - 1.63, 1.038, 2.95, 0.065, 0.025, 2.92);
    }
    sign('AUTO DRIVE', 11, 4.77, 2.15, 6, 0.86);
    for (const s of sides) line(11 + s, 5.3, -0.6, 11, 6.61, -0.6, 0.14, ink);
    obj(ring, ink, 11, 6.61, -0.6, 1.54, 1.54, 6);
    for (let j = 0; j < 8; j++)
      line(
        11,
        6.61,
        -0.6,
        11 + 1.38 * Math.cos((j * Math.PI) / 4),
        6.61 + 1.38 * Math.sin((j * Math.PI) / 4),
        -0.6,
        0.11,
        stone,
      );
  }
  function restaurant() {
    box(0xe7ae73, 11, 2.65, -0.72, 9.55, 3.3, 4.2);
    box(red, 11, 4.43, -0.72, 9.94, 0.23, 4.76);
    for (let i = 0; i < 6; i++)
      box(0x803d2e, 11, 4.58 + 0.19 * i, -0.72, 9.74 - i * 0.68, 0.22, 4.42 - i * 0.55);
    cylinder(copper, 14, 5.68, -0.85, 0.55, 2.75);
    cylinder(ink, 14, 7.08, -0.85, 0.71, 0.27);
    panes(11, 2.22, 1.43, 8.79, 2.21, 11);
    sign('KITCHEN', 11, 4.05, 1.83, 4.1, 0.9);
    for (let j = 0; j < 22; j++)
      box(j % 2 ? red : stone, 6.38 + 0.44 * j, 3.4, 1.92, 0.44, 0.13, 1.34).rotation.x = 0.31;
    for (let x of [7.81, 14.19]) {
      cylinder(oak, x, 1.5, 3.42, 0.12, 0.95);
      cylinder(stone, x, 1.96, 3.42, 0.91, 0.11);
      cylinder(ink, x, 2.41, 3.42, 0.04, 2.71);
      obj(cone, red, x, 3.74, 3.42, 1.57, 0.72, 1.57);
      for (let s of sides) {
        box(oak, x + s * 1.12, 1.38, 3.42, 0.45, 0.7, 0.65);
        box(oak, x + s * 1.32, 1.98, 3.42, 0.1, 0.65, 0.65);
      }
    }
  }
  function flats() {
    for (const side of sides) {
      const x = 11 + side * 2.72,
        n = side < 0 ? 4 : 3;
      box(side < 0 ? stone : 0x996444, x, 1 + n * 0.94, -0.73, 5.1, n * 1.88, 3.84);
      for (let j = 0; j < n; j++) {
        const y = 1.94 + j * 1.88;
        panes(x, y, 1.24, 4.57, 1.56, 6, j % 2 ? amber : glass);
        box(stone, x, y - 0.83, 1.72, 5.26, 0.14, 1.29);
        rail(x, y - 0.77, 2.32, 5);
        box(oak, x + 1.53 * side, y - 0.56, 1.95, 1.06, 0.39, 0.56);
        for (let k = -1; k <= 1; k++) sphere(0x568245, x + 1.53 * side + k * 0.31, y - 0.25, 1.95, 0.23);
      }
      box(0x593f35, x, 1.12 + n * 1.88, -0.59, 5.49, 0.23, 4.41);
    }
    box(0x36495e, 11, 2.19, 2.29, 2.08, 2.38, 0.5);
    panes(11, 2.04, 2.57, 1.59, 1.94, 2);
    sign('RESIDENCES', 11, 3.56, 2.65, 4.65, 0.73);
    shrub(7.34, 3.52);
    shrub(14.66, 3.52);
  }
  const designs = [
    [/panchi/i, babyStore],
    [/unitix|event ticket/i, stage],
    [/cricket/i, cricket],
    [/st\.?\s*john/i, volunteer],
    [/aurudu|avurudu|new year/i, festival],
    [/research/i, observatory],
    [/loan/i, bank],
    [/pure habit/i, gym],
    [/inventory/i, warehouse],
    [/wellbe/i, retreat],
    [/skillsphere/i, sphereHall],
    [/subtitle/i, cinema],
    [/vehicle|autodrive/i, garage],
    [/food/i, restaurant],
    [/property/i, flats],
  ];
  return (title) => {
    const design = designs.find(([pattern]) => pattern.test(title));
    if (!design) return false;
    design[1]();
    return true;
  };
}
