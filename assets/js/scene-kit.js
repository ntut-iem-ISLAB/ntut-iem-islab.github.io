// 三個 3D 場景共用的材質、形狀和時間函式。
import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, Mesh, MeshBasicMaterial, MeshStandardMaterial, Plane,
  PlaneGeometry, RoundedBoxGeometry, SRGBColorSpace, Vector3
} from '../vendor/three.js';

export const BLUE = '#3f7bf5';
export const SKY = '#8db8ff';
export const AMBER = '#f5a623';

export const clamp = x => Math.min(1, Math.max(0, x));
export const ease = x => x * x * x * (x * (x * 6 - 15) + 10);
export const ramp = (t, a, b) => ease(clamp((t - a) / (b - a)));
export const mix = (a, b, x) => a + (b - a) * x;
export const wrap = (x, n) => ((x % n) + n) % n;
export const pop = (t, a, d = .5) => {
  const x = clamp((t - a) / d);
  return x === 0 ? 0 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
};

export const disc = (radius, width) => new CylinderGeometry(radius, radius, width, 40).rotateX(Math.PI / 2);
export function box(x, y, z, radius = .04) {
  const geometry = new RoundedBoxGeometry(x, y, z, 4, radius);
  geometry.userData.plain = new BoxGeometry(x, y, z);
  return geometry;
}

/* 用 2D 畫布畫一張貼圖，座標以 100 為寬 */
export function picture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.round(512 * height / width);
  const pen = canvas.getContext('2d');
  pen.scale(5.12, 5.12);
  pen.lineCap = pen.lineJoin = 'round';
  draw(pen, 100, 100 * height / width);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
export function stroke(pen, color, width, ...points) {
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.beginPath();
  points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
  pen.stroke();
}
export function tile(pen, x, y, w, h, r, fill, line) {
  pen.beginPath();
  pen.roundRect(x, y, w, h, r);
  if (fill) {
    pen.fillStyle = fill;
    pen.fill();
  }
  if (line) {
    pen.strokeStyle = line;
    pen.lineWidth = 1.4;
    pen.stroke();
  }
}

/* 中央發光體的貼圖 */
export const glowPicture = () => picture(1, 1, pen => {
  const glow = pen.createRadialGradient(50, 50, 0, 50, 50, 50);
  glow.addColorStop(0, 'rgba(214, 230, 255, .95)');
  glow.addColorStop(.16, 'rgba(141, 184, 255, .6)');
  glow.addColorStop(.45, 'rgba(63, 123, 245, .2)');
  glow.addColorStop(1, 'rgba(63, 123, 245, 0)');
  pen.fillStyle = glow;
  pen.fillRect(0, 0, 100, 100);
});

/* 實體材質都受同一個水平切面控制：切面往上升，物件就從底部一層一層長出來，切口會發亮。 */
export function createKit() {
  const cut = new Plane(new Vector3(0, -1, 0), 0);
  const height = {value: 0};
  const glowColor = {value: new Color('#5b9bff').multiplyScalar(2.6)};
  const layered = material => {
    material.clippingPlanes = [cut];
    material.clipShadows = true;
    if (material.isMeshStandardMaterial) {
      material.onBeforeCompile = shader => {
        shader.uniforms.cutHeight = height;
        shader.uniforms.cutGlow = glowColor;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying float vHeight;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvHeight = (modelMatrix * vec4(transformed, 1.)).y;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vHeight; uniform float cutHeight; uniform vec3 cutGlow;')
          .replace('#include <opaque_fragment>', 'outgoingLight += cutGlow * pow(1. - smoothstep(0., .3, cutHeight - vHeight), 2.);\n#include <opaque_fragment>');
      };
    }
    return material;
  };
  const materials = {
    white: layered(new MeshStandardMaterial({color: '#d9e1f0', roughness: .34, metalness: .12})),
    dark: layered(new MeshStandardMaterial({color: '#1a2b49', roughness: .42, metalness: .55})),
    accent: layered(new MeshStandardMaterial({color: AMBER, roughness: .35, metalness: .1})),
    blue: layered(new MeshStandardMaterial({color: BLUE, roughness: .38, metalness: .05})),
    belt: layered(new MeshStandardMaterial({color: '#16233d', roughness: .75, metalness: .1})),
    glow: layered(new MeshBasicMaterial({color: '#7fb0ff', toneMapped: false}))
  };
  const solid = (geometry, kind) => {
    const mesh = new Mesh(geometry, typeof kind === 'string' ? materials[kind] : kind);
    mesh.castShadow = mesh.receiveShadow = kind !== 'glow';
    return mesh;
  };
  const put = (parent, geometry, kind, x = 0, y = 0, z = 0) => {
    const mesh = solid(geometry, kind);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  /* 浮在空中的全像面板 */
  const hologram = (width, tall, draw) => {
    const mesh = new Mesh(new PlaneGeometry(width, tall), new MeshBasicMaterial({
      map: picture(width, tall, draw), transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false
    }));
    mesh.userData.air = true;
    return mesh;
  };
  return {
    materials,
    layered,
    solid,
    put,
    hologram,
    setCut(value) {
      cut.constant = height.value = value;
    }
  };
}
