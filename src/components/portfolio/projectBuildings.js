// Local station coordinates: the plaza is at y=1 and the main frontage faces +Z.
const white = 0xf7f5ed;
const shadow = 0x1a2934;
const red = 0xcf1726;
const warm = '#ffd9a1';

export function accessTower({ box, line, sign, lamp }) {
  // Open parking podium and planted terrace.
  box(shadow, 11, 2.28, 0, 5.6, 2.56, 4.7);
  for (let j = 0; j <= 6; j++) {
    box(white, 11, 1.14 + j * 0.4, 0, 5.95, 0.23, 4.95);
  }
  for (let j = 0; j < 10; j++) {
    box(0x938d82, 8.32 + j * 0.59, 2.3, 2.38, 0.08, 2.5, 0.08);
  }
  box(0x668739, 11, 3.71, 0, 5.85, 0.13, 4.84);
  box(0x244552, 11, 1.47, 2.58, 1.88, 0.94, 0.29);
  box(white, 11, 1.97, 2.99, 2.35, 0.1, 1.18);
  for (const x of [9.45, 12.55]) lamp(x, 1, 3.38, 0.72);

  // Green curtain wall, horizontal louvres on the return and a pale service core.
  const panes = ['#075358', '#10676b', '#0c414b', '#23777a', '#12404c'];
  box(0x075457, 10.45, 9.03, 0, 3.3, 10.5, 3.46);
  box(white, 12.66, 9.03, 0, 1.12, 10.5, 3.48);
  for (let floor = 0; floor < 24; floor++) {
    const y = 4 + floor * 0.435;
    for (let j = 0; j < 12; j++) {
      const tint = panes[(j * 7 + floor + Math.floor(floor / 3)) % panes.length];
      const lit = (floor * 17 + j * 9) % 47 === 0;
      box(lit ? warm : tint, 8.94 + j * 0.275, y, 1.74, 0.261, 0.35, 0.024);
    }
    box(0x063f41, 10.45, y - 0.196, 1.75, 3.3, 0.062, 0.04);
    box(floor % 4 === 3 ? 0x3b7874 : 0xa4aaa0, 8.77, y - 0.1, 0, 0.11, 0.21, 3.5);
    for (let j = 0; j < 3; j++) {
      box(shadow, 12.35 + j * 0.3, y, 1.75, 0.116, 0.27, 0.04);
    }
  }
  for (let j = 0; j < 10; j++) box(0x1e4247, 8.79, 9, -1.6 + j * 0.35, 0.045, 10.41, 0.025);
  for (const side of [-1, 1]) {
    box(white, 11.36 + side * 0.46, 8.9, 1.88, 0.08, 1.07, 0.29);
    box(white, 11.36, 8.9 + side * 0.5, 1.88, 1, 0.08, 0.29);
    line(8.82, 12.87, 1.81, 8.82, 14.22, 1.81 + side * 0.9, 0.084, white);
    line(8.82, 12.87, 1.81, 8.82 + side * 0.82, 14.22, 1.81, 0.084, white);
  }
  for (const y of [12.88, 14.27]) box(white, 10.94, y, 0, 4.76, 0.11, 3.96);
  box(shadow, 11, 14.7, 0, 2.72, 0.78, 2.16);
  for (let j = 0; j < 22; j++) box(0x616171, 9.72 + j * 0.12, 14.7, 1.09, 0.04, 0.76, 0.04);
  sign('ACCESS', 11, 14.72, 1.14, 1.83, 0.49);
}

export function horizonCampus({ box, sign, lamp, obj, rock }) {
  // Main academic wing, recessed windows and the upper gallery.
  box(white, 11, 3.56, -1.55, 11.86, 5.12, 2.54);
  box(0x899399, 11, 6.13, -1.55, 11.69, 0.04, 2.41);
  box(white, 11, 6.18, -0.27, 11.98, 0.14, 0.18);
  box(red, 11, 1.53, -0.2, 11.92, 0.19, 0.23);
  for (let j = 0; j < 33; j++) {
    const x = 5.34 + j * 0.35;
    box(j % 7 === 0 ? warm : shadow, x, 5.27, -0.255, 0.31, 0.35, 0.1);
    if (j % 3 === 0) box(j % 2 ? 0xcb8039 : shadow, x, 5.81, -0.25, 0.31, 0.19, 0.1);
  }
  for (let j = 0; j < 18; j++) {
    const x = 9.9 + j * 0.31;
    const deep = j % 3 === 0;
    box(deep ? white : 0xdddccc, x, 3.35, -0.17, 0.3, 3.44, deep ? 0.46 : 0.27);
    if (!deep) {
      for (let f = 0; f < 5; f++)
        box((j + f * 3) % 11 ? shadow : warm, x, 1.98 + f * 0.67, -0.01, 0.17, 0.5, 0.08);
    }
  }
  for (let j = 0; j < 4; j++) {
    for (let f = 0; f < 7; f++) {
      box(0x193d4c, 8.35 + j * 0.33, 1.45 + f * 0.64, -0.23, 0.29, 0.57, 0.16);
      box(shadow, 16.32 + j * 0.17, 1.89 + f * 0.55, -0.22, 0.14, 0.46, 0.15);
    }
  }
  // Projecting left wing with a red blade wrapping over the roof.
  box(white, 6.74, 3.27, 0.56, 2.53, 4.54, 3.06);
  box(0x405153, 6.74, 5.6, 0.56, 2.46, 0.26, 3.02);
  box(white, 6.74, 5.78, 0.56, 2.62, 0.11, 3.16);
  box(red, 5.94, 3.55, 2.17, 0.19, 5.1, 0.22);
  box(red, 5.94, 6.03, 0.72, 0.19, 0.18, 3.12);
  for (let j = 0; j < 6; j++) {
    for (const x of [5.65, 7.73]) box(shadow, x, 1.95 + j * 0.59, 2.11, 0.14, 0.35, 0.06);
  }
  sign('HORIZON', 6.88, 4.26, 2.13, 1.32, 0.32);
  sign('CAMPUS', 6.88, 3.97, 2.13, 1.32, 0.27);
  box(red, 6.88, 4.73, 2.14, 0.4, 0.45, 0.07);
  box(0xffbe43, 6.88, 4.73, 2.19, 0.22, 0.27, 0.05);
  box(0x425052, 11.3, 1.025, 2.09, 8.83, 0.05, 4.75);
  box(shadow, 13.81, 1.54, 0.08, 1.49, 1.07, 0.25);
  for (const x of [13, 14.62]) box(red, x, 1.56, 0.3, 0.16, 1.12, 0.9);
  box(red, 13.81, 2.13, 0.3, 1.78, 0.16, 0.93);
  // Covered arrival lane, planted island and courtyard tree.
  for (const x of [10.37, 11.7]) {
    for (const z of [2.41, 4.16]) box(white, x, 1.63, z, 0.08, 1.2, 0.08);
    lamp(x, 1, 4.55, 0.52);
  }
  box(white, 11.03, 2.25, 3.25, 1.64, 0.12, 2.38);
  for (let j = 0; j < 6; j++) box(0x496877, 11.03, 2.33, 2.33 + j * 0.37, 1.44, 0.04, 0.33);
  box(0x608442, 14.43, 1.08, 2.08, 1.86, 0.09, 1.24);
  box(0x644939, 14.43, 2.02, 2.08, 0.14, 1.86, 0.14);
  for (let j = 0; j < 21; j++) {
    const radius = 0.78 * Math.sin(j * 0.15);
    obj(rock, [0x588635, 0x77993f, 0x40622f][j % 3],
      14.43 + radius * Math.cos(j * 2.4), 2.74 + j * 0.064, 2.08 + radius * Math.sin(j * 2.4),
      0.54, 0.61, 0.54);
  }
}
