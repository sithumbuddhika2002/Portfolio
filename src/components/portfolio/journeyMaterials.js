import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

// Share one detail map across the valley. World-scale UVs keep the texture
// scale consistent on the differently sized instances.
export function journeyMaterials(sky) {
  const detail = new T.TextureLoader().load('/images/valley-slate.webp');
  detail.wrapS = detail.wrapT = T.RepeatWrapping;
  detail.anisotropy = 2;
  const surfaces = new Map();
  function surface(kind) {
    if (surfaces.has(kind)) return surfaces.get(kind);
    const mat = new T.MeshLambertMaterial();
    mat.customProgramCacheKey = () => kind;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.grain = { value: detail };
      shader.uniforms.horizon = { value: sky };
      shader.vertexShader =
        'varying vec3 site; varying vec2 faceUV; varying vec2 tile;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          site = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz;
          faceUV = uv;
          vec3 n = abs(normal);
          tile = n.y > max(n.x,n.z) ? site.xz : n.x > n.z ? site.zy : site.xy;
        `,
        );
      shader.fragmentShader =
        `
        uniform sampler2D grain;
        uniform sampler2D horizon;
        varying vec3 site;
        varying vec2 faceUV;
        varying vec2 tile;
      ` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        ${finishes[kind]}
        #include <opaque_fragment>
      `,
        );
    };
    surfaces.set(kind, mat);
    return mat;
  }

  const finishes = {
    slate: `
      vec3 stone = texture2D(grain, tile * .14).rgb;
      vec3 strata = texture2D(grain, tile * vec2(.48,.72)).rgb;
      float dry = smoothstep(-2.,-.75,site.y);
      outgoingLight *= (stone * 2.75 + strata * .9) * mix(.48,1.15,dry);
      outgoingLight += vec3(.027,.036,.044) * (1.-dry);
    `,
    render: `
      float graininess = texture2D(grain, tile * .38).g;
      vec2 edge = min(faceUV,1.-faceUV);
      float bevel = smoothstep(0.,.028,min(edge.x,edge.y));
      float joint = smoothstep(.0,.024,abs(fract(tile.y * 2.)-.5));
      outgoingLight *= (.71 + graininess * 1.04) * (.77+.23*bevel) * (.9+.1*joint);
      outgoingLight *= .75+.25*smoothstep(.85,2.1,site.y);
    `,
    timber: `
      float stripe = fract(tile.y * 5.0);
      float fibers = texture2D(grain, tile * vec2(.19,1.9)).r;
      outgoingLight *= (.56 + 1.65*fibers) * (.62+.38*smoothstep(.0,.09,stripe));
    `,
    foliage: `
      float leaves = texture2D(grain, tile * .78).g;
      outgoingLight *= (.31+leaves*2.54)*vec3(.96,1.21,.89);
    `,
    window: `
      vec3 ray = reflect(normalize(site-cameraPosition),inverseTransformDirection(normal,viewMatrix));
      vec3 view = texture2D(horizon,vec2(.51+ray.x*.41,clamp(.46+ray.y*.7,.08,.95))).rgb;
      vec2 edge = min(faceUV,1.-faceUV);
      float inset = smoothstep(.0,.048,min(edge.x,edge.y));
      float curtain = .86+.14*sin(faceUV.x*42.);
      float blind = smoothstep(.18,.205,faceUV.y)*(.8+.2*curtain);
      vec3 interior = diffuseColor.rgb * (.26+.84*blind) * (.6+.4*faceUV.y);
      outgoingLight = mix(interior,view,.16+.24*pow(1.-abs(normal.z),2.)) * (.48+.52*inset);
    `,
  };
  const timber = new Set([0x865033, 0x77513c, 0x734c32, 0x624334, 0x8d6549, 0x745042, 0x593a31, 0x846452]);
  const windows = new Set([0x294264, 0x28536c, 0x193d4c, 0x075457, 0x405153, 0x1a2934]);
  const plain = new T.MeshLambertMaterial();
  const luminous = new T.MeshBasicMaterial();
  function materialFor(mesh, cube, rock) {
    const { material, geometry, scale } = mesh;
    if (!material.isMeshStandardMaterial && !material.isMeshBasicMaterial) return material;
    if (material.map) return material;
    const c = material.color.getHex();
    if (geometry === rock) {
      return surface(material.color.g > material.color.b ? 'foliage' : 'slate');
    }
    if (geometry === cube) {
      const panel = scale.y > 0.24 && Math.max(scale.x, scale.z) > 0.12;
      if (panel && (windows.has(c) || (material.isMeshBasicMaterial && Math.min(scale.x, scale.z) < 0.18)))
        return surface('window');
      if (timber.has(c)) return surface('timber');
      if (material.isMeshStandardMaterial && scale.y > 0.16 && Math.max(scale.x, scale.z) > 0.47)
        return surface('render');
    }
    return material.isMeshBasicMaterial ? luminous : plain;
  }
  return { detail, materialFor };
}

export function createLake(detail, compact) {
  const lake = new Reflector(new T.PlaneGeometry(265, 360), {
    textureWidth: compact ? 320 : 704,
    textureHeight: compact ? 256 : 416,
    multisample: 0,
    clipBias: 0.002,
  });
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(0, -2, -85);
  const water = lake.material;
  water.uniforms.time = { value: 0 };
  water.uniforms.ripples = { value: detail };
  water.vertexShader =
    'varying vec3 surfacePoint;\n' +
    water.vertexShader.replace(
      '#include <logdepthbuf_vertex>',
      'surfacePoint = (modelMatrix * vec4(position,1.)).xyz;\n#include <logdepthbuf_vertex>',
    );
  water.fragmentShader = water.fragmentShader
    .replace(
      'uniform vec3 color;',
      'uniform float time; uniform sampler2D ripples; varying vec3 surfacePoint; uniform vec3 color;',
    )
    .replace(
      'vec4 base = texture2DProj( tDiffuse, vUv );',
      `
      vec2 q = vUv.xy / vUv.w;
      vec2 st = surfacePoint.xz;
      vec2 flow = vec2(time*.018, time*.032);
      vec2 a = texture2D(ripples, st*vec2(.061,.31)+flow).rg;
      vec2 b = texture2D(ripples, st.yx*vec2(.16,.032)-flow).gr;
      vec2 slope = a + b - vec2(.62);
      float swell = sin(st.y*4. + sin(st.x*1.3+time*.8) + time*1.6);
      vec3 eye = normalize(cameraPosition-surfacePoint);
      float grazing = pow(1.-clamp(eye.y,0.,1.),3.);
      vec2 shift = (slope + vec2(.05,.123)*swell)*vec2(.015,.074);
      vec3 reflection = texture2D(tDiffuse,clamp(q+shift,.002,.998)).rgb;
      float glint = smoothstep(.32,.59,slope.y+.16*swell);
      vec3 deep = mix(vec3(.004,.029,.061),vec3(.045,.074,.156),grazing);
      vec3 waterColor = deep + reflection*(.41+.46*grazing) +
          glint * (vec3(.21,.24,.27) + reflection*.6);
    `,
    )
    .replace('blendOverlay( base.rgb, color )', 'waterColor');
  const reflect = lake.onBeforeRender;
  const reflectedFrom = new T.Vector3();
  let last = -Infinity;
  lake.onBeforeRender = function (renderer, scene, camera) {
    const now = performance.now();
    const moving = camera.position.distanceToSquared(reflectedFrom) > 0.04;
    if (now - last < (moving ? (compact ? 32 : 0) : compact ? 100 : 60)) return;
    reflectedFrom.copy(camera.position);
    last = now;
    reflect.call(this, renderer, scene, camera);
  };
  return lake;
}
