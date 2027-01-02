import * as T from 'three';

// A bough atlas shared by all the radial layers of the trees.
export function forest(random, compact) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  function stroke(x, y, a, b, w, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(a, b);
    ctx.stroke();
  }
  stroke(0, 128, 500, 128, 6, '#513928');
  for (let i = 0; i < 44; i++) {
    const x = 10 + i * 11,
      s = 1 - i / 51;
    for (let side of [-1, 1]) {
      const len = (75 + random() * 75) * s;
      const y = 128 + side * len * 0.76;
      stroke(x, 128, x + len, y, 4, '#243827');
      for (let j = 0; j < 32; j++) {
        let t = j / 32,
          u = x + len * t,
          v = 128 + (y - 128) * t;
        for (let d of [-1, 1]) {
          let l = (10 + random() * 36) * (1 - 0.52 * t);
          stroke(
            u,
            v,
            u + l,
            v + side * l * (0.6 + d * 0.86),
            2 + random() * 4,
            ['#255538', '#437141', '#94a952', '#355339', '#627d39'][Math.floor(random() * 5)],
          );
        }
      }
    }
  }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshBasicMaterial({ map, alphaTest: 0.36, side: T.DoubleSide, vertexColors: true });
  const wind = { value: 0 };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.vertexShader =
      'uniform float wind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
 vec3 transformed=position;
 transformed.x+=position.y*position.y*.015*sin(wind+instanceMatrix[3].x*1.2+instanceMatrix[3].z);
 `,
      );
  };
  // Precompose distant branches into two crossed cutouts per pine.
  const silhouette = document.createElement('canvas');
  silhouette.width = 256;
  silhouette.height = 512;
  const brush = silhouette.getContext('2d');
  brush.fillStyle = '#39271f';
  brush.fillRect(126, 42, 4, 470);
  for (let i = 0; i < 86; i++) {
    const height = i / 86;
    const size = (99 + 26 * Math.sin(i * 7)) * (1 - height) ** 0.68;
    brush.save();
    brush.translate(128, 437 - height * 433);
    brush.scale(i % 2 ? 1 : -1, 1);
    brush.rotate(0.27 - 0.62 * height + 0.24 * Math.sin(i));
    brush.filter = 'brightness(' + Math.round(44 + 48 * height + 12 * Math.cos(i)) + '%)';
    brush.drawImage(c, 0, -size * 0.24, size, size * 0.48);
    brush.restore();
  }
  const distantMap = new T.CanvasTexture(silhouette);
  distantMap.colorSpace = T.SRGBColorSpace;
  const distantMat = new T.MeshBasicMaterial({ map: distantMap, alphaTest: 0.32, side: T.DoubleSide });
  const crossed = new T.BufferGeometry();
  crossed.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [-0.32, 0, 0, 0.32, 0, 0, 0.32, 1, 0, -0.32, 1, 0, 0, 0, -0.32, 0, 0, 0.32, 0, 1, 0.32, 0, 1, -0.32],
      3,
    ),
  );
  crossed.setAttribute(
    'uv',
    new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2),
  );
  crossed.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const shapes = [0, 1, 2].map((type) => {
    const points = [],
      uv = [],
      colors = [],
      indices = [];
    const branches = compact ? 40 : 62;
    for (let i = 0; i < branches; i++) {
      let t = i / branches,
        a = i * 2.4 + random() * 0.4,
        y = 0.1 + t * 0.89;
      let length = (0.19 + random() * 0.14) * Math.pow(1 - t, 0.64) * (1 + 0.16 * type);
      let start = points.length / 3;
      for (let j = 0; j < 3; j++)
        for (let side of [-1, 1]) {
          let r = length * j * 0.5,
            w = side * length * (j === 2 ? 0.12 : 0.39);
          points.push(
            Math.cos(a) * r - Math.sin(a) * w,
            y + length * (j === 1 ? 0.16 : -0.12) + w * side * 0.12 + side * 0.022,
            Math.sin(a) * r + Math.cos(a) * w,
          );
          uv.push(j * 0.5, (side + 1) * 0.5);
          const shade = (0.25 + 0.75 * t) * (0.6 + random() * 0.6);
          const sunlight = Math.max(0, -Math.cos(a - 0.5)) * j * 0.5;
          colors.push(shade * (0.62 + sunlight * 1.7), shade * (0.88 + sunlight * 0.5), shade * 1.16);
        }
      for (let n of [start, start + 2]) indices.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
    }
    const geo = new T.BufferGeometry();
    for (const [name, arr, size] of [
      ['position', points, 3],
      ['uv', uv, 2],
      ['color', colors, 3],
    ])
      geo.setAttribute(name, new T.Float32BufferAttribute(arr, size));
    geo.setIndex(indices);
    return geo;
  });
  const trunk = new T.CylinderGeometry(0.004, 0.023, 0.97, 6);
  const wood = new T.MeshLambertMaterial({ color: 0x49372e });
  const spray = new T.PlaneGeometry(1, 0.64);
  const leaves = new T.MeshBasicMaterial({ map, color: 0xdfff91, alphaTest: 0.4, side: T.DoubleSide });
  return {
    wind,
    crown(group, x, y, z) {
      for (let i = 0; i < 112; i++) {
        const angle = i * 2.4;
        const t = i / 112;
        const radius = (0.68 + 0.32 * Math.cos(i * 7)) * Math.sin(Math.PI * t) ** 0.55;
        const branch = new T.Mesh(spray, leaves);
        branch.position.set(x + radius * Math.cos(angle), y + t * 1.6, z + radius * Math.sin(angle));
        branch.rotation.set(0.75 * Math.sin(i), -angle, -0.55 + t * 1.6, 'YXZ');
        branch.scale.setScalar(0.7 + 0.3 * Math.sin(i * 5));
        group.add(branch);
      }
    },
    setDistance(group, distance) {
      const far = distance > (compact ? 40 : 68);
      if (group.userData.far === far) return;
      group.userData.far = far;
      for (const mesh of group.children) {
        if (mesh.material === wood) mesh.visible = !far;
        if (mesh.material !== mat && mesh.material !== distantMat) continue;
        mesh.userData.branches ??= mesh.geometry;
        mesh.geometry = far ? crossed : mesh.userData.branches;
        mesh.material = far ? distantMat : mat;
      }
    },
    dispose() {
      for (const asset of [...shapes, crossed, mat, distantMat, map, distantMap, spray, leaves])
        asset.dispose();
    },
    plant(group, x, y, z, h) {
      const tree = new T.Mesh(shapes[Math.floor(random() * 3)], mat);
      tree.position.set(x, y, z);
      tree.scale.setScalar(h);
      tree.rotation.y = random() * 6;
      const stem = new T.Mesh(trunk, wood);
      stem.position.set(x, y + 0.475 * h, z);
      stem.scale.setScalar(h);
      group.add(tree, stem);
    },
  };
}
